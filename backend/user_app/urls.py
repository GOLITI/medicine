# backend/user_app/urls.py
from django.urls import path
from django.views.decorators.csrf import csrf_exempt
from . import views

urlpatterns = [
    path('register/', views.register, name='register'),
    path('login/', views.user_login, name='login'),
    path('profile/', views.UserProfileView.as_view(), name='user-profile'),
    path('profile/patient/', views.PatientProfileView.as_view(), name='patient-profile'),
    # Exempt CSRF for API endpoints that use JWT auth and expect Authorization header
    path('profile/doctor/', csrf_exempt(views.DoctorProfileView.as_view()), name='doctor-profile'),
    
    # Sécurité du compte
    path('change-password/', views.change_password, name='change-password'),
    path('delete-account/', views.delete_account, name='delete-account'),
    
    # Photo de profil
    path('upload-profile-picture/', views.upload_profile_picture, name='upload-profile-picture'),
    path('delete-profile-picture/', views.delete_profile_picture, name='delete-profile-picture'),
]