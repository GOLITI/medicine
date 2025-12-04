# backend/doctor_app/tests.py
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from user_app.models import CustomUser, DoctorProfile
from .models import Availability, Review

class DoctorTests(APITestCase):
    def setUp(self):
        # Créer un utilisateur docteur
        self.doctor_user = CustomUser.objects.create_user(
            username='docteur_test',
            email='docteur@test.com',
            password='testpass123',
            user_type='doctor',
            first_name='Jean',
            last_name='Dupont'
        )
        
        # Créer le profil docteur
        self.doctor = DoctorProfile.objects.create(
            user=self.doctor_user,
            specialty='Cardiologie',
            license_number='CARD12345',
            experience_years=10,
            consultation_fee=150.00,
            languages=['Français', 'Anglais']
        )
        
        # Créer des disponibilités
        self.availability = Availability.objects.create(
            doctor=self.doctor,
            day_of_week=1,  # Mardi
            start_time='09:00',
            end_time='17:00'
        )
        
        # Créer des avis
        self.review = Review.objects.create(
            doctor=self.doctor,
            patient_name='Patient Test',
            rating=5,
            comment='Excellent docteur !'
        )
        
        # Données pour créer un avis
        self.review_data = {
            'patient_name': 'Nouveau Patient',
            'rating': 4,
            'comment': 'Très bon professionnel'
        }

    def test_doctor_list(self):
        """Test de la liste des docteurs"""
        url = reverse('doctor-list')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Si pagination activée
        if 'results' in response.data:
            self.assertEqual(len(response.data['results']), 1)
            self.assertEqual(response.data['results'][0]['specialty'], 'Cardiologie')
        else:
            # Si pas de pagination
            self.assertEqual(len(response.data), 1)
            self.assertEqual(response.data[0]['specialty'], 'Cardiologie')

    def test_doctor_detail(self):
        """Test des détails d'un docteur"""
        url = reverse('doctor-detail', kwargs={'pk': self.doctor.id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['specialty'], 'Cardiologie')
        self.assertEqual(response.data['user']['first_name'], 'Jean')

    def test_doctor_availabilities(self):
        """Test des disponibilités d'un docteur"""
        url = reverse('doctor-availability', kwargs={'doctor_id': self.doctor.id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Si pagination activée
        if 'results' in response.data:
            self.assertEqual(len(response.data['results']), 1)
            self.assertEqual(response.data['results'][0]['day_of_week'], 1)
        else:
            # Si pas de pagination
            self.assertEqual(len(response.data), 1)
            self.assertEqual(response.data[0]['day_of_week'], 1)

    def test_review_list(self):
        """Test de la liste des avis"""
        url = reverse('review-list', kwargs={'doctor_id': self.doctor.id})
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Si pagination activée
        if 'results' in response.data:
            self.assertEqual(len(response.data['results']), 1)
            self.assertEqual(response.data['results'][0]['rating'], 5)
        else:
            # Si pas de pagination
            self.assertEqual(len(response.data), 1)
            self.assertEqual(response.data[0]['rating'], 5)

    def test_create_review_authenticated(self):
        """Test de création d'un avis (authentifié)"""
        # Authentifier l'utilisateur
        self.client.force_authenticate(user=self.doctor_user)
        
        url = reverse('review-list', kwargs={'doctor_id': self.doctor.id})
        response = self.client.post(url, self.review_data, format='json')
        
        # Debug: afficher l'erreur si elle existe
        if response.status_code != status.HTTP_201_CREATED:
            print("Erreur de création:", response.data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Review.objects.count(), 2)
        self.assertEqual(response.data['patient_name'], 'Nouveau Patient')

    def test_create_review_unauthenticated(self):
        """Test de création d'un avis (non authentifié)"""
        url = reverse('review-list', kwargs={'doctor_id': self.doctor.id})
        response = self.client.post(url, self.review_data, format='json')
        
        # Doit retourner 401 ou 403 car non authentifié
        self.assertIn(response.status_code, [status.HTTP_401_UNAUTHORIZED, status.HTTP_403_FORBIDDEN])

    def test_doctor_specialties(self):
        """Test de la liste des spécialités"""
        url = reverse('doctor-specialties')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('Cardiologie', response.data)

    def test_doctor_filter_by_specialty(self):
        """Test du filtrage par spécialité"""
        url = reverse('doctor-list') + '?specialty=Cardiologie'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Si pagination activée
        if 'results' in response.data:
            self.assertEqual(len(response.data['results']), 1)
        else:
            # Si pas de pagination
            self.assertEqual(len(response.data), 1)

    def test_doctor_search(self):
        """Test de la recherche de docteurs"""
        url = reverse('doctor-list') + '?search=Jean'
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Si pagination activée
        if 'results' in response.data:
            self.assertEqual(len(response.data['results']), 1)
        else:
            # Si pas de pagination
            self.assertEqual(len(response.data), 1)