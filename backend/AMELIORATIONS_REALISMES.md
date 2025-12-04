# Améliorations Réalistes du Système MyDR

## 1. Gestion de l'expérience des médecins

### ❌ Problème actuel
- `experience_years` est un champ fixe saisi manuellement
- Risque d'incohérence et de données obsolètes

### ✅ Solution proposée
```python
# Dans user_app/models.py - DoctorProfile

# Remplacer:
experience_years = models.IntegerField()

# Par:
practice_start_date = models.DateField(
    null=True,
    blank=True,
    help_text="Date de début d'exercice de la médecine (pour calcul automatique de l'expérience)"
)

@property
def experience_years(self):
    """Calcul automatique de l'expérience en années"""
    if not self.practice_start_date:
        return 0
    from django.utils import timezone
    today = timezone.now().date()
    years = (today - self.practice_start_date).days / 365.25
    return int(years)
```

### Migration nécessaire
```bash
# 1. Créer la migration
python manage.py makemigrations user_app

# 2. Dans la migration, convertir les données existantes:
# experience_years -> practice_start_date (soustraire les années de today)
```

---

## 2. Système d'avis et de notation

### ❌ Problème actuel
- Pas de système d'avis patients
- Notes/étoiles statiques ou inexistantes
- Pas de lien avec les RDV réels

### ✅ Solution: Créer un modèle Review

```python
# Nouveau fichier: appointment_app/models.py (ajouter)

from django.core.validators import MinValueValidator, MaxValueValidator
from django.core.exceptions import ValidationError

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
        
        # Vérifier que le RDV date d'au moins 1 jour
        from django.utils import timezone
        from datetime import timedelta
        if self.appointment.appointment_date > timezone.now() - timedelta(days=1):
            raise ValidationError(
                "Vous devez attendre au moins 24h après la consultation."
            )
    
    def save(self, *args, **kwargs):
        self.full_clean()
        super().save(*args, **kwargs)
    
    def __str__(self):
        return f"Avis {self.rating}⭐ de {self.patient.username} pour Dr. {self.doctor.user.get_full_name()}"
```

### Propriétés calculées pour DoctorProfile

```python
# Ajouter dans user_app/models.py - DoctorProfile

@property
def average_rating(self):
    """Note moyenne basée sur les avis réels"""
    from django.db.models import Avg
    result = self.reviews.filter(is_visible=True).aggregate(Avg('rating'))
    return round(result['rating__avg'] or 0, 1)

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
```

---

## 3. Gestion flexible des créneaux horaires

### ❌ Problème actuel
- Créneaux de 30 min générés automatiquement pour tous
- Pas de personnalisation par médecin
- Pas de gestion des exceptions (congés, ouvertures exceptionnelles)

### ✅ Solution: Système à 2 niveaux

#### Niveau 1: Disponibilités régulières (déjà existant, à améliorer)

```python
# Dans doctor_app/models.py - Availability (amélioration)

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
    
    doctor = models.ForeignKey(
        'user_app.DoctorProfile',
        on_delete=models.CASCADE,
        related_name='availabilities'
    )
    day_of_week = models.IntegerField(choices=WEEKDAY_CHOICES)
    start_time = models.TimeField()
    end_time = models.TimeField()
    
    # NOUVEAU: Durée de créneau configurable par plage horaire
    slot_duration = models.IntegerField(
        choices=SLOT_DURATION_CHOICES,
        default=30,
        help_text="Durée de chaque consultation dans cette plage"
    )
    
    # NOUVEAU: Pause entre créneaux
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
```

#### Niveau 2: Exceptions et créneaux personnalisés

```python
# Nouveau modèle dans doctor_app/models.py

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
    
    def __str__(self):
        date_str = str(self.date) if self.date else f"{self.start_date} - {self.end_date}"
        return f"{self.get_exception_type_display()} - {date_str}"
```

---

## 4. Logique de génération des créneaux améliorée

