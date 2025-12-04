# backend/appointment_app/admin.py
from django.contrib import admin
from .models import Appointment, TimeSlot, Notification

@admin.register(Appointment)
class AppointmentAdmin(admin.ModelAdmin):
    list_display = ('id', 'patient', 'doctor', 'appointment_date', 'duration', 'status', 'created_at')
    list_filter = ('status', 'appointment_date', 'created_at', 'doctor__specialty')
    search_fields = (
        'patient__username', 
        'patient__email', 
        'patient__first_name', 
        'patient__last_name',
        'doctor__user__first_name', 
        'doctor__user__last_name',
        'reason'
    )
    raw_id_fields = ('patient', 'doctor')
    readonly_fields = ('created_at', 'updated_at')
    date_hierarchy = 'appointment_date'
    
    fieldsets = (
        ('Informations rendez-vous', {
            'fields': ('patient', 'doctor', 'appointment_date', 'duration', 'reason')
        }),
        ('Statut', {
            'fields': ('status',)
        }),
        ('Métadonnées', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

@admin.register(TimeSlot)
class TimeSlotAdmin(admin.ModelAdmin):
    list_display = ('doctor', 'start_time', 'end_time', 'is_available')
    list_filter = ('is_available', 'start_time', 'doctor__specialty')
    search_fields = ('doctor__user__first_name', 'doctor__user__last_name', 'doctor__specialty')
    raw_id_fields = ('doctor',)
    date_hierarchy = 'start_time'


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ('id', 'user', 'category', 'title', 'is_read', 'email_sent', 'email_sent_at', 'created_at')
    list_filter = ('category', 'is_read', 'email_sent')
    search_fields = ('user__username', 'user__email', 'title', 'message')
    raw_id_fields = ('user', 'appointment')
    readonly_fields = ('created_at', 'email_sent_at')