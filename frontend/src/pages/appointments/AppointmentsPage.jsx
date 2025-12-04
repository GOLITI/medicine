import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DateTime } from 'luxon';
import { appointmentsAPI } from '../../services/api';
import ReviewForm from '../../components/doctor/ReviewForm';
import { 
  Calendar, Clock, MapPin, User, X, CheckCircle, 
  Clock as ClockIcon, Video, FileText, AlertCircle,
  Plus, Filter, Download, Star
} from 'lucide-react';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const AppointmentsPage = () => {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const response = await appointmentsAPI.getAppointments();
      setAppointments(response.data.results || response.data);
    } catch (error) {
      console.error('Error loading appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      return;
    }

    try {
      await appointmentsAPI.cancelAppointment(appointmentId);
      setAppointments(prev => 
        prev.map(apt => 
          apt.id === appointmentId 
            ? { ...apt, status: 'cancelled' }
            : apt
        )
      );
    } catch (error) {
      console.error('Error cancelling appointment:', error);
      alert('Erreur lors de l\'annulation du rendez-vous');
    }
  };

  const getStatusInfo = (status) => {
    const statusConfig = {
      scheduled: { 
        color: 'primary', 
        bgColor: 'bg-primary/10',
        textColor: 'text-primary',
        borderColor: 'border-primary/30',
        icon: ClockIcon, 
        label: 'Programmé' 
      },
      confirmed: { 
        color: 'success', 
        bgColor: 'bg-success/10',
        textColor: 'text-success',
        borderColor: 'border-success/30',
        icon: CheckCircle, 
        label: 'Confirmé' 
      },
      completed: { 
        color: 'base-content', 
        bgColor: 'bg-base-200',
        textColor: 'text-base-content',
        borderColor: 'border-base-300',
        icon: CheckCircle, 
        label: 'Terminé' 
      },
      cancelled: { 
        color: 'error', 
        bgColor: 'bg-error/10',
        textColor: 'text-error',
        borderColor: 'border-error/30',
        icon: X, 
        label: 'Annulé' 
      },
      no_show: { 
        color: 'warning', 
        bgColor: 'bg-warning/10',
        textColor: 'text-warning',
        borderColor: 'border-warning/30',
        icon: AlertCircle, 
        label: 'Non honoré' 
      }
    };
    
    return statusConfig[status] || statusConfig.scheduled;
  };

  const filteredAppointments = appointments.filter(apt => {
    if (activeTab === 'upcoming') {
      return ['scheduled', 'confirmed'].includes(apt.status);
    } else if (activeTab === 'past') {
      return ['completed', 'cancelled', 'no_show'].includes(apt.status);
    }
    return true;
  });

  const AppointmentCard = ({ appointment }) => {
    const statusInfo = getStatusInfo(appointment.status);
    const StatusIcon = statusInfo.icon;
    const appointmentDate = DateTime.fromISO(appointment.appointment_date).setLocale('fr');
    const isUpcoming = ['scheduled', 'confirmed'].includes(appointment.status);
    const isCompleted = appointment.status === 'completed';
    const canReview = isCompleted && !appointment.has_review;
    const navigate = useNavigate();
    
    return (
      <div className={`card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 ${statusInfo.borderColor} overflow-hidden`}>
        {/* Header avec gradient */}
        <div className={`${statusInfo.bgColor} p-6 border-b-2 ${statusInfo.borderColor}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start space-x-4">
              <div className={`w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg`}>
                {appointment.doctor_name.split(' ')[0][0]}
              </div>
              <div>
                <h3 className="font-bold text-base-content text-xl mb-1">
                  Dr. {appointment.doctor_name}
                </h3>
                <p className="text-primary font-semibold mb-2">{appointment.doctor_specialty}</p>
                <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.bgColor} ${statusInfo.textColor} border ${statusInfo.borderColor}`}>
                  <StatusIcon className="h-4 w-4" />
                  <span>{statusInfo.label}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Date et heure - Plus visibles */}
          <div className="bg-base-200 rounded-2xl p-4 border-2 border-base-300">
            <div className="grid grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-primary/20 rounded-xl flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <div className="text-xs text-base-content/60 font-medium">Date</div>
                  <div className="font-semibold text-base-content">
                    {appointmentDate.toLocaleString(DateTime.DATE_FULL)}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-secondary/20 rounded-xl flex items-center justify-center">
                  <Clock className="h-5 w-5 text-secondary" />
                </div>
                <div>
                  <div className="text-xs text-base-content/60 font-medium">Heure</div>
                  <div className="font-semibold text-base-content">
                    {appointmentDate.toLocaleString(DateTime.TIME_24_SIMPLE)}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Détails */}
          <div className="space-y-3">
            <div className="flex items-start space-x-3 p-3 bg-base-100 rounded-xl border border-base-300">
              <User className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs text-base-content/60 font-medium mb-1">Patient</div>
                <div className="font-medium text-base-content">{appointment.patient_name}</div>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-base-100 rounded-xl border border-base-300">
              <MapPin className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs text-base-content/60 font-medium mb-1">Lieu</div>
                <div className="text-sm text-base-content">
                  Cabinet du Dr. {appointment.doctor_name}
                </div>
              </div>
            </div>

            <div className="flex items-start space-x-3 p-3 bg-base-100 rounded-xl border border-base-300">
              <FileText className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
              <div className="flex-1">
                <div className="text-xs text-base-content/60 font-medium mb-1">Motif</div>
                <div className="text-sm text-base-content">{appointment.reason}</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl">
              <div className="flex items-center space-x-2">
                <Clock className="h-4 w-4 text-base-content/60" />
                <span className="text-sm text-base-content/70">Durée</span>
              </div>
              <span className="font-semibold text-base-content">{appointment.duration} min</span>
            </div>
          </div>

          {/* Actions */}
          {isUpcoming && (
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-base-300">
              <button
                onClick={() => navigate(`/appointments/${appointment.id}`)}
                className="btn btn-primary flex-1 shadow-lg hover:shadow-xl"
              >
                <Video className="h-5 w-5" />
                Rejoindre
              </button>
              <button
                onClick={() => {
                  const doctorId = appointment.doctor?.id || appointment.doctor_id || appointment.doctor;
                  if (doctorId) {
                    // Pass the appointment id so the booking page can fetch and prefill for editing
                    navigate(`/doctors/${doctorId}/book?appointment=${appointment.id}`);
                  } else {
                    // Fallback: go to doctors list
                    navigate('/doctors');
                  }
                }}
                className="btn btn-outline btn-primary"
              >
                <FileText className="h-5 w-5" />
                Modifier
              </button>
              <button 
                onClick={() => handleCancelAppointment(appointment.id)}
                className="btn btn-outline btn-error"
              >
                <X className="h-5 w-5" />
                Annuler
              </button>
            </div>
          )}

          {appointment.status === 'completed' && (
            <div className="flex gap-3 pt-4 border-t-2 border-base-300">
              {canReview ? (
                <button 
                  onClick={() => {
                    setSelectedAppointment(appointment);
                    setReviewModalOpen(true);
                  }}
                  className="btn btn-primary flex-1"
                >
                  <Star className="h-5 w-5" />
                  Laisser un avis
                </button>
              ) : appointment.has_review ? (
                <div className="flex-1 bg-success/10 border-2 border-success/30 rounded-xl p-3 text-center">
                  <div className="flex items-center justify-center gap-2 text-success font-medium">
                    <CheckCircle className="h-5 w-5" />
                    <span>Avis déjà déposé</span>
                  </div>
                </div>
              ) : null}
              <button className="btn btn-outline btn-primary flex-1">
                <Download className="h-5 w-5" />
                Télécharger le compte-rendu
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  const tabs = [
    { 
      id: 'upcoming', 
      name: 'À venir', 
      count: appointments.filter(a => ['scheduled', 'confirmed'].includes(a.status)).length,
      icon: Clock
    },
    { 
      id: 'past', 
      name: 'Passés', 
      count: appointments.filter(a => ['completed', 'cancelled', 'no_show'].includes(a.status)).length,
      icon: CheckCircle
    },
    { 
      id: 'all', 
      name: 'Tous', 
      count: appointments.length,
      icon: Calendar
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header amélioré */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">
              Mes Rendez-vous
            </h1>
            <p className="text-lg text-base-content/70">
              Gérez et suivez tous vos rendez-vous médicaux
            </p>
          </div>
          <button onClick={() => navigate('/doctors')} className="btn btn-primary shadow-lg hover:shadow-xl mt-4 sm:mt-0">
            <Plus className="h-5 w-5" />
            Nouveau rendez-vous
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-5 border-2 border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">À venir</p>
                <p className="text-3xl font-bold text-primary">
                  {appointments.filter(a => ['scheduled', 'confirmed'].includes(a.status)).length}
                </p>
              </div>
              <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                <Clock className="h-6 w-6 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-2xl p-5 border-2 border-success/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Complétés</p>
                <p className="text-3xl font-bold text-success">
                  {appointments.filter(a => a.status === 'completed').length}
                </p>
              </div>
              <div className="w-12 h-12 bg-success/20 rounded-xl flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-2xl p-5 border-2 border-secondary/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Total</p>
                <p className="text-3xl font-bold text-secondary">
                  {appointments.length}
                </p>
              </div>
              <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center">
                <Calendar className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs améliorés */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold
                  transition-all duration-300 border-2
                  ${activeTab === tab.id
                    ? 'bg-primary text-primary-content border-primary shadow-lg'
                    : 'bg-base-100 text-base-content border-base-300 hover:border-primary/50 hover:bg-base-200'
                  }
                `}
              >
                <TabIcon className="h-5 w-5" />
                <span>{tab.name}</span>
                <span className={`
                  badge badge-sm
                  ${activeTab === tab.id ? 'badge-secondary' : 'badge-neutral'}
                `}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
        
        <button className="btn btn-outline btn-sm gap-2">
          <Filter className="h-4 w-4" />
          Filtres
        </button>
      </div>

      {/* Appointments List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="space-y-6">
          {filteredAppointments.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-32 h-32 bg-gradient-to-br from-base-200 to-base-300 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Calendar className="h-16 w-16 text-base-content/40" />
              </div>
              <h3 className="text-2xl font-bold text-base-content mb-3">
                Aucun rendez-vous {activeTab === 'upcoming' ? 'à venir' : activeTab === 'past' ? 'passé' : ''}
              </h3>
              <p className="text-base-content/70 mb-6 max-w-md mx-auto">
                {activeTab === 'upcoming' 
                  ? 'Prenez votre premier rendez-vous avec un de nos médecins partenaires'
                  : activeTab === 'past'
                  ? 'Vos rendez-vous passés apparaîtront ici'
                  : 'Vous n\'avez aucun rendez-vous pour le moment'
                }
              </p>
              {activeTab === 'upcoming' && (
                <button className="btn btn-primary btn-lg shadow-lg hover:shadow-xl">
                  <Plus className="h-5 w-5" />
                  Prendre un rendez-vous
                </button>
              )}
            </div>
          ) : (
            filteredAppointments.map((appointment) => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </div>
      )}

      {/* Modal pour laisser un avis */}
      {reviewModalOpen && selectedAppointment && (
        <ReviewForm
          appointmentId={selectedAppointment.id}
          doctorId={selectedAppointment.doctor?.id || selectedAppointment.doctor_id || selectedAppointment.doctor}
          doctorName={selectedAppointment.doctor_name}
          onClose={() => {
            setReviewModalOpen(false);
            setSelectedAppointment(null);
          }}
          onSuccess={() => {
            setReviewModalOpen(false);
            setSelectedAppointment(null);
            // Marquer le RDV comme ayant un avis
            setAppointments(prev => 
              prev.map(apt => 
                apt.id === selectedAppointment.id 
                  ? { ...apt, has_review: true }
                  : apt
              )
            );
          }}
        />
      )}
    </div>
  );
};

export default AppointmentsPage;