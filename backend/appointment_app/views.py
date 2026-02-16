# backend/appointment_app/views.py
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django.utils import timezone
from django.db import models
from datetime import datetime, timedelta
from drf_spectacular.utils import extend_schema, OpenApiParameter, OpenApiExample
from drf_spectacular.types import OpenApiTypes
from .models import Appointment, TimeSlot
from .serializers import (
    AppointmentSerializer, AppointmentCreateSerializer,
    AvailableTimeSlotSerializer
)
from user_app.models import DoctorProfile
from .models import Notification
from .serializers import NotificationSerializer
from .tasks import send_appointment_notification
from rest_framework import permissions
import calendar
from django.core.validators import validate_email
from django.core.exceptions import ValidationError
from django.core.mail import send_mail, EmailMessage
from django.conf import settings
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)

@extend_schema(
    summary="Liste et création de rendez-vous (patient)",
    description="Retourne les rendez-vous du patient connecté ou crée un nouveau rendez-vous",
    tags=['Rendez-vous'],
)
class AppointmentListView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        return Appointment.objects.filter(patient=self.request.user).order_by('-appointment_date')
    
    def get_serializer_class(self):
        if self.request.method == 'POST':
            return AppointmentCreateSerializer
        return AppointmentSerializer
    
    def perform_create(self, serializer):
        serializer.save(patient=self.request.user, status='scheduled')

@extend_schema(
    summary="Détails d'un rendez-vous",
    description="Consultation, modification ou annulation d'un rendez-vous (patient ou médecin)",
    tags=['Rendez-vous'],
)
class AppointmentDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        # Permettre l'accès aux patients ET aux médecins
        user = self.request.user
        if hasattr(user, 'doctorprofile'):
            # Si c'est un médecin, montrer ses rendez-vous
            return Appointment.objects.filter(doctor=user.doctorprofile)
        else:
            # Si c'est un patient, montrer ses rendez-vous
            return Appointment.objects.filter(patient=user)

@extend_schema(
    summary="Rendez-vous du médecin",
    description="Liste des rendez-vous pour le médecin connecté",
    tags=['Dashboard Médecin'],
)
class DoctorAppointmentListView(generics.ListAPIView):
    serializer_class = AppointmentSerializer
    permission_classes = [permissions.IsAuthenticated]
    # Pour le client frontend, renvoyer une liste brute (pas de pagination)
    pagination_class = None
    
    def get_queryset(self):
        # Seulement pour les médecins
        if hasattr(self.request.user, 'doctorprofile'):
            return Appointment.objects.filter(doctor=self.request.user.doctorprofile).order_by('-appointment_date')
        return Appointment.objects.none()

