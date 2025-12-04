from rest_framework import serializers
from user_app.models import DoctorProfile
from user_app.serializers import UserProfileSerializer 
from .models import Availability, ConsultationType, MedicalAct
from appointment_app.serializers import ReviewSerializer

class AvailabilitySerializer(serializers.ModelSerializer):
    class Meta:
        model = Availability
        fields = '__all__'
        # doctor is set server-side in the view's perform_create; mark as read-only
        read_only_fields = ('id', 'doctor')


class ConsultationTypeSerializer(serializers.ModelSerializer):
    type_display = serializers.CharField(source='get_type_display', read_only=True)
    
    class Meta:
        model = ConsultationType
        fields = '__all__'
        read_only_fields = ('doctor',)


class MedicalActSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    
    class Meta:
        model = MedicalAct
        fields = '__all__'
        read_only_fields = ('doctor', 'created_at')

class DoctorListSerializer(serializers.ModelSerializer):
    user = serializers.SerializerMethodField()
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    
    class Meta:
        model = DoctorProfile
        fields = ('id', 'user', 'specialty', 'experience_years', 
                 'consultation_fee', 'average_rating', 'review_count', 'is_available')
    
    def get_user(self, obj):
        return {
            'id': obj.user.id,
            'username': obj.user.username,
            'first_name': obj.user.first_name,
            'last_name': obj.user.last_name,
            'email': obj.user.email,
            'address': getattr(obj.user, 'address', '')
        }
    
    def get_average_rating(self, obj):
        """Récupère la note moyenne depuis la property du modèle"""
        return obj.average_rating
    
    def get_review_count(self, obj):
        """Récupère le nombre d'avis depuis la property du modèle"""
        return obj.review_count

class DoctorDetailSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    availabilities = AvailabilitySerializer(many=True, read_only=True)
    reviews = ReviewSerializer(many=True, read_only=True)
    average_rating = serializers.SerializerMethodField()
    review_count = serializers.SerializerMethodField()
    
    # Nouveaux champs pour tarification avancée
    consultation_types = ConsultationTypeSerializer(many=True, read_only=True)
    medical_acts = MedicalActSerializer(many=True, read_only=True)
    
    class Meta:
        model = DoctorProfile
        fields = '__all__'
    
    def get_average_rating(self, obj):
        """Récupère la note moyenne depuis la property du modèle"""
        return obj.average_rating
    
    def get_review_count(self, obj):
        """Récupère le nombre d'avis depuis la property du modèle"""
        return obj.review_count


class PricingInfoSerializer(serializers.Serializer):
    """Serializer pour afficher toutes les infos tarifaires d'un médecin"""
    base_fee = serializers.DecimalField(max_digits=10, decimal_places=2)
    consultation_types = ConsultationTypeSerializer(many=True)
    medical_acts = MedicalActSerializer(many=True)
    payment_info = serializers.DictField()
