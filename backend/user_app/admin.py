# backend/user_app/admin.py
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import CustomUser, PatientProfile, DoctorProfile

@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    list_display = ('username', 'email', 'first_name', 'last_name', 'user_type', 'phone_number', 'is_staff', 'date_joined')
    list_filter = ('user_type', 'is_staff', 'is_superuser', 'is_active', 'date_joined')
    search_fields = ('username', 'email', 'first_name', 'last_name', 'phone_number')
    ordering = ('-date_joined',)
    
    fieldsets = UserAdmin.fieldsets + (
        ('Informations supplémentaires', {
            'fields': ('user_type', 'phone_number', 'date_of_birth', 'address')
        }),
    )
    
    add_fieldsets = UserAdmin.add_fieldsets + (
        ('Informations supplémentaires', {
            'fields': ('user_type', 'phone_number', 'email', 'first_name', 'last_name')
        }),
    )

@admin.register(PatientProfile)
class PatientProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'emergency_contact', 'insurance_provider', 'insurance_number')
    list_filter = ('insurance_provider',)
    search_fields = ('user__username', 'user__email', 'user__first_name', 'user__last_name', 'emergency_contact')
    raw_id_fields = ('user',)

@admin.register(DoctorProfile)
class DoctorProfileAdmin(admin.ModelAdmin):
    list_display = ('user', 'specialty', 'license_number', 'experience_years', 'consultation_fee', 'is_available')
    list_filter = ('specialty', 'is_available', 'experience_years')
    search_fields = ('user__username', 'user__email', 'user__first_name', 'user__last_name', 'specialty', 'license_number')
    raw_id_fields = ('user',)
    filter_horizontal = ()
    
    fieldsets = (
        (None, {
            'fields': ('user', 'specialty', 'license_number')
        }),
        ('Informations professionnelles', {
            'fields': ('experience_years', 'consultation_fee', 'bio', 'languages')
        }),
        ('Disponibilité', {
            'fields': ('is_available',)
        }),
    )