# backend/appointment_app/tests.py
from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.utils import timezone
from datetime import datetime, timedelta
from user_app.models import CustomUser, DoctorProfile, PatientProfile
from .models import Appointment

class AppointmentTests(APITestCase):
    def setUp(self):
        # Créer un médecin
        self.doctor_user = CustomUser.objects.create_user(
            username='doctorappt',
            email='doctor@appt.com',
            password='testpass123',
            user_type='doctor',
            first_name='Doctor',
            last_name='Appointment'
        )
        
        self.doctor_profile = DoctorProfile.objects.create(
            user=self.doctor_user,
            specialty='Dermatologie',
            license_number='LIC67890',
            experience_years=8,
            consultation_fee=80.00
        )
        
        # Créer un patient
        self.patient_user = CustomUser.objects.create_user(
            username='patientappt',
            email='patient@appt.com',
            password='testpass123',
            user_type='patient',
            first_name='Patient',
            last_name='Appointment'
        )
        
        self.patient_profile = PatientProfile.objects.create(user=self.patient_user)
        
        # Créer un rendez-vous
        self.appointment_date = timezone.now() + timedelta(days=7)
        self.appointment = Appointment.objects.create(
            patient=self.patient_user,
            doctor=self.doctor_profile,
            appointment_date=self.appointment_date,
            duration=30,
            reason='Consultation de routine',
            status='scheduled'
        )

    def test_create_appointment(self):
        """Test de création d'un rendez-vous"""
        self.client.force_authenticate(user=self.patient_user)
        
        url = reverse('appointment-list')
        appointment_data = {
            'doctor': self.doctor_profile.id,
            'appointment_date': (self.appointment_date + timedelta(days=1)).isoformat(),
            'duration': 45,
            'reason': 'Nouvelle consultation'
        }
        
        response = self.client.post(url, appointment_data, format='json')
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Appointment.objects.count(), 2)
        # ⭐ CORRECTION: Vérifier dans la base de données au lieu de response.data
        new_appointment = Appointment.objects.latest('id')
        self.assertEqual(new_appointment.status, 'scheduled')

    def test_get_patient_appointments(self):
        """Test de récupération des rendez-vous d'un patient"""
        self.client.force_authenticate(user=self.patient_user)
        
        url = reverse('appointment-list')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # Gestion pagination
        if 'results' in response.data:
            self.assertEqual(len(response.data['results']), 1)
            self.assertEqual(response.data['results'][0]['reason'], 'Consultation de routine')
        else:
            self.assertEqual(len(response.data), 1)
            self.assertEqual(response.data[0]['reason'], 'Consultation de routine')

    def test_cancel_appointment(self):
        """Test d'annulation d'un rendez-vous"""
        self.client.force_authenticate(user=self.patient_user)
        
        url = reverse('cancel-appointment', kwargs={'appointment_id': self.appointment.id})
        response = self.client.post(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Vérifier que le statut a été mis à jour
        self.appointment.refresh_from_db()
        self.assertEqual(self.appointment.status, 'cancelled')

    def test_available_time_slots(self):
        """Test des créneaux horaires disponibles"""
        self.client.force_authenticate(user=self.patient_user)
        
        future_date = (timezone.now() + timedelta(days=1)).strftime('%Y-%m-%d')
        url = reverse('available-slots', kwargs={'doctor_id': self.doctor_profile.id})
        url += f'?date={future_date}'
        
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('available_slots', response.data)

    def test_doctor_confirm_and_cancel_with_reason(self):
        """Test que le médecin peut confirmer et annuler (avec motif) un rendez-vous"""
        # Authentifier en tant que médecin
        self.client.force_authenticate(user=self.doctor_user)

        # Confirmer le rendez-vous
        confirm_url = reverse('confirm-appointment', kwargs={'appointment_id': self.appointment.id})
        resp_confirm = self.client.post(confirm_url)
        self.assertEqual(resp_confirm.status_code, status.HTTP_200_OK)
        self.appointment.refresh_from_db()
        self.assertEqual(self.appointment.status, 'confirmed')

        # Refuser/annuler avec un motif
        cancel_url = reverse('doctor-cancel-appointment', kwargs={'appointment_id': self.appointment.id})
        resp_cancel = self.client.post(cancel_url, data={'reason': 'Indisponible ce jour'})
        self.assertEqual(resp_cancel.status_code, status.HTTP_200_OK)
        self.appointment.refresh_from_db()
        self.assertEqual(self.appointment.status, 'cancelled')
        self.assertEqual(self.appointment.cancellation_reason, 'Indisponible ce jour')