# backend/appointment_app/urls.py
from django.urls import path
from . import views

urlpatterns = [
    path('', views.AppointmentListView.as_view(), name='appointment-list'),
    path('my-appointments/', views.AppointmentListView.as_view(), name='my-appointments'),  # ⭐ ALIAS
    path('doctor-appointments/', views.DoctorAppointmentListView.as_view(), name='doctor-appointments'),
    path('<int:pk>/', views.AppointmentDetailView.as_view(), name='appointment-detail'),
    path('<int:appointment_id>/cancel/', views.cancel_appointment, name='cancel-appointment'),
    path('<int:appointment_id>/confirm/', views.confirm_appointment, name='confirm-appointment'),
    path('<int:appointment_id>/doctor-cancel/', views.doctor_cancel_appointment, name='doctor-cancel-appointment'),
    path('<int:appointment_id>/delete/', views.delete_appointment, name='delete-appointment'),
    path('doctors/<int:doctor_id>/available-slots/', views.available_time_slots, name='available-slots'),
    path('notifications/', views.notifications_list, name='notifications-list'),
    path('notifications/<int:pk>/mark-read/', views.notification_mark_read, name='notification-mark-read'),
    path('notifications/mark-all-read/', views.notifications_mark_all_read, name='notifications-mark-all-read'),
    # Statistiques publiques
    path('monthly-count/', views.monthly_appointments_count, name='monthly-count'),
    # Reviews (avis)
    path('<int:appointment_id>/review/', views.create_review, name='create-review'),
    path('<int:appointment_id>/can-review/', views.can_review_appointment, name='can-review'),
    path('doctors/<int:doctor_id>/reviews/', views.doctor_reviews, name='doctor-reviews'),
    path('my-reviews/', views.patient_reviews, name='patient-reviews'),
]