@extend_schema(
    summary="Créneaux disponibles d'un médecin",
    description="""Génère les créneaux horaires disponibles pour un médecin à une date donnée.
    Prend en compte les disponibilités, exceptions, durée de consultation et pauses.""",
    parameters=[
        OpenApiParameter(
            name='doctor_id',
            type=OpenApiTypes.INT,
            location=OpenApiParameter.PATH,
            description='ID du médecin',
            required=True,
        ),
        OpenApiParameter(
            name='date',
            type=OpenApiTypes.DATE,
            location=OpenApiParameter.QUERY,
            description='Date au format YYYY-MM-DD',
            required=True,
        ),
    ],
    examples=[
        OpenApiExample(
            'Exemple de requête',
            value='/api/appointments/available-time-slots/1/?date=2026-02-20',
            request_only=True,
        ),
    ],
    tags=['Rendez-vous'],
)
@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def available_time_slots(request, doctor_id):
    """
    Génération intelligente des créneaux disponibles
    Prend en compte:
    - Les disponibilités régulières du médecin
    - Ses exceptions (congés, ouvertures exceptionnelles)
    - Sa durée de consultation préférée
    - Les pauses entre créneaux
    """
    date_str = request.GET.get('date')
    if not date_str:
        return Response(
            {"error": "Le paramètre 'date' est requis (format: YYYY-MM-DD)"}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return Response(
            {"error": "Format de date invalide. Utilisez YYYY-MM-DD"}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Vérifier si le médecin existe
    try:
        doctor = DoctorProfile.objects.get(id=doctor_id, is_available=True)
    except DoctorProfile.DoesNotExist:
        return Response(
            {"error": "Médecin non trouvé ou non disponible"}, 
            status=status.HTTP_404_NOT_FOUND
        )
    
    # 1. Vérifier les exceptions pour cette date
    from doctor_app.models import DoctorException, Availability
    
    exceptions = DoctorException.objects.filter(
        doctor=doctor
    ).filter(
        models.Q(date=date) |
        models.Q(start_date__lte=date, end_date__gte=date)
    )
    
    # Si indisponible ce jour-là
    unavailable_exception = exceptions.filter(exception_type='unavailable').first()
    if unavailable_exception:
        message = unavailable_exception.reason if unavailable_exception.is_public else "Indisponible"
        return Response({
            'date': date,
            'available_slots': [],
            'message': message
        })
    
    # 2. Récupérer les disponibilités régulières ou exceptionnelles
    day_of_week = date.weekday()
    
    # Chercher d'abord une ouverture exceptionnelle
    exceptional_availability = exceptions.filter(
        exception_type__in=['available', 'modified_hours']
    ).first()
    
    if exceptional_availability and exceptional_availability.start_time:
        # Utiliser les horaires exceptionnels
        start_dt = datetime.combine(date, exceptional_availability.start_time)
        end_dt = datetime.combine(date, exceptional_availability.end_time)
        slot_minutes = exceptional_availability.slot_duration or doctor.slot_length_minutes
        break_minutes = 0  # Pas de pause pour les ouvertures exceptionnelles
        source = "exceptional"
    else:
        # Utiliser les disponibilités régulières
        try:
            availability = Availability.objects.get(
                doctor=doctor,
                day_of_week=day_of_week,
                is_active=True
            )
            start_dt = datetime.combine(date, availability.start_time)
            end_dt = datetime.combine(date, availability.end_time)
            slot_minutes = availability.slot_duration
            break_minutes = availability.break_duration
            source = "regular"
        except Availability.DoesNotExist:
            return Response({
                'date': date,
                'available_slots': [],
                'message': 'Pas de disponibilité configurée pour ce jour'
            })
    
    # Rendre aware
    start_dt = timezone.make_aware(start_dt)
    end_dt = timezone.make_aware(end_dt)
    
    # 3. Générer les créneaux
    available_slots = []
    slot_time = start_dt
    slot_duration = timedelta(minutes=slot_minutes)
    break_duration = timedelta(minutes=break_minutes)
    
    while slot_time + slot_duration <= end_dt:
        # Vérifier les conflits avec RDV existants
        conflicting_appointment = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=slot_time,
            status__in=['scheduled', 'confirmed']
        ).exists()
        
        # Ne proposer que les créneaux futurs
        if not conflicting_appointment and slot_time > timezone.now():
            available_slots.append(slot_time)
        
        # Avancer au prochain créneau (avec pause)
        slot_time = slot_time + slot_duration + break_duration
    
    serializer = AvailableTimeSlotSerializer({
        'date': date,
        'available_slots': available_slots
    })
    
    return Response({
        **serializer.data,
        'slot_duration': slot_minutes,
        'source': source,
        'message': exceptional_availability.reason if exceptional_availability and exceptional_availability.is_public else None
    })

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def cancel_appointment(request, appointment_id):
    try:
        appointment = Appointment.objects.get(id=appointment_id, patient=request.user)
        if appointment.status in ['scheduled', 'confirmed']:
            appointment.status = 'cancelled'
            appointment.save()
            return Response({"message": "Rendez-vous annulé avec succès"})
        else:
            return Response({"error": "Impossible d'annuler ce rendez-vous"}, 
                           status=status.HTTP_400_BAD_REQUEST)
    except Appointment.DoesNotExist:
        return Response({"error": "Rendez-vous non trouvé"}, 
                       status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def confirm_appointment(request, appointment_id):
    """Endpoint pour que le médecin confirme une demande de rendez-vous."""
    try:
        appointment = Appointment.objects.get(id=appointment_id)
        # Vérifier que l'utilisateur est bien le médecin associé
        if not hasattr(request.user, 'doctorprofile') or appointment.doctor != request.user.doctorprofile:
            return Response({"error": "Non autorisé"}, status=status.HTTP_403_FORBIDDEN)

        if appointment.status != 'scheduled':
            return Response({"error": "Impossible de confirmer ce rendez-vous"}, status=status.HTTP_400_BAD_REQUEST)

        appointment.status = 'confirmed'
        appointment.save()

        # Create notification synchronously so the patient sees it immediately in the UI
        title = 'Votre rendez-vous a été confirmé'
        message = f'Le médecin a confirmé votre rendez-vous du {appointment.appointment_date.strftime("%Y-%m-%d %H:%M")}. '
        
        try:
            Notification.objects.create(user=appointment.patient, title=title, message=message, category='appointment', appointment=appointment)
            logger.info('Notification created for appointment %s', appointment.id)
        except Exception:
            logger.exception('Failed to create Notification (sync) for appointment %s', appointment.id)

        # Also attempt to send the email synchronously now if the patient has a valid email
        patient = appointment.patient
        if getattr(patient, 'email', None):
            try:
                validate_email(patient.email)
                # Prefer platform from address but set Reply-To to the doctor's email when available
                reply_to = []
                try:
                    doctor_email = appointment.doctor.user.email
                    if doctor_email:
                        reply_to = [doctor_email]
                except Exception:
                    pass

                logger.info('Attempting to send confirmation email to %s for appointment %s', patient.email, appointment.id)
                
                # Create professional HTML email
                html_content = f"""
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                </head>
                <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
                    <table role="presentation" style="width: 100%; border-collapse: collapse;">
                        <tr>
                            <td align="center" style="padding: 40px 0;">
                                <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                                    <!-- Header -->
                                    <tr>
                                        <td style="padding: 40px 40px 20px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px 16px 0 0;">
                                            <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                                <tr>
                                                    <td>
                                                        <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold; letter-spacing: -0.5px;">
                                                            Clinia
                                                        </h1>
                                                        <p style="margin: 8px 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 14px;">
                                                            Votre santé simplifiée
                                                        </p>
                                                    </td>
                                                </tr>
                                            </table>
                                        </td>
                                    </tr>
                                    
                                    <!-- Content -->
                                    <tr>
                                        <td style="padding: 40px;">
                                            <div style="text-align: center; margin-bottom: 30px;">
                                                <div style="display: inline-block; padding: 12px 24px; background-color: #10b981; border-radius: 50px;">
                                                    <span style="color: #ffffff; font-size: 16px; font-weight: 600;">✓ Rendez-vous confirmé</span>
                                                </div>
                                            </div>
                                            
                                            <h2 style="margin: 0 0 16px 0; color: #1f2937; font-size: 24px; font-weight: 600;">
                                                Bonjour {patient.get_full_name()},
                                            </h2>
                                            
                                            <p style="margin: 0 0 24px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                                                Nous avons le plaisir de vous informer que votre rendez-vous a été <strong style="color: #10b981;">confirmé</strong> par le médecin.
                                            </p>
                                            
                                            <!-- Appointment Details Card -->
                                            <div style="background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%); border-left: 4px solid #667eea; border-radius: 12px; padding: 24px; margin: 24px 0;">
                                                <h3 style="margin: 0 0 16px 0; color: #1e40af; font-size: 18px; font-weight: 600;">
                                                    📅 Détails du rendez-vous
                                                </h3>
                                                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                                    <tr>
                                                        <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 500;">Date et heure :</td>
                                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600; text-align: right;">
                                                            {appointment.appointment_date.strftime("%d/%m/%Y à %H:%M")}
                                                        </td>
                                                    </tr>
                                                    <tr>
                                                        <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 500;">Médecin :</td>
                                                        <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600; text-align: right;">
                                                            Dr. {appointment.doctor.user.get_full_name()}
                                                        </td>
                                                    </tr>
                                                </table>
                                            </div>
                                            
                                            <div style="background-color: #fef3c7; border-radius: 12px; padding: 16px; margin: 24px 0;">
                                                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.5;">
                                                    <strong>💡 Rappel :</strong> Veuillez arriver 10 minutes avant l'heure prévue et apporter vos documents médicaux.
                                                </p>
                                            </div>
                                            
                                            <p style="margin: 24px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                                                Pour toute question, n'hésitez pas à répondre directement à cet email.
                                            </p>
                                        </td>
                                    </tr>
                                    
                                    <!-- Footer -->
                                    <tr>
                                        <td style="padding: 30px 40px; background-color: #f9fafb; border-radius: 0 0 16px 16px; border-top: 1px solid #e5e7eb;">
                                            <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; text-align: center;">
                                                Cet email a été envoyé par <strong style="color: #667eea;">Clinia</strong>
                                            </p>
                                            <p style="margin: 0; color: #9ca3af; font-size: 12px; text-align: center;">
                                                © 2025 Clinia. Tous droits réservés.
                                            </p>
                                        </td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                    </table>
                </body>
                </html>
                """
                
                # Plain text fallback
                text_content = f"""
Bonjour {patient.get_full_name()},

{message}

Détails du rendez-vous :
━━━━━━━━━━━━━━━━━━━━━━━━
Date et heure : {appointment.appointment_date.strftime("%d/%m/%Y à %H:%M")}
Médecin : Dr. {appointment.doctor.user.get_full_name()}

Rappel : Veuillez arriver 10 minutes avant l'heure prévue.

Pour toute question, n'hésitez pas à répondre à cet email.

Cordialement,
L'équipe Clinia
                """
                
                # Use EmailMessage to support Reply-To header and HTML
                email = EmailMessage(
                    subject=title,
                    body=text_content,
                    from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None),
                    to=[patient.email],
                    reply_to=reply_to,
                )
                email.content_subtype = "html"
                email.body = html_content
                email.send(fail_silently=False)
                
                logger.info('Email sent successfully to %s for appointment %s', patient.email, appointment.id)
                
                # Mark the related notification as email_sent if exists
                try:
                    notif = Notification.objects.filter(user=patient, appointment=appointment).order_by('-created_at').first()
                    if notif:
                        notif.email_sent = True
                        notif.email_sent_at = timezone.now()
                        notif.save(update_fields=['email_sent', 'email_sent_at'])
                        logger.info('Notification marked as email_sent for appointment %s', appointment.id)
                except Exception:
                    logger.exception('Failed to mark notification email_sent for appointment %s', appointment.id)
            except ValidationError:
                # invalid email, skip send
                logger.warning('Invalid patient email for appointment %s: %s', appointment.id, patient.email)
            except Exception as e:
                # don't block response on send errors, but log
                logger.exception('Synchronous email send failed for appointment %s to %s: %s', appointment.id, patient.email, e)
        else:
            logger.warning('Patient has no email address for appointment %s', appointment.id)

        return Response({"message": "Rendez-vous confirmé"})
    except Appointment.DoesNotExist:
        return Response({"error": "Rendez-vous non trouvé"}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def doctor_cancel_appointment(request, appointment_id):
    """Endpoint pour que le médecin refuse/annule un rendez-vous côté médecin."""
    try:
        appointment = Appointment.objects.get(id=appointment_id)
        # Vérifier que l'utilisateur est bien le médecin associé
        if not hasattr(request.user, 'doctorprofile') or appointment.doctor != request.user.doctorprofile:
            return Response({"error": "Non autorisé"}, status=status.HTTP_403_FORBIDDEN)
        # Accepter un motif optionnel envoyé par le médecin
        reason = request.data.get('reason') if hasattr(request, 'data') else None

        if appointment.status in ['scheduled', 'confirmed']:
            appointment.status = 'cancelled'
            if reason:
                appointment.cancellation_reason = reason
            appointment.save()

            # Create notification synchronously so the patient sees it immediately in the UI
            title = 'Votre rendez-vous a été annulé'
            if reason:
                message = f'Le médecin a annulé votre rendez-vous du {appointment.appointment_date.strftime("%Y-%m-%d %H:%M")}. Motif: {reason}'
            else:
                message = f'Le médecin a annulé votre rendez-vous du {appointment.appointment_date.strftime("%Y-%m-%d %H:%M")}. '
            
            try:
                Notification.objects.create(user=appointment.patient, title=title, message=message, category='appointment', appointment=appointment)
                logger.info('Notification created for cancelled appointment %s', appointment.id)
            except Exception:
                logger.exception('Failed to create Notification (sync) for appointment %s', appointment.id)

            # Also attempt to send the email synchronously now if the patient has a valid email
            patient = appointment.patient
            if getattr(patient, 'email', None):
                try:
                    validate_email(patient.email)
                    # Prefer platform from address but set Reply-To to the doctor's email when available
                    reply_to = []
                    try:
                        doctor_email = appointment.doctor.user.email
                        if doctor_email:
                            reply_to = [doctor_email]
                    except Exception:
                        pass

                    logger.info('Attempting to send cancellation email to %s for appointment %s', patient.email, appointment.id)
                    
                    # Create professional HTML email
                    reason_section = ""
                    if reason:
                        reason_section = f"""
                        <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; border-radius: 12px; padding: 20px; margin: 24px 0;">
                            <h3 style="margin: 0 0 12px 0; color: #991b1b; font-size: 16px; font-weight: 600;">
                                📝 Motif de l'annulation
                            </h3>
                            <p style="margin: 0; color: #7f1d1d; font-size: 14px; line-height: 1.6;">
                                {reason}
                            </p>
                        </div>
                        """
                    
                    html_content = f"""
                    <!DOCTYPE html>
                    <html>
                    <head>
                        <meta charset="UTF-8">
                        <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    </head>
                    <body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f5f5f5;">
                        <table role="presentation" style="width: 100%; border-collapse: collapse;">
                            <tr>
                                <td align="center" style="padding: 40px 0;">
                                    <table role="presentation" style="width: 600px; border-collapse: collapse; background-color: #ffffff; border-radius: 16px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);">
                                        <!-- Header -->
                                        <tr>
                                            <td style="padding: 40px 40px 20px 40px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); border-radius: 16px 16px 0 0;">
                                                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                                    <tr>
                                                        <td>
                                                            <h1 style="margin: 0; color: #ffffff; font-size: 28px; font-weight: bold; letter-spacing: -0.5px;">
                                                                Clinia
                                                            </h1>
                                                            <p style="margin: 8px 0 0 0; color: rgba(255, 255, 255, 0.9); font-size: 14px;">
                                                                Votre santé simplifiée
                                                            </p>
                                                        </td>
                                                    </tr>
                                                </table>
                                            </td>
                                        </tr>
                                        
                                        <!-- Content -->
                                        <tr>
                                            <td style="padding: 40px;">
                                                <div style="text-align: center; margin-bottom: 30px;">
                                                    <div style="display: inline-block; padding: 12px 24px; background-color: #ef4444; border-radius: 50px;">
                                                        <span style="color: #ffffff; font-size: 16px; font-weight: 600;">✗ Rendez-vous annulé</span>
                                                    </div>
                                                </div>
                                                
                                                <h2 style="margin: 0 0 16px 0; color: #1f2937; font-size: 24px; font-weight: 600;">
                                                    Bonjour {patient.get_full_name()},
                                                </h2>
                                                
                                                <p style="margin: 0 0 24px 0; color: #4b5563; font-size: 16px; line-height: 1.6;">
                                                    Nous vous informons que votre rendez-vous a été <strong style="color: #ef4444;">annulé</strong> par le médecin.
                                                </p>
                                                
                                                <!-- Appointment Details Card -->
                                                <div style="background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%); border-left: 4px solid #ef4444; border-radius: 12px; padding: 24px; margin: 24px 0;">
                                                    <h3 style="margin: 0 0 16px 0; color: #991b1b; font-size: 18px; font-weight: 600;">
                                                        📅 Rendez-vous annulé
                                                    </h3>
                                                    <table role="presentation" style="width: 100%; border-collapse: collapse;">
                                                        <tr>
                                                            <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 500;">Date et heure :</td>
                                                            <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600; text-align: right;">
                                                                {appointment.appointment_date.strftime("%d/%m/%Y à %H:%M")}
                                                            </td>
                                                        </tr>
                                                        <tr>
                                                            <td style="padding: 8px 0; color: #64748b; font-size: 14px; font-weight: 500;">Médecin :</td>
                                                            <td style="padding: 8px 0; color: #1f2937; font-size: 14px; font-weight: 600; text-align: right;">
                                                                Dr. {appointment.doctor.user.get_full_name()}
                                                            </td>
                                                        </tr>
                                                    </table>
                                                </div>
                                                
                                                {reason_section}
                                                
                                                <div style="background-color: #dbeafe; border-radius: 12px; padding: 20px; margin: 24px 0;">
                                                    <p style="margin: 0; color: #1e40af; font-size: 14px; line-height: 1.6;">
                                                        <strong>💬 Besoin d'un nouveau rendez-vous ?</strong><br>
                                                        Répondez à cet email ou connectez-vous à votre espace patient pour prendre un nouveau rendez-vous.
                                                    </p>
                                                </div>
                                                
                                                <p style="margin: 24px 0 0 0; color: #6b7280; font-size: 14px; line-height: 1.6;">
                                                    Nous nous excusons pour ce désagrément et restons à votre disposition pour toute question.
                                                </p>
                                            </td>
                                        </tr>
                                        
                                        <!-- Footer -->
                                        <tr>
                                            <td style="padding: 30px 40px; background-color: #f9fafb; border-radius: 0 0 16px 16px; border-top: 1px solid #e5e7eb;">
                                                <p style="margin: 0 0 8px 0; color: #6b7280; font-size: 13px; text-align: center;">
                                                    Cet email a été envoyé par <strong style="color: #667eea;">Clinia</strong>
                                                </p>
                                                <p style="margin: 0; color: #9ca3af; font-size: 12px; text-align: center;">
                                                    © 2025 Clinia. Tous droits réservés.
                                                </p>
                                            </td>
                                        </tr>
                                    </table>
                                </td>
                            </tr>
                        </table>
                    </body>
                    </html>
                    """
                    
                    # Plain text fallback
                    reason_text = f"\n\nMotif de l'annulation :\n{reason}\n" if reason else ""
                    text_content = f"""
Bonjour {patient.get_full_name()},

{message}

Détails du rendez-vous annulé :
━━━━━━━━━━━━━━━━━━━━━━━━
Date et heure : {appointment.appointment_date.strftime("%d/%m/%Y à %H:%M")}
Médecin : Dr. {appointment.doctor.user.get_full_name()}
{reason_text}
Besoin d'un nouveau rendez-vous ? Répondez à cet email ou connectez-vous à votre espace patient.

Nous nous excusons pour ce désagrément.

Cordialement,
L'équipe Clinia
                    """
                    
                    # Use EmailMessage to support Reply-To header and HTML
                    email = EmailMessage(
                        subject=title,
                        body=text_content,
                        from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None),
                        to=[patient.email],
                        reply_to=reply_to,
                    )
                    email.content_subtype = "html"
                    email.body = html_content
                    email.send(fail_silently=False)
                    
                    logger.info('Cancellation email sent successfully to %s for appointment %s', patient.email, appointment.id)
                    
                    # mark notification as sent
                    try:
                        notif = Notification.objects.filter(user=patient, appointment=appointment).order_by('-created_at').first()
                        if notif:
                            notif.email_sent = True
                            notif.email_sent_at = timezone.now()
                            notif.save(update_fields=['email_sent', 'email_sent_at'])
                            logger.info('Notification marked as email_sent for appointment %s', appointment.id)
                    except Exception:
                        logger.exception('Failed to mark notification email_sent for appointment %s', appointment.id)
                except ValidationError:
                    logger.warning('Invalid patient email for appointment %s: %s', appointment.id, patient.email)
                except Exception as e:
                    logger.exception('Synchronous email send failed for appointment %s to %s: %s', appointment.id, patient.email, e)
            else:
                logger.warning('Patient has no email address for appointment %s', appointment.id)

            return Response({"message": "Rendez-vous annulé par le médecin"})
        else:
            return Response({"error": "Impossible d'annuler ce rendez-vous"}, status=status.HTTP_400_BAD_REQUEST)
    except Appointment.DoesNotExist:
        return Response({"error": "Rendez-vous non trouvé"}, status=status.HTTP_404_NOT_FOUND)


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_appointment(request, appointment_id):
    """Permet au médecin propriétaire de supprimer définitivement un rendez-vous annulé.

    Seul le médecin associé (request.user.doctorprofile) ou un superuser peut supprimer.
    La suppression n'est autorisée que si le rendez-vous a le statut 'cancelled'.
    """
    try:
        appointment = Appointment.objects.get(id=appointment_id)
        # Vérifier que l'utilisateur est bien le médecin associé
        if not hasattr(request.user, 'doctorprofile') and not request.user.is_superuser:
            return Response({"error": "Non autorisé"}, status=status.HTTP_403_FORBIDDEN)

        if hasattr(request.user, 'doctorprofile') and appointment.doctor != request.user.doctorprofile and not request.user.is_superuser:
            return Response({"error": "Non autorisé"}, status=status.HTTP_403_FORBIDDEN)

        if appointment.status != 'cancelled':
            return Response({"error": "Seuls les rendez-vous annulés peuvent être supprimés."}, status=status.HTTP_400_BAD_REQUEST)

        appointment.delete()
        return Response({"message": "Rendez-vous supprimé définitivement"}, status=status.HTTP_200_OK)
    except Appointment.DoesNotExist:
        return Response({"error": "Rendez-vous non trouvé"}, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def notifications_list(request):
    """
    Liste les notifications avec support basique de pagination et filtres.
    Query params supportés:
      - page (int, default=1)
      - page_size (int, default=20)
      - unread (bool) -> si true retourne uniquement non-lues
      - date_from (YYYY-MM-DD)
      - date_to (YYYY-MM-DD)
    Renvoie un objet { results: [...], count: N, page, page_size }
    """
    qs = Notification.objects.filter(user=request.user).order_by('-created_at')

    # Filters
    unread = request.GET.get('unread')
    if unread is not None:
        if unread.lower() in ['1', 'true', 'yes']:
            qs = qs.filter(is_read=False)
        elif unread.lower() in ['0', 'false', 'no']:
            qs = qs.filter(is_read=True)

    date_from = request.GET.get('date_from')
    date_to = request.GET.get('date_to')
    # category/type filter
    category = request.GET.get('category')
    if category:
        qs = qs.filter(category=category)

    # search query
    q = request.GET.get('q')
    if q:
        from django.db.models import Q
        qs = qs.filter(Q(title__icontains=q) | Q(message__icontains=q))
    from datetime import datetime
    try:
        if date_from:
            df = datetime.strptime(date_from, '%Y-%m-%d')
            qs = qs.filter(created_at__date__gte=df.date())
        if date_to:
            dt = datetime.strptime(date_to, '%Y-%m-%d')
            qs = qs.filter(created_at__date__lte=dt.date())
    except ValueError:
        # ignore invalid date formats, return all
        pass

    # Pagination
    try:
        page = int(request.GET.get('page', 1))
        if page < 1:
            page = 1
    except (TypeError, ValueError):
        page = 1
    try:
        page_size = int(request.GET.get('page_size', 20))
        if page_size < 1:
            page_size = 20
    except (TypeError, ValueError):
        page_size = 20

    total = qs.count()
    start = (page - 1) * page_size
    end = start + page_size
    subset = qs[start:end]
    serializer = NotificationSerializer(subset, many=True)

    return Response({
        'results': serializer.data,
        'count': total,
        'page': page,
        'page_size': page_size,
    })


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def notification_mark_read(request, pk):
    try:
        notif = Notification.objects.get(id=pk, user=request.user)
        notif.is_read = True
        notif.save()
        return Response({'message': 'marked'})
    except Notification.DoesNotExist:
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def notifications_mark_all_read(request):
    """Marquer toutes les notifications de l'utilisateur comme lues."""
    qs = Notification.objects.filter(user=request.user, is_read=False)
    count = qs.update(is_read=True)
    return Response({'marked': count})



@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def monthly_appointments_count(request):
    """Retourne le nombre de rendez-vous (non annulés) pour le mois en cours.

    Endpoint public utilisé pour afficher des statistiques sur la page des médecins.
    Renvoie: { "count": 123 }
    """
    now = timezone.now()
    year = now.year
    month = now.month
    # début du mois (aware)
    start = timezone.make_aware(datetime(year, month, 1, 0, 0, 0))
    last_day = calendar.monthrange(year, month)[1]
    end = timezone.make_aware(datetime(year, month, last_day, 23, 59, 59, 999999))

    count = Appointment.objects.filter(
        appointment_date__gte=start,
        appointment_date__lte=end
    ).exclude(status='cancelled').count()

    return Response({'count': count})


# ============================================
# REVIEW ENDPOINTS
# ============================================

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_review(request, appointment_id):
    """
    Créer un avis après une consultation
    
    Restrictions:
    - Le RDV doit être terminé (status='completed')
    - Le patient doit être celui du RDV
    - Un seul avis par RDV
    """
    from .models import Review
    from .serializers import ReviewCreateSerializer
    
    try:
        appointment = Appointment.objects.get(
            id=appointment_id,
            patient=request.user
        )
    except Appointment.DoesNotExist:
        return Response(
            {"error": "Rendez-vous non trouvé ou vous n'êtes pas le patient de ce rendez-vous"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Vérifier que le RDV est terminé
    if appointment.status != 'completed':
        return Response(
            {"error": "Vous ne pouvez noter que les rendez-vous terminés"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Vérifier si un avis existe déjà
    if hasattr(appointment, 'review'):
        return Response(
            {"error": "Vous avez déjà noté ce rendez-vous"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Créer l'avis
    serializer = ReviewCreateSerializer(data=request.data, context={'request': request})
    if serializer.is_valid():
        serializer.save(
            doctor=appointment.doctor,
            patient=request.user,
            appointment=appointment
        )
        
        # Créer une notification pour le médecin
        Notification.objects.create(
            user=appointment.doctor.user,
            title="Nouvel avis reçu",
            message=f"{request.user.get_full_name()} a laissé un avis {serializer.data['rating']}⭐ sur votre consultation",
            category='system',
            appointment=appointment
        )
        
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def doctor_reviews(request, doctor_id):
    """
    Liste des avis d'un médecin avec statistiques
    
    Retourne:
    - Liste des avis visibles
    - Note moyenne
    - Nombre total d'avis
    - Distribution des notes (1-5 étoiles)
    """
    from .models import Review
    from .serializers import ReviewSerializer
    
    try:
        doctor = DoctorProfile.objects.get(id=doctor_id)
    except DoctorProfile.DoesNotExist:
        return Response(
            {"error": "Médecin non trouvé"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Récupérer les avis visibles
    reviews = doctor.reviews.filter(is_visible=True).select_related(
        'patient', 'appointment'
    ).order_by('-created_at')
    
    serializer = ReviewSerializer(reviews, many=True)
    
    return Response({
        'reviews': serializer.data,
        'statistics': {
            'average_rating': doctor.average_rating,
            'total_count': doctor.review_count,
            'rating_distribution': doctor.rating_distribution
        }
    })


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def patient_reviews(request):
    """
    Liste des avis laissés par le patient connecté
    """
    from .models import Review
    from .serializers import ReviewSerializer
    
    reviews = Review.objects.filter(
        patient=request.user
    ).select_related('doctor__user', 'appointment').order_by('-created_at')
    
    serializer = ReviewSerializer(reviews, many=True)
    return Response(serializer.data)


@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def can_review_appointment(request, appointment_id):
    """
    Vérifier si un patient peut laisser un avis pour un RDV
    
    Retourne: { "can_review": true/false, "reason": "..." }
    """
    try:
        appointment = Appointment.objects.get(
            id=appointment_id,
            patient=request.user
        )
    except Appointment.DoesNotExist:
        return Response({
            "can_review": False,
            "reason": "Rendez-vous non trouvé"
        })
    
    # Vérifier le statut
    if appointment.status != 'completed':
        return Response({
            "can_review": False,
            "reason": f"Le rendez-vous doit être terminé (statut actuel: {appointment.get_status_display()})"
        })
    
    # Vérifier si un avis existe
    if hasattr(appointment, 'review'):
        return Response({
            "can_review": False,
            "reason": "Vous avez déjà noté ce rendez-vous",
            "existing_review": appointment.review.id
        })
    
    return Response({
        "can_review": True,
        "reason": "Vous pouvez laisser un avis"
    })
