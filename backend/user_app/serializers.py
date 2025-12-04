# backend/user_app/serializers.py
from rest_framework import serializers
from django.contrib.auth import authenticate
from django.db import transaction
from .models import CustomUser, PatientProfile, DoctorProfile
from django.db import IntegrityError

class UserRegistrationSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)
    password2 = serializers.CharField(write_only=True)
    
    class Meta:
        model = CustomUser
        fields = ('username', 'email', 'password', 'password2', 'user_type', 
                 'first_name', 'last_name', 'phone_number', 'date_of_birth')
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password2']:
            raise serializers.ValidationError({"password": "Les mots de passe ne correspondent pas."})
        return attrs
    
    def create(self, validated_data):
        password = validated_data.pop('password')
        validated_data.pop('password2')
        user_type = validated_data.get('user_type')
        
        with transaction.atomic():
            try:
                user = CustomUser.objects.create_user(**validated_data)
                user.set_password(password)
                user.save()
            except IntegrityError as e:
                # Translate common unique constraint messages (username) to French
                # Return a serializer-friendly ValidationError
                raise serializers.ValidationError({
                    'username': "Un utilisateur avec ce nom d'utilisateur existe déjà."
                })
            
            # Créer le profil selon le type d'utilisateur
            if user_type == 'patient':
                PatientProfile.objects.create(user=user)
            elif user_type == 'doctor':
                # Créer le profil docteur avec des valeurs par défaut
                # Ne plus générer automatiquement un numéro de licence générique (ex: LIC-USERNAME)
                # Laisser license_number vide par défaut ; le médecin pourra le renseigner manuellement.
                DoctorProfile.objects.create(
                    user=user,
                    specialty='Médecine Générale',
                    experience_years=0,
                    consultation_fee=0.00,
                    languages=['Français']
                )
            
            return user

class UserLoginSerializer(serializers.Serializer):
    username = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        
        if username and password:
            user = authenticate(username=username, password=password)
            if not user:
                raise serializers.ValidationError('Identifiants invalides')
            if not user.is_active:
                raise serializers.ValidationError('Compte désactivé')
            attrs['user'] = user
            return attrs
        raise serializers.ValidationError('Username et password requis')

class UserProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = CustomUser
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 
                 'user_type', 'phone_number', 'date_of_birth', 'address',
                 'profile_picture', 'blood_type', 'allergies', 'current_treatments',
                 'created_at', 'updated_at')
        read_only_fields = ('id', 'created_at', 'updated_at')

class PatientProfileSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    
    class Meta:
        model = PatientProfile
        fields = '__all__'
        read_only_fields = ('id', 'user', 'created_at', 'updated_at')

class DoctorProfileSerializer(serializers.ModelSerializer):
    user = UserProfileSerializer(read_only=True)
    # Propriétés calculées
    calculated_experience_years = serializers.IntegerField(read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    review_count = serializers.IntegerField(read_only=True)
    rating_distribution = serializers.DictField(read_only=True)
    
    class Meta:
        model = DoctorProfile
        fields = '__all__'
        read_only_fields = ('id', 'user', 'calculated_experience_years', 'average_rating', 'review_count', 'rating_distribution')