```python
# Dans appointment_app/views.py - available_time_slots

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def available_time_slots(request, doctor_id):
    """
    Génération intelligente des créneaux disponibles
    Prend en compte:
    - Les disponibilités régulières du médecin
    - Ses exceptions (congés, ouvertures exceptionnelles)
    - Sa durée de consultation préférée
    - Les pauses entre créneaux
    """
    date_str = request.GET.get('date')
    if not date_str:
        return Response(
            {"error": "Le paramètre 'date' est requis (format: YYYY-MM-DD)"}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    try:
        date = datetime.strptime(date_str, '%Y-%m-%d').date()
    except ValueError:
        return Response(
            {"error": "Format de date invalide. Utilisez YYYY-MM-DD"}, 
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Vérifier si le médecin existe
    try:
        doctor = DoctorProfile.objects.get(id=doctor_id, is_available=True)
    except DoctorProfile.DoesNotExist:
        return Response(
            {"error": "Médecin non trouvé ou non disponible"}, 
            status=status.HTTP_404_NOT_FOUND
        )
    
    # 1. Vérifier les exceptions pour cette date
    from doctor_app.models import DoctorException
    exceptions = DoctorException.objects.filter(
        doctor=doctor
    ).filter(
        models.Q(date=date) |
        models.Q(start_date__lte=date, end_date__gte=date)
    )
    
    # Si indisponible ce jour-là
    if exceptions.filter(exception_type='unavailable').exists():
        exception = exceptions.filter(exception_type='unavailable').first()
        message = exception.reason if exception.is_public else "Indisponible"
        return Response({
            'date': date,
            'available_slots': [],
            'message': message
        })
    
    # 2. Récupérer les disponibilités régulières ou exceptionnelles
    day_of_week = date.weekday()
    
    # Chercher d'abord une ouverture exceptionnelle
    exceptional_availability = exceptions.filter(
        exception_type__in=['available', 'modified_hours']
    ).first()
    
    if exceptional_availability and exceptional_availability.start_time:
        # Utiliser les horaires exceptionnels
        start_dt = datetime.combine(date, exceptional_availability.start_time)
        end_dt = datetime.combine(date, exceptional_availability.end_time)
        slot_minutes = exceptional_availability.slot_duration or doctor.slot_length_minutes
        break_minutes = 0  # Pas de pause pour les ouvertures exceptionnelles
    else:
        # Utiliser les disponibilités régulières
        try:
            from doctor_app.models import Availability
            availability = Availability.objects.get(
                doctor=doctor,
                day_of_week=day_of_week,
                is_active=True
            )
            start_dt = datetime.combine(date, availability.start_time)
            end_dt = datetime.combine(date, availability.end_time)
            slot_minutes = availability.slot_duration
            break_minutes = availability.break_duration
        except Availability.DoesNotExist:
            return Response({
                'date': date,
                'available_slots': [],
                'message': 'Pas de disponibilité configurée pour ce jour'
            })
    
    # Rendre aware
    start_dt = timezone.make_aware(start_dt)
    end_dt = timezone.make_aware(end_dt)
    
    # 3. Générer les créneaux
    available_slots = []
    slot_time = start_dt
    slot_duration = timedelta(minutes=slot_minutes)
    break_duration = timedelta(minutes=break_minutes)
    
    while slot_time + slot_duration <= end_dt:
        # Vérifier les conflits avec RDV existants
        conflicting_appointment = Appointment.objects.filter(
            doctor=doctor,
            appointment_date=slot_time,
            status__in=['scheduled', 'confirmed']
        ).exists()
        
        # Ne proposer que les créneaux futurs
        if not conflicting_appointment and slot_time > timezone.now():
            available_slots.append({
                'datetime': slot_time,
                'duration': slot_minutes
            })
        
        # Avancer au prochain créneau (avec pause)
        slot_time = slot_time + slot_duration + break_duration
    
    serializer = AvailableTimeSlotSerializer({
        'date': date,
        'available_slots': available_slots,
        'slot_duration': slot_minutes
    })
    
    return Response(serializer.data)
```

---

## 5. Plan de migration

### Étape 1: Créer les nouveaux modèles
```bash
# 1. Ajouter Review dans appointment_app/models.py
# 2. Ajouter DoctorException dans doctor_app/models.py
# 3. Modifier Availability pour ajouter slot_duration et break_duration

python manage.py makemigrations
python manage.py migrate
```

