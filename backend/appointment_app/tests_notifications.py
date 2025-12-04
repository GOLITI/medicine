from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase
from django.utils import timezone
from datetime import timedelta
from user_app.models import CustomUser, DoctorProfile, PatientProfile
from .models import Notification, Appointment


class NotificationTests(APITestCase):
    def setUp(self):
        # create doctor and patient
        self.doctor_user = CustomUser.objects.create_user(username='docnotif', password='pass', user_type='doctor', first_name='Doc', last_name='Notif')
        self.doctor_profile = DoctorProfile.objects.create(user=self.doctor_user, specialty='Cardio', license_number='LIC-NOT', experience_years=5, consultation_fee=50)

        self.patient_user = CustomUser.objects.create_user(username='patnotif', password='pass', user_type='patient', first_name='Pat', last_name='Notif')
        self.patient_profile = PatientProfile.objects.create(user=self.patient_user)

        # create appointments and notifications
        self.appointment = Appointment.objects.create(
            patient=self.patient_user,
            doctor=self.doctor_profile,
            appointment_date=timezone.now() + timedelta(days=2),
            duration=30,
            reason='Test',
            status='scheduled'
        )

        Notification.objects.create(user=self.patient_user, title='Sys note', message='System message', category='system')
        Notification.objects.create(user=self.patient_user, title='Appt note', message='Appointment message', category='appointment', appointment=self.appointment)

    def test_mark_all_read(self):
        self.client.force_authenticate(user=self.patient_user)
        url = reverse('notifications-mark-all-read')
        response = self.client.post(url)
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        # check all are read
        unread = Notification.objects.filter(user=self.patient_user, is_read=False).count()
        self.assertEqual(unread, 0)

    def test_notifications_filters_pagination(self):
        self.client.force_authenticate(user=self.patient_user)
        url = reverse('notifications-list')
        # test unread filter
        resp_unread = self.client.get(url, {'unread': 'true'})
        self.assertEqual(resp_unread.status_code, status.HTTP_200_OK)
        self.assertIn('results', resp_unread.data)
        self.assertGreaterEqual(resp_unread.data['count'], 2)

        # test type filter (category)
        resp_type = self.client.get(url, {'unread': 'true', 'page': 1, 'page_size': 1, 'date_from': (timezone.now() - timedelta(days=1)).strftime('%Y-%m-%d')})
        self.assertEqual(resp_type.status_code, status.HTTP_200_OK)
        self.assertIn('results', resp_type.data)
        self.assertEqual(resp_type.data['page'], 1)
        self.assertEqual(resp_type.data['page_size'], 1)