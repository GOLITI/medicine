from celery import shared_task
from django.core.mail import send_mail
from .models import Appointment, Notification
from django.conf import settings
from django.utils import timezone
import logging

logger = logging.getLogger(__name__)


@shared_task
def send_appointment_notification(appointment_id, action, reason=None, send_email=True):
    """Create notification and optionally send email for appointment actions.
    action: 'confirmed' or 'cancelled'
    send_email: when False, only create the Notification (useful if caller sends email synchronously)
    """
    try:
        appointment = Appointment.objects.get(id=appointment_id)
    except Appointment.DoesNotExist:
        return {'error': 'appointment not found'}

    patient = appointment.patient
    title = ''
    message = ''

    if action == 'confirmed':
        title = 'Votre rendez-vous a été confirmé'
        message = f'Le médecin a confirmé votre rendez-vous du {appointment.appointment_date.strftime("%Y-%m-%d %H:%M")}. '
    elif action == 'cancelled':
        title = 'Votre rendez-vous a été annulé'
        if reason:
            message = f'Le médecin a annulé votre rendez-vous du {appointment.appointment_date.strftime("%Y-%m-%d %H:%M")}. Motif: {reason}'
        else:
            message = f'Le médecin a annulé votre rendez-vous du {appointment.appointment_date.strftime("%Y-%m-%d %H:%M")}. '
    else:
        title = 'Mise à jour rendez-vous'
        message = f'Le statut de votre rendez-vous a été mis à jour: {action}'

    notif = None
    try:
        notif = Notification.objects.create(user=patient, title=title, message=message, category='appointment', appointment=appointment)
    except Exception as e:
        # Silent fail for notifications creation to avoid blocking, but log it
        logger.exception('Failed to create Notification for appointment %s: %s', appointment_id, e)

    # Send email if requested and patient has email configured
    if send_email:
        headers = {}
        try:
            if patient.email:
                # Prefer platform from address but set Reply-To to the doctor's email when available
                try:
                    doctor_email = appointment.doctor.user.email
                    if doctor_email:
                        headers['Reply-To'] = doctor_email
                except Exception:
                    doctor_email = None

                send_mail(
                    subject=title,
                    message=f'Bonjour {patient.get_full_name()},\n\n{message}',
                    from_email=getattr(settings, 'DEFAULT_FROM_EMAIL', None),
                    recipient_list=[patient.email],
                    fail_silently=False,
                    headers=headers if headers else None,
                )
                # mark notification as email sent (if created)
                if notif:
                    notif.email_sent = True
                    notif.email_sent_at = timezone.now()
                    notif.save(update_fields=['email_sent', 'email_sent_at'])
        except Exception as e:
            # Do not raise from task; log the failure for debugging/audit
            logger.exception('Failed to send appointment email for appointment %s to %s: %s', appointment_id, getattr(patient, 'email', None), e)

    return {'status': 'ok'}
