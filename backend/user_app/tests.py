from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from .models import CustomUser, PatientProfile, DoctorProfile

class UserTests(APITestCase):
    def setUp(self):
        # Données de test
        self.patient_data = {
            'username': 'patient1',
            'email': 'patient@test.com',
            'password': 'testpass123',
            'password2': 'testpass123',
            'user_type': 'patient',
            'first_name': 'John',
            'last_name': 'Doe',
            'phone_number': '+1234567890'
        }
        
        self.doctor_data = {
            'username': 'doctor1',
            'email': 'doctor@test.com',
            'password': 'testpass123',
            'password2': 'testpass123',
            'user_type': 'doctor',
            'first_name': 'Jane',
            'last_name': 'Smith',
            'phone_number': '+1234567891',
            # ⭐⭐ AJOUTEZ TOUS LES CHAMPS OBLIGATOIRES DE DoctorProfile ⭐⭐
            'specialty': 'Cardiology',
            'license_number': 'MED12345',
            'experience_years': 5,
            'consultation_fee': 150.00,
            'languages': ['English', 'French']  # JSONField avec valeur par défaut
        }
        
        self.login_data = {
            'username': 'patient1',
            'password': 'testpass123'
        }
        
    def test_patient_registration(self):
        """Test de l'inscription d'un patient"""
        url = reverse('register')
        response = self.client.post(url, self.patient_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(CustomUser.objects.count(), 1)
        self.assertEqual(PatientProfile.objects.count(), 1)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_doctor_registration(self):
        """Test de l'inscription d'un médecin"""
        url = reverse('register')
        response = self.client.post(url, self.doctor_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(DoctorProfile.objects.count(), 1)
        self.assertEqual(response.data['user']['user_type'], 'doctor')

    def test_user_login(self):
        """Test de la connexion utilisateur"""
        # Créer l'utilisateur d'abord
        self.client.post(reverse('register'), self.patient_data, format='json')
        
        url = reverse('login')
        response = self.client.post(url, self.login_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_password_mismatch(self):
        """Test d'erreur quand les mots de passe ne correspondent pas"""
        invalid_data = self.patient_data.copy()
        invalid_data['password2'] = 'differentpassword'
        
        url = reverse('register')
        response = self.client.post(url, invalid_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('password', response.data)

    def test_get_user_profile(self):
        """Test de récupération du profil utilisateur"""
        # Créer et connecter l'utilisateur
        self.client.post(reverse('register'), self.patient_data, format='json')
        login_response = self.client.post(reverse('login'), self.login_data, format='json')
        
        token = login_response.data['access']
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        
        url = reverse('user-profile')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'patient1')
        self.assertEqual(response.data['user_type'], 'patient')