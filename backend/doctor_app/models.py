# backend/doctor_app/models.py
from django.db import models
from django.core.exceptions import ValidationError
from decimal import Decimal
from user_app.models import DoctorProfile

class Availability(models.Model):
    """Plages horaires de travail régulières du médecin"""
    
    WEEKDAY_CHOICES = [
        (0, 'Lundi'),
        (1, 'Mardi'),
        (2, 'Mercredi'),
        (3, 'Jeudi'),
        (4, 'Vendredi'),
        (5, 'Samedi'),
        (6, 'Dimanche'),
    ]
    
    SLOT_DURATION_CHOICES = [
        (15, '15 minutes (consultation rapide)'),
        (20, '20 minutes'),
        (30, '30 minutes (standard)'),
        (45, '45 minutes'),
        (60, '1 heure (consultation longue)'),
        (90, '1h30 (consultation spécialisée)'),
    ]
    
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='availabilities')
    day_of_week = models.IntegerField(choices=WEEKDAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    
    # Durée de créneau configurable par plage horaire
    slot_duration = models.IntegerField(
        choices=SLOT_DURATION_CHOICES,
        default=30,
        help_text="Durée de chaque consultation dans cette plage"
    )
    
    # Pause entre créneaux
    break_duration = models.IntegerField(
        default=0,
        help_text="Minutes de pause entre chaque créneau (0 = aucune pause)"
    )
    
    is_active = models.BooleanField(
        default=True,
        help_text="Activer/désactiver temporairement cette plage"
    )
    
    class Meta:
        db_table = 'availabilities'
        ordering = ['day_of_week', 'start_time']
        unique_together = [['doctor', 'day_of_week', 'start_time']]
    
    def clean(self):
        if self.start_time >= self.end_time:
            raise ValidationError("L'heure de fin doit être après l'heure de début")
        
        # Vérifier les chevauchements
        overlapping = Availability.objects.filter(
            doctor=self.doctor,
            day_of_week=self.day_of_week,
            is_active=True
        ).exclude(pk=self.pk).filter(
            models.Q(start_time__lt=self.end_time) &
            models.Q(end_time__gt=self.start_time)
        )
        if overlapping.exists():
            raise ValidationError("Cette plage chevauche une disponibilité existante")
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"{self.doctor.user.get_full_name()} - {self.get_day_of_week_display()} {self.start_time}-{self.end_time}"


class DoctorException(models.Model):
    """Gestion des congés, ouvertures exceptionnelles, etc."""
    
    EXCEPTION_TYPES = [
        ('unavailable', 'Indisponible (congé, formation...)'),
        ('available', 'Disponibilité exceptionnelle'),
        ('modified_hours', 'Horaires modifiés'),
    ]
    
    doctor = models.ForeignKey(
        'user_app.DoctorProfile',
        on_delete=models.CASCADE,
        related_name='exceptions'
    )
    
    exception_type = models.CharField(
        max_length=20,
        choices=EXCEPTION_TYPES
    )
    
    # Date unique ou période
    date = models.DateField(
        null=True, blank=True,
        help_text="Pour une exception d'une journée"
    )
    start_date = models.DateField(
        null=True, blank=True,
        help_text="Début de période (ex: vacances)"
    )
    end_date = models.DateField(
        null=True, blank=True,
        help_text="Fin de période"
    )
    
    # Pour les ouvertures/modifications exceptionnelles
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    slot_duration = models.IntegerField(null=True, blank=True)
    
    reason = models.CharField(
        max_length=200,
        blank=True,
        help_text="Motif de l'exception (optionnel, visible pour les patients si public)"
    )
    
    is_public = models.BooleanField(
        default=False,
        help_text="Afficher le motif aux patients (ex: 'En formation')"
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'doctor_exceptions'
        ordering = ['-start_date', '-date']
        indexes = [
            models.Index(fields=['doctor', 'date']),
            models.Index(fields=['doctor', 'start_date', 'end_date']),
        ]
    
    def clean(self):
        # Validation: soit date, soit start_date/end_date
        if self.date:
            if self.start_date or self.end_date:
                raise ValidationError("Utilisez soit 'date', soit 'start_date/end_date'")
        else:
            if not (self.start_date and self.end_date):
                raise ValidationError("Spécifiez soit 'date', soit 'start_date/end_date'")
            if self.start_date > self.end_date:
                raise ValidationError("La date de fin doit être après la date de début")
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
    
    def __str__(self):
        date_str = str(self.date) if self.date else f"{self.start_date} - {self.end_date}"
        return f"{self.get_exception_type_display()} - {date_str}"


# Ancien modèle Review (sera supprimé, remplacé par appointment_app.Review)
class Review(models.Model):
    doctor = models.ForeignKey(DoctorProfile, on_delete=models.CASCADE, related_name='old_reviews')
    patient_name = models.CharField(max_length=100)
    rating = models.IntegerField(choices=[(i, i) for i in range(1, 6)])
    comment = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'old_reviews'
    
    def __str__(self):
        return f"Review for {self.doctor.user.get_full_name()} by {self.patient_name}"


# ========== SYSTÈME DE TARIFICATION AVANCÉ ==========

class ConsultationType(models.Model):
    """Types de consultations avec tarifs spécifiques"""
    
    CONSULTATION_TYPES = [
        ('standard', 'Consultation standard'),
        ('urgence', "Consultation d'urgence"),
        ('suivi', 'Consultation de suivi'),
        ('teleconsultation', 'Téléconsultation'),
        ('domicile', 'Visite à domicile'),
        ('expertise', 'Expertise médicale'),
    ]
    
    doctor = models.ForeignKey(
        DoctorProfile, 
        on_delete=models.CASCADE, 
        related_name='consultation_types'
    )
    type = models.CharField(max_length=20, choices=CONSULTATION_TYPES)
    fee = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Tarif en XOF"
    )
    duration = models.IntegerField(help_text="Durée en minutes")
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    
    class Meta:
        db_table = 'consultation_types'
        unique_together = ['doctor', 'type']
        ordering = ['doctor', 'type']
    
    def __str__(self):
        return f"{self.doctor.user.get_full_name()} - {self.get_type_display()} ({self.fee} XOF)"


class MedicalAct(models.Model):
    """Actes médicaux facturables en plus de la consultation"""
    
    ACT_CATEGORIES = [
        ('diagnostic', 'Acte diagnostique'),
        ('therapeutic', 'Acte thérapeutique'),
        ('preventive', 'Acte préventif'),
        ('administrative', 'Acte administratif'),
    ]
    
    doctor = models.ForeignKey(
        DoctorProfile, 
        on_delete=models.CASCADE, 
        related_name='medical_acts'
    )
    name = models.CharField(max_length=200)
    category = models.CharField(max_length=20, choices=ACT_CATEGORIES)
    price = models.DecimalField(
        max_digits=10, 
        decimal_places=2,
        help_text="Prix en XOF"
    )
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'medical_acts'
        ordering = ['doctor', 'category', 'name']
    
    def __str__(self):
        return f"{self.name} - {self.price} XOF"
