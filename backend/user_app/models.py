# backend/user_app/models.py
from django.contrib.auth.models import AbstractUser
from django.db import models
from django.utils import timezone

class CustomUser(AbstractUser):
    USER_TYPES = (
        ('patient', 'Patient'),
        ('doctor', 'Doctor'),
        ('admin', 'Administrator'),
    )
    
    user_type = models.CharField(max_length=10, choices=USER_TYPES, default='patient')
    phone_number = models.CharField(max_length=15, blank=True)
    date_of_birth = models.DateField(null=True, blank=True)
    address = models.TextField(blank=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # Dossier médical (pour les patients principalement)
    blood_type = models.CharField(
        max_length=5, 
        blank=True,
        choices=[
            ('A+', 'A+'), ('A-', 'A-'),
            ('B+', 'B+'), ('B-', 'B-'),
            ('AB+', 'AB+'), ('AB-', 'AB-'),
            ('O+', 'O+'), ('O-', 'O-'),
        ],
        help_text="Groupe sanguin du patient"
    )
    allergies = models.TextField(blank=True, help_text="Allergies connues (médicaments, aliments, etc.)")
    current_treatments = models.TextField(blank=True, help_text="Traitements médicaux en cours")
    
    def __str__(self):
        return f"{self.username} ({self.user_type})"

class PatientProfile(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE)
    emergency_contact = models.CharField(max_length=100, blank=True)
    insurance_provider = models.CharField(max_length=100, blank=True)
    insurance_number = models.CharField(max_length=50, blank=True)
    
    def __str__(self):
        return f"Patient: {self.user.get_full_name()}"

class DoctorProfile(models.Model):
    user = models.OneToOneField(CustomUser, on_delete=models.CASCADE)
    specialty = models.CharField(max_length=100)
    license_number = models.CharField(max_length=50, unique=True)
    
    # NOUVEAU: Date de début d'exercice (remplace experience_years à terme)
    practice_start_date = models.DateField(
        null=True,
        blank=True,
        help_text="Date de début d'exercice de la médecine (pour calcul automatique de l'expérience)"
    )
    # Ancien champ (conservé temporairement pour migration)
    experience_years = models.IntegerField(null=True, blank=True)
    
    consultation_fee = models.DecimalField(max_digits=8, decimal_places=2)
    # Duration of generated slots in minutes (configurable per doctor)
    slot_length_minutes = models.IntegerField(default=30)
    bio = models.TextField(blank=True)
    languages = models.JSONField(default=list)
    is_a vailable = models.BooleanField(default=True)
    
    # ========== SYSTÈME DE TARIFICATION AVANCÉ ==========
    accepts_insurance = models.BooleanField(
        default=False,
        verbose_name="Accepte les assurances"
    )
    insurance_partners = models.JSONField(
        default=list,
        blank=True,
        verbose_name="Mutuelles partenaires",
        help_text="Liste des mutuelles acceptées: ['IPRESS', 'WARI', 'ORANGE SANTE']"
    )
    offers_payment_plans = models.BooleanField(
        default=False,
        verbose_name="Propose paiement échelonné"
    )
    accepts_mobile_money = models.BooleanField(
        default=True,
        verbose_name="Accepte mobile money (Orange Money, Wave, etc.)"
    )
    payment_methods = models.JSONField(
        default=list,
        verbose_name="Moyens de paiement acceptés",
        help_text="['cash', 'mobile_money', 'card', 'check']"
    )
    
    @property
    def calculated_experience_years(self):
        """Calcul automatique de l'expérience en années"""
        if self.practice_start_date:
            today = timezone.now().date()
            years = (today - self.practice_start_date).days / 365.25
            return int(years)
        # Fallback sur l'ancien champ si practice_start_date n'est pas défini
        return self.experience_years or 0
    
    @property
    def average_rating(self):
        """Note moyenne basée sur les avis réels"""
        from django.db.models import Avg
        result = self.reviews.filter(is_visible=True).aggregate(Avg('rating'))
        avg = result['rating__avg']
        return round(avg, 1) if avg else 0
    
    @property
    def review_count(self):
        """Nombre total d'avis visibles"""
        return self.reviews.filter(is_visible=True).count()
    
    @property
    def rating_distribution(self):
        """Distribution des notes (pour affichage graphique)"""
        from django.db.models import Count
        distribution = self.reviews.filter(is_visible=True).values('rating').annotate(
            count=Count('rating')
        ).order_by('rating')
        
        result = {i: 0 for i in range(1, 6)}
        for item in distribution:
            result[item['rating']] = item['count']
        return result
    
    def calculate_fee(self, consultation_type='standard', medical_acts_ids=None):
        """
        Calcule le tarif final selon le type de consultation et les actes médicaux
        
        Args:
            consultation_type: Type de consultation (standard, urgence, suivi, etc.)
            medical_acts_ids: Liste des IDs d'actes médicaux à ajouter
            
        Returns:
            dict avec base_fee, acts_total, final_fee, et breakdown
        """
        from decimal import Decimal
        
        base_fee = self.consultation_fee
        
        # 1. Appliquer tarif par type de consultation
        try:
            consultation_pricing = self.consultation_types.get(
                type=consultation_type, 
                is_active=True
            )
            base_fee = consultation_pricing.fee
        except:
            # Si pas de tarif spécifique, utiliser le tarif de base
            pass
        
        # 2. Ajouter actes médicaux
        acts_total = Decimal('0.00')
        if medical_acts_ids:
            for act_id in medical_acts_ids:
                try:
                    act = self.medical_acts.get(id=act_id, is_active=True)
                    acts_total += act.price
                except:
                    pass
        
        final_fee = base_fee + acts_total
        
        return {
            'base_fee': float(base_fee),
            'acts_total': float(acts_total),
            'final_fee': float(final_fee),
            'breakdown': {
                'consultation': float(base_fee),
                'medical_acts': float(acts_total)
            }
        }
    
    def __str__(self):
        return f"Dr. {self.user.get_full_name()} - {self.specialty}"
