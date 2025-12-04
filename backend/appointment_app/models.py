# backend/appointment_app/models.py
from django.db import models
from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.exceptions import ValidationError
from django.utils import timezone
from datetime import timedelta
from user_app.models import CustomUser, DoctorProfile

class Appointment(models.Model):
    STATUS_CHOICES = (
        ('scheduled', 'Scheduled'),
        ('confirmed', 'Confirmed'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
        ('no_show', 'No Show'),
    )
    
    patient = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='patient_appointments')
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='doctor_appointments')
    appointment_date = models.DateTimeField()
    duration = models.IntegerField(default=30)  # in minutes
    reason = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='scheduled')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    # Raison d'annulation si le rendez-vous est refusé/annulé par le médecin
    cancellation_reason = models.TextField(null=True, blank=True)
    
    class Meta:
        db_table = 'appointments'
        indexes = [
            models.Index(fields=['appointment_date', 'doctor']),
            models.Index(fields=['patient', 'appointment_date']),
        ]
    
    def __str__(self):
        return f"Appointment: {self.patient.username} with Dr. {self.doctor.user.get_full_name()} on {self.appointment_date}"

class TimeSlot(models.Model):
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='time_slots')
    start_time = models.DateTimeField()
    end_time = models.DateTimeField()
    is_available = models.BooleanField(default=True)
    
    class Meta:
        indexes = [
            models.Index(fields=['doctor', 'start_time']),
        ]


class Notification(models.Model):
    """Simple in-app notification model for users."""
    user = models.ForeignKey(CustomUser, on_delete=models.CASCADE, related_name='notifications')
    CATEGORY_CHOICES = (
        ('appointment', 'Appointment'),
        ('system', 'System'),
        ('other', 'Other'),
    )

    title = models.CharField(max_length=200)
    message = models.TextField()
    category = models.CharField(max_length=32, choices=CATEGORY_CHOICES, default='other')
    # optional relation to an appointment (for appointment-related notifications)
    appointment = models.ForeignKey('Appointment', null=True, blank=True, on_delete=models.CASCADE)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    # Audit fields for e-mail delivery
    email_sent = models.BooleanField(default=False)
    email_sent_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Notification to {self.user.username}: {self.title}"


class Review(models.Model):
    """Avis patient sur un médecin après consultation"""
    
    doctor = models.ForeignKey(
        'user_app.DoctorProfile', 
        on_delete=models.CASCADE, 
        related_name='reviews'
    )
    patient = models.ForeignKey(
        'user_app.CustomUser', 
        on_delete=models.CASCADE,
        related_name='reviews_given'
    )
    appointment = models.OneToOneField(
        'Appointment',
        on_delete=models.CASCADE,
        related_name='review',
        help_text="Chaque RDV ne peut avoir qu'un seul avis"
    )
    
    rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        help_text="Note de 1 à 5 étoiles"
    )
    comment = models.TextField(
        blank=True,
        max_length=1000,
        help_text="Commentaire optionnel du patient"
    )
    
    # Critères détaillés (optionnel mais recommandé)
    punctuality_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        null=True, blank=True,
        help_text="Ponctualité"
    )
    communication_rating = models.IntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
        null=True, blank=True,
        help_text="Qualité de la communication"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Modération
    is_verified = models.BooleanField(
        default=True,
        help_text="Avis vérifié par l'administration"
    )
    is_visible = models.BooleanField(
        default=True,
        help_text="Visible publiquement"
    )
    
    class Meta:
        db_table = 'reviews'
        unique_together = ['patient', 'appointment']
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['doctor', '-created_at']),
            models.Index(fields=['rating']),
        ]
    
    def clean(self):
        """Validation métier"""
        # Vérifier que le RDV est terminé
        if self.appointment.status != 'completed':
            raise ValidationError(
                "Vous ne pouvez noter que les rendez-vous terminés."
            )
        
        # Vérifier que c'est bien le patient du RDV
        if self.appointment.patient != self.patient:
            raise ValidationError(
                "Vous ne pouvez noter que vos propres rendez-vous."
            )
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"Avis {self.rating}⭐ de {self.patient.username} pour Dr. {self.doctor.user.get_full_name()}"