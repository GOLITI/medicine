# backend/doctor_app/urls.py
from django.urls import path
from . import views

# These routes are mounted under `/api/doctors/` from the project-level
# `backend/config/urls.py`. Keep the patterns here relative so requests
# like GET /api/doctors/ and GET /api/doctors/<id>/ resolve correctly.
urlpatterns = [
    path('', views.DoctorListView.as_view(), name='doctor-list'),
    path('<int:pk>/', views.DoctorDetailView.as_view(), name='doctor-detail'),
    path('<int:doctor_id>/availability/', views.AvailabilityView.as_view(), name='doctor-availability'),
    
    # Doctor self-management endpoints
    path('me/availability/', views.MyAvailabilityListCreate.as_view(), name='my-availability'),
    path('me/availability/<int:pk>/', views.MyAvailabilityDetail.as_view(), name='my-availability-detail'),
    
    # Tarification avancée - Informations publiques
    path('<int:doctor_id>/pricing-info/', views.get_doctor_pricing_info, name='doctor-pricing-info'),
    path('<int:doctor_id>/calculate-fee/', views.calculate_consultation_fee, name='calculate-fee'),
    
    # Tarification avancée - Gestion par le médecin
    path('me/consultation-types/', views.MyConsultationTypesView.as_view(), name='my-consultation-types'),
    path('me/consultation-types/<int:pk>/', views.MyConsultationTypeDetail.as_view(), name='my-consultation-type-detail'),
    path('me/medical-acts/', views.MyMedicalActsView.as_view(), name='my-medical-acts'),
    path('me/medical-acts/<int:pk>/', views.MyMedicalActDetail.as_view(), name='my-medical-act-detail'),
    path('me/payment-methods/', views.update_payment_methods, name='update-payment-methods'),
    
    # Autres
    path('<int:doctor_id>/reviews/', views.ReviewListView.as_view(), name='review-list'),
    path('specialties/', views.doctor_specialties, name='doctor-specialties'),
]
