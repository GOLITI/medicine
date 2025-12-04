# backend/doctor_app/admin.py
from django.contrib import admin
from .models import Availability, Review

@admin.register(Availability)
class AvailabilityAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'get_doctor_specialty', 'day_of_week', 'start_time', 'end_time')
    list_filter = ('day_of_week', 'doctor__specialty')
    search_fields = ('doctor__user__first_name', 'doctor__user__last_name', 'doctor__specialty')
    raw_id_fields = ('doctor',)
    
    def get_doctor_specialty(self, obj):
        return obj.doctor.specialty
    get_doctor_specialty.short_description = 'Spécialité'
    get_doctor_specialty.admin_order_field = 'doctor__specialty'

@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'patient_name', 'rating', 'created_at')
    list_filter = ('rating', 'created_at')
    search_fields = ('doctor__user__first_name', 'doctor__user__last_name', 'patient_name', 'comment')
    raw_id_fields = ('doctor',)
    readonly_fields = ('created_at',)
    
    fieldsets = (
        (None, {
            'fields': ('doctor', 'patient_name', 'rating')
        }),
        ('Commentaire', {
            'fields': ('comment',)
        }),
        ('Métadonnées', {
            'fields': ('created_at',)
        }),
    )