# backend/doctor_app/views.py
from rest_framework import generics, permissions, filters, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from drf_spectacular.utils import extend_schema, OpenApiParameter
from drf_spectacular.types import OpenApiTypes
from .models import DoctorProfile, Availability, Review, ConsultationType, MedicalAct
from .serializers import (
    DoctorListSerializer, DoctorDetailSerializer,
    AvailabilitySerializer, ReviewSerializer,
    ConsultationTypeSerializer, MedicalActSerializer, PricingInfoSerializer
)
from rest_framework import permissions
from django.shortcuts import get_object_or_404

@extend_schema(
    summary="Liste des médecins",
    description="Retourne la liste des médecins disponibles avec filtres et recherche",
    parameters=[
        OpenApiParameter(
            name='specialty',
            type=OpenApiTypes.STR,
            description='Filtrer par spécialité (ex: Cardiology, Dentistry)',
        ),
        OpenApiParameter(
            name='search',
            type=OpenApiTypes.STR,
            description='Rechercher par nom ou spécialité',
        ),
        OpenApiParameter(
            name='ordering',
            type=OpenApiTypes.STR,
            description='Trier par experience_years ou consultation_fee',
        ),
    ],
    tags=['Médecins'],
)
class DoctorListView(generics.ListAPIView):
    queryset = DoctorProfile.objects.filter(is_available=True).order_by('id')
    serializer_class = DoctorListSerializer
    permission_classes = [permissions.AllowAny]
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    filterset_fields = ['specialty']
    search_fields = ['user__first_name', 'user__last_name', 'specialty']
    ordering_fields = ['experience_years', 'consultation_fee']

@extend_schema(
    summary="Détails d'un médecin",
    description="Retourne les informations détaillées d'un médecin spécifique",
    tags=['Médecins'],
)
class DoctorDetailView(generics.RetrieveAPIView):
    queryset = DoctorProfile.objects.all()
    serializer_class = DoctorDetailSerializer
    permission_classes = [permissions.AllowAny]

@extend_schema(
    summary="Disponibilités d'un médecin",
    description="Retourne les créneaux de disponibilité d'un médecin spécifique",
    parameters=[
        OpenApiParameter(
            name='doctor_id',
            type=OpenApiTypes.INT,
            location=OpenApiParameter.PATH,
            description='ID du médecin',
        ),
    ],
    tags=['Médecins'],
)
class AvailabilityView(generics.ListAPIView):
    serializer_class = AvailabilitySerializer
    permission_classes = [permissions.AllowAny]
    
    def get_queryset(self):
        doctor_id = self.kwargs['doctor_id']
        return Availability.objects.filter(doctor_id=doctor_id).order_by('day_of_week', 'start_time')


@extend_schema(
    summary="Mes disponibilités (médecin)",
    description="Liste et création des créneaux de disponibilité pour le médecin connecté",
    tags=['Dashboard Médecin'],
)
class MyAvailabilityListCreate(generics.ListCreateAPIView):
    """List and create availability entries for the authenticated doctor."""
    serializer_class = AvailabilitySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        # Return availabilities for the current user's doctor profile
        return Availability.objects.filter(doctor__user=self.request.user).order_by('day_of_week', 'start_time')

    def perform_create(self, serializer):
        # Attach the doctor profile from the authenticated user
        doctor = get_object_or_404(DoctorProfile, user=self.request.user)
        serializer.save(doctor=doctor)


