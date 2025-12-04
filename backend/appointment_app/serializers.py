# backend/appointment_app/serializers.py
from rest_framework import serializers
from .models import Appointment, TimeSlot, Notification, Review
from user_app.models import DoctorProfile

class TimeSlotSerializer(serializers.ModelSerializer):
    class Meta:
        model = TimeSlot
        fields = '__all__'

class AppointmentSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.get_full_name', read_only=True)
    doctor_specialty = serializers.CharField(source='doctor.specialty', read_only=True)
    
    class Meta:
        model = Appointment
        # inclut cancellation_reason ajouté récemment
        fields = '__all__'
        read_only_fields = ('created_at', 'updated_at')

class AppointmentCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Appointment
        fields = ('doctor', 'appointment_date', 'duration', 'reason', 'status')  # ⭐ AJOUT 'status'
        read_only_fields = ('status',)  # ⭐ status en lecture seule

class AvailableTimeSlotSerializer(serializers.Serializer):
    date = serializers.DateField()
    available_slots = serializers.ListField(
        child=serializers.DateTimeField()
    )


class NotificationSerializer(serializers.ModelSerializer):
    appointment_id = serializers.IntegerField(source='appointment.id', read_only=True)
    class Meta:
        model = Notification
        fields = ('id', 'title', 'message', 'is_read', 'created_at', 'category', 'appointment_id', 'email_sent', 'email_sent_at')


class ReviewSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source='patient.get_full_name', read_only=True)
    doctor_name = serializers.CharField(source='doctor.user.get_full_name', read_only=True)
    appointment_date = serializers.DateTimeField(source='appointment.appointment_date', read_only=True)
    
    class Meta:
        model = Review
        fields = (
            'id', 'doctor', 'patient', 'appointment', 
            'rating', 'comment', 
            'punctuality_rating', 'communication_rating',
            'created_at', 'updated_at',
            'is_verified', 'is_visible',
            # Champs calculés
            'patient_name', 'doctor_name', 'appointment_date'
        )
        read_only_fields = ('patient', 'doctor', 'created_at', 'updated_at', 'is_verified', 'is_visible')
    
    def validate(self, data):
        """Validation supplémentaire au niveau serializer"""
        appointment = data.get('appointment')
        request = self.context.get('request')
        
        if not appointment:
            raise serializers.ValidationError("Le rendez-vous est requis")
        
        # Vérifier que c'est le patient du RDV
        if request and appointment.patient != request.user:
            raise serializers.ValidationError("Vous ne pouvez noter que vos propres rendez-vous")
        
        # Vérifier que le RDV est terminé
        if appointment.status != 'completed':
            raise serializers.ValidationError("Vous ne pouvez noter que les rendez-vous terminés")
        
        # Vérifier qu'il n'y a pas déjà un avis
        if hasattr(appointment, 'review') and appointment.review.pk != self.instance.pk:
            raise serializers.ValidationError("Vous avez déjà noté ce rendez-vous")
        
        return data


class ReviewCreateSerializer(serializers.ModelSerializer):
    """Serializer simplifié pour la création d'avis"""
    class Meta:
        model = Review
        fields = ('appointment', 'rating', 'comment', 'punctuality_rating', 'communication_rating')
    
    def validate_rating(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError("La note doit être entre 1 et 5")
        return value
