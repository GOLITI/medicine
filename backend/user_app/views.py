# backend/user_app/views.py
from rest_framework import status, generics, permissions
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import login, update_session_auth_hash
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from drf_spectacular.utils import extend_schema, OpenApiExample
from .models import CustomUser, PatientProfile, DoctorProfile
from .serializers import (
    UserRegistrationSerializer, UserLoginSerializer, 
    UserProfileSerializer, PatientProfileSerializer, DoctorProfileSerializer
)

@extend_schema(
    summary="Inscription d'un nouvel utilisateur",
    description="Crée un compte patient ou médecin avec profil automatique",
    request=UserRegistrationSerializer,
    examples=[
        OpenApiExample(
            'Patient',
            value={
                'email': 'patient@example.com',
                'password': 'SecurePass123!',
                'first_name': 'Jean',
                'last_name': 'Dupont',
                'role': 'patient',
                'phone_number': '0612345678'
            },
            request_only=True,
        ),
        OpenApiExample(
            'Médecin',
            value={
                'email': 'dr.martin@example.com',
                'password': 'SecurePass123!',
                'first_name': 'Sophie',
                'last_name': 'Martin',
                'role': 'doctor',
                'phone_number': '0698765432'
            },
            request_only=True,
        ),
    ],
    tags=['Authentification'],
)
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def register(request):
    serializer = UserRegistrationSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.save()  # Le sérialiseur crée maintenant automatiquement les profils
        
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserProfileSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@extend_schema(
    summary="Connexion utilisateur",
    description="Authentifie un utilisateur et retourne les tokens JWT",
    request=UserLoginSerializer,
    examples=[
        OpenApiExample(
            'Connexion',
            value={
                'email': 'patient@example.com',
                'password': 'SecurePass123!'
            },
            request_only=True,
        ),
    ],
    tags=['Authentification'],
)
@api_view(['POST'])
@permission_classes([permissions.AllowAny])
def user_login(request):
    serializer = UserLoginSerializer(data=request.data)
    if serializer.is_valid():
        user = serializer.validated_data['user']
        login(request, user)
        
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserProfileSerializer(user).data,
            'refresh': str(refresh),
            'access': str(refresh.access_token),
        })
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@extend_schema(
    summary="Obtenir/Modifier le profil utilisateur",
    description="Récupère ou met à jour les informations de l'utilisateur connecté",
    tags=['Profil Utilisateur'],
)
class UserProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user

@extend_schema(
    summary="Obtenir/Modifier le profil patient",
    description="Récupère ou met à jour le profil spécifique du patient",
    tags=['Profil Utilisateur'],
)
class PatientProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = PatientProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user.patientprofile

@extend_schema(
    summary="Obtenir/Modifier le profil médecin",
    description="Récupère ou met à jour le profil spécifique du médecin",
    tags=['Profil Utilisateur'],
)
class DoctorProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = DoctorProfileSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_object(self):
        return self.request.user.doctorprofile


@extend_schema(
    summary="Changer le mot de passe",
    description="Permet à l'utilisateur connecté de changer son mot de passe",
    examples=[
        OpenApiExample(
            'Changement de mot de passe',
            value={
                'old_password': 'AncienPass123!',
                'new_password': 'NouveauPass456!'
            },
            request_only=True,
        ),
    ],
    tags=['Profil Utilisateur'],
)
@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def change_password(request):
    """
    Changer le mot de passe de l'utilisateur connecté
    POST /api/auth/change-password/
    Body: {
        "old_password": "ancien_mot_de_passe",
        "new_password": "nouveau_mot_de_passe"
    }
    """
    user = request.user
    old_password = request.data.get('old_password')
    new_password = request.data.get('new_password')
    
    if not old_password or not new_password:
        return Response(
            {'error': 'Ancien et nouveau mot de passe requis'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Vérifier l'ancien mot de passe
    if not user.check_password(old_password):
        return Response(
            {'error': 'Ancien mot de passe incorrect'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Valider le nouveau mot de passe
    try:
        validate_password(new_password, user)
    except ValidationError as e:
        return Response(
            {'error': list(e.messages)},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Changer le mot de passe
    user.set_password(new_password)
    user.save()
    
    # Mettre à jour la session pour éviter la déconnexion
    update_session_auth_hash(request, user)
    
    return Response({
        'message': 'Mot de passe modifié avec succès',
        'last_password_change': user.updated_at
    })


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_account(request):
    """
    Supprimer le compte de l'utilisateur connecté
    DELETE /api/auth/delete-account/
    Body: {
        "password": "mot_de_passe_confirmation"
    }
    """
    user = request.user
    password = request.data.get('password')
    
    if not password:
        return Response(
            {'error': 'Mot de passe requis pour confirmer la suppression'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Vérifier le mot de passe
    if not user.check_password(password):
        return Response(
            {'error': 'Mot de passe incorrect'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Supprimer le compte
    username = user.username
    user.delete()
    
    return Response({
        'message': f'Compte {username} supprimé avec succès'
    }, status=status.HTTP_200_OK)


@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def upload_profile_picture(request):
    """
    Upload/Update profile picture
    POST /api/auth/upload-profile-picture/
    Body: multipart/form-data with 'profile_picture' file
    """
    user = request.user
    
    if 'profile_picture' not in request.FILES:
        return Response(
            {'error': 'Aucune image fournie'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Supprimer l'ancienne photo si elle existe
    if user.profile_picture:
        user.profile_picture.delete(save=False)
    
    user.profile_picture = request.FILES['profile_picture']
    user.save()
    
    return Response({
        'message': 'Photo de profil mise à jour avec succès',
        'profile_picture': request.build_absolute_uri(user.profile_picture.url) if user.profile_picture else None
    })


@api_view(['DELETE'])
@permission_classes([permissions.IsAuthenticated])
def delete_profile_picture(request):
    """
    Delete profile picture
    DELETE /api/auth/delete-profile-picture/
    """
    user = request.user
    
    if not user.profile_picture:
        return Response(
            {'error': 'Aucune photo de profil à supprimer'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    user.profile_picture.delete(save=True)
    
    return Response({
        'message': 'Photo de profil supprimée avec succès'
    })