@extend_schema(
    summary="Gérer une disponibilité (médecin)",
    description="Consultation, modification ou suppression d'un créneau de disponibilité",
    tags=['Dashboard Médecin'],
)
class MyAvailabilityDetail(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AvailabilitySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        obj = get_object_or_404(Availability, pk=self.kwargs['pk'])
        # Ensure the availability belongs to the requesting doctor
        if obj.doctor.user != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied('Not allowed')
        return obj

@extend_schema(
    summary="Avis sur un médecin",
    description="Liste et création d'avis pour un médecin",
    parameters=[
        OpenApiParameter(
            name='doctor_id',
            type=OpenApiTypes.INT,
            location=OpenApiParameter.PATH,
            description='ID du médecin',
        ),
    ],
    tags=['Médecins'],
)
class ReviewListView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        doctor_id = self.kwargs['doctor_id']
        return Review.objects.filter(doctor_id=doctor_id).order_by('-created_at')
    
    def perform_create(self, serializer):
        doctor_id = self.kwargs['doctor_id']
        doctor = DoctorProfile.objects.get(id=doctor_id)
        serializer.save(doctor=doctor)

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def doctor_specialties(request):
    specialties = DoctorProfile.objects.values_list('specialty', flat=True).distinct()
    return Response(list(specialties))


# ========== VUES POUR LA TARIFICATION AVANCÉE ==========

@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def get_doctor_pricing_info(request, doctor_id):
    """
    Récupère toutes les infos tarifaires d'un médecin
    GET /api/doctors/{id}/pricing-info/
    """
    try:
        doctor = DoctorProfile.objects.get(id=doctor_id)
        
        data = {
            'base_fee': doctor.consultation_fee,
            'consultation_types': ConsultationTypeSerializer(
                doctor.consultation_types.filter(is_active=True), 
                many=True
            ).data,
            'medical_acts': MedicalActSerializer(
                doctor.medical_acts.filter(is_active=True), 
                many=True
            ).data,
            'payment_info': {
                'accepts_insurance': doctor.accepts_insurance,
                'insurance_partners': doctor.insurance_partners,
                'offers_payment_plans': doctor.offers_payment_plans,
                'accepts_mobile_money': doctor.accepts_mobile_money,
                'payment_methods': doctor.payment_methods,
            }
        }
        
        return Response(data)
    
    except DoctorProfile.DoesNotExist:
        return Response(
            {'error': 'Médecin introuvable'},
            status=status.HTTP_404_NOT_FOUND
        )


@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def calculate_consultation_fee(request, doctor_id):
    """
    Calcule le tarif d'une consultation avec actes médicaux
    POST /api/doctors/{id}/calculate-fee/
    Body: {
        "consultation_type": "standard",
        "medical_acts": [1, 2, 3]
    }
    """
    try:
        doctor = DoctorProfile.objects.get(id=doctor_id)
        
        consultation_type = request.data.get('consultation_type', 'standard')
        medical_acts = request.data.get('medical_acts', [])
        
        result = doctor.calculate_fee(
            consultation_type=consultation_type,
            medical_acts_ids=medical_acts
        )
        
        return Response(result)
    
    except DoctorProfile.DoesNotExist:
        return Response(
            {'error': 'Médecin introuvable'},
            status=status.HTTP_404_NOT_FOUND
        )


class MyConsultationTypesView(generics.ListCreateAPIView):
    """Gérer les types de consultation du médecin connecté"""
    serializer_class = ConsultationTypeSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        doctor = get_object_or_404(DoctorProfile, user=self.request.user)
        return ConsultationType.objects.filter(doctor=doctor).order_by('type')
    
    def perform_create(self, serializer):
        doctor = get_object_or_404(DoctorProfile, user=self.request.user)
        serializer.save(doctor=doctor)


class MyConsultationTypeDetail(generics.RetrieveUpdateDestroyAPIView):
    """Détail d'un type de consultation"""
    serializer_class = ConsultationTypeSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        doctor = get_object_or_404(DoctorProfile, user=self.request.user)
        return ConsultationType.objects.filter(doctor=doctor)


class MyMedicalActsView(generics.ListCreateAPIView):
    """Gérer les actes médicaux du médecin connecté"""
    serializer_class = MedicalActSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        doctor = get_object_or_404(DoctorProfile, user=self.request.user)
        return MedicalAct.objects.filter(doctor=doctor).order_by('category', 'name')
    
    def perform_create(self, serializer):
        doctor = get_object_or_404(DoctorProfile, user=self.request.user)
        serializer.save(doctor=doctor)


class MyMedicalActDetail(generics.RetrieveUpdateDestroyAPIView):
    """Détail d'un acte médical"""
    serializer_class = MedicalActSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        doctor = get_object_or_404(DoctorProfile, user=self.request.user)
        return MedicalAct.objects.filter(doctor=doctor)


@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_payment_methods(request):
    """
    Met à jour les moyens de paiement du médecin
    PATCH /api/doctors/me/payment-methods/
    Body: {
        "accepts_insurance": true,
        "insurance_partners": ["IPRESS", "WARI"],
        "accepts_mobile_money": true,
        "payment_methods": ["cash", "mobile_money"]
    }
    """
    try:
        doctor = DoctorProfile.objects.get(user=request.user)
        
        if 'accepts_insurance' in request.data:
            doctor.accepts_insurance = request.data['accepts_insurance']
        if 'insurance_partners' in request.data:
            doctor.insurance_partners = request.data['insurance_partners']
        if 'offers_payment_plans' in request.data:
            doctor.offers_payment_plans = request.data['offers_payment_plans']
        if 'accepts_mobile_money' in request.data:
            doctor.accepts_mobile_money = request.data['accepts_mobile_money']
        if 'payment_methods' in request.data:
            doctor.payment_methods = request.data['payment_methods']
        
        doctor.save()
        
        return Response({
            'message': 'Moyens de paiement mis à jour',
            'data': {
                'accepts_insurance': doctor.accepts_insurance,
                'insurance_partners': doctor.insurance_partners,
                'offers_payment_plans': doctor.offers_payment_plans,
                'accepts_mobile_money': doctor.accepts_mobile_money,
                'payment_methods': doctor.payment_methods,
            }
        })
    
    except DoctorProfile.DoesNotExist:
        return Response(
            {'error': 'Profil médecin introuvable'},
            status=status.HTTP_404_NOT_FOUND
        )