### Étape 2: Migrer les données existantes
```python
# Script de migration: backend/migrate_experience.py

from user_app.models import DoctorProfile
from django.utils import timezone
from datetime import timedelta

for doctor in DoctorProfile.objects.all():
    if doctor.experience_years and not doctor.practice_start_date:
        # Calculer la date de début approximative
        years_ago = doctor.experience_years
        doctor.practice_start_date = timezone.now().date() - timedelta(days=years_ago * 365)
        doctor.save()
        print(f"Migré: Dr. {doctor.user.get_full_name()}")
```

### Étape 3: Créer les APIs
```python
# appointment_app/views.py - Ajouter

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def create_review(request, appointment_id):
    """Créer un avis après une consultation"""
    try:
        appointment = Appointment.objects.get(
            id=appointment_id,
            patient=request.user,
            status='completed'
        )
    except Appointment.DoesNotExist:
        return Response(
            {"error": "Rendez-vous non trouvé ou non éligible"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    # Vérifier si un avis existe déjà
    if hasattr(appointment, 'review'):
        return Response(
            {"error": "Vous avez déjà noté ce rendez-vous"},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    serializer = ReviewSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save(
            doctor=appointment.doctor,
            patient=request.user,
            appointment=appointment
        )
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([permissions.AllowAny])
def doctor_reviews(request, doctor_id):
    """Liste des avis d'un médecin"""
    try:
        doctor = DoctorProfile.objects.get(id=doctor_id)
    except DoctorProfile.DoesNotExist:
        return Response(
            {"error": "Médecin non trouvé"},
            status=status.HTTP_404_NOT_FOUND
        )
    
    reviews = doctor.reviews.filter(is_visible=True).order_by('-created_at')
    serializer = ReviewSerializer(reviews, many=True)
    
    return Response({
        'reviews': serializer.data,
        'average_rating': doctor.average_rating,
        'total_count': doctor.review_count,
        'rating_distribution': doctor.rating_distribution
    })
```

---

## 6. Interface Frontend

### Affichage des notes réalistes

```jsx
// frontend/src/components/doctor/DoctorRating.jsx

const DoctorRating = ({ doctor }) => {
  const { average_rating, review_count, rating_distribution } = doctor;
  
  return (
    <div className="rating-section">
      {/* Note moyenne */}
      <div className="flex items-center gap-2">
        <div className="text-4xl font-bold">{average_rating.toFixed(1)}</div>
        <div>
          <div className="flex">
            {[1,2,3,4,5].map(star => (
              <Star 
                key={star}
                className={star <= Math.round(average_rating) ? 'fill-yellow-400' : 'fill-gray-300'}
              />
            ))}
          </div>
          <div className="text-sm text-gray-600">
            {review_count} avis vérifié{review_count > 1 ? 's' : ''}
          </div>
        </div>
      </div>
      
      {/* Distribution */}
      <div className="mt-4 space-y-2">
        {[5,4,3,2,1].map(rating => {
          const count = rating_distribution[rating] || 0;
          const percentage = review_count > 0 ? (count / review_count) * 100 : 0;
          
          return (
            <div key={rating} className="flex items-center gap-2">
              <span className="w-8 text-sm">{rating}★</span>
              <div className="flex-1 h-2 bg-gray-200 rounded">
                <div 
                  className="h-full bg-yellow-400 rounded"
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-12 text-sm text-right">{count}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
```

---

## Résumé des améliorations

### ✅ Réalisme métier
- ✓ Expérience calculée automatiquement (plus de saisie manuelle)
- ✓ Notes basées sur de vrais avis patients (pas de fausses étoiles)
- ✓ Créneaux personnalisables par médecin (15min à 1h30)
- ✓ Gestion des pauses entre consultations
- ✓ Exceptions (congés, formations, ouvertures exceptionnelles)

### ✅ Conformité légale
- ✓ Avis uniquement après RDV terminés
- ✓ Modération possible des avis
- ✓ Délai de 24h avant de pouvoir noter

### ✅ Flexibilité
- ✓ Chaque médecin gère son propre agenda
- ✓ Durées de consultation adaptables
- ✓ Système d'exceptions pour cas particuliers

---

## Prochaines étapes

1. **Créer les migrations**
2. **Implémenter les APIs review**
3. **Mettre à jour le frontend pour afficher les vraies notes**
4. **Ajouter une interface de configuration des disponibilités**
5. **Tests end-to-end**

Voulez-vous que j'implémente ces changements dans votre code actuel ?
