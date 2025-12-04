import React, { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { useParams, useNavigate } from 'react-router-dom';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import api, { appointmentsAPI } from '../../services/api';
import toast from 'react-hot-toast';
import ReviewForm from '../../components/doctor/ReviewForm';
import {
  Calendar,
  Clock,
  MapPin,
  User,
  X,
  CheckCircle,
  Video,
  FileText,
  AlertCircle,
  ArrowLeft,
  Phone,
  Mail,
  Download,
  Star
} from 'lucide-react';

const AppointmentDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [appointment, setAppointment] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [hasReview, setHasReview] = useState(false);
  const [reviewMessage, setReviewMessage] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/appointments/${id}/`);
        setAppointment(res.data);
        
        // Vérifier si le patient peut laisser un avis
        if (res.data.status === 'completed') {
          try {
            const reviewCheck = await api.get(`/appointments/${id}/can-review/`);
            setCanReview(reviewCheck.data.can_review);
            // Vérifier explicitement si un avis existe déjà
            setHasReview(reviewCheck.data.existing_review !== undefined);
            setReviewMessage(reviewCheck.data.reason || '');
          } catch (err) {
            console.error('Failed to check review status:', err);
          }
        }
      } catch (err) {
        console.error('Failed to load appointment:', err);
        toast.error('Erreur lors du chargement du rendez-vous');
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleCancel = async () => {
    if (!window.confirm("Êtes-vous sûr de vouloir annuler ce rendez-vous ?")) return;
    setLoading(true);
    try {
      await appointmentsAPI.cancelAppointment(id);
      toast.success('Rendez-vous annulé avec succès');
      navigate('/appointments');
    } catch (err) {
      console.error('Cancel failed:', err);
      const msg = err.response?.data?.error || err.message || "Erreur lors de l'annulation.";
      toast.error(typeof msg === 'string' ? msg : 'Erreur lors de l\'annulation');
    } finally {
      setLoading(false);
    }
  };

  const handleReviewSuccess = (reviewData) => {
    toast.success('Merci pour votre avis !');
    setShowReviewForm(false);
    setCanReview(false);
    setHasReview(true);
  };

  const getStatusInfo = (status) => {
    const statusConfig = {
      scheduled: { 
        color: 'primary', 
        bgColor: 'bg-primary/10',
        textColor: 'text-primary',
        borderColor: 'border-primary/30',
        icon: Clock, 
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

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );

  if (!appointment) return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="text-center py-20">
        <AlertCircle className="h-16 w-16 text-error mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-base-content mb-2">Rendez-vous introuvable</h2>
        <p className="text-base-content/70 mb-6">Le rendez-vous demandé n'existe pas ou vous n'y avez pas accès.</p>
        <button onClick={() => navigate('/appointments')} className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Retour aux rendez-vous
        </button>
      </div>
    </div>
  );

  const statusInfo = getStatusInfo(appointment.status);
  const StatusIcon = statusInfo.icon;
  const appointmentDate = DateTime.fromISO(appointment.appointment_date).setLocale('fr');
  const isUpcoming = ['scheduled', 'confirmed'].includes(appointment.status);
  const doctorName = appointment.doctor_name || appointment.doctor?.user?.first_name + ' ' + appointment.doctor?.user?.last_name;
  const doctorSpecialty = appointment.doctor_specialty || appointment.doctor?.specialty;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button 
          onClick={() => navigate('/appointments')}
          className="btn btn-ghost btn-sm mb-6 gap-2"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux rendez-vous
        </button>
        
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">
              Détails du Rendez-vous
            </h1>
            <p className="text-lg text-base-content/70">
              Consultation avec le Dr. {doctorName}
            </p>
          </div>
          
          <div className={`inline-flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-semibold ${statusInfo.bgColor} ${statusInfo.textColor} border ${statusInfo.borderColor}`}>
            <StatusIcon className="h-5 w-5" />
            <span>{statusInfo.label}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Carte principale */}
          <div className="card bg-base-100 shadow-xl border-2 border-base-300 overflow-hidden">
            {/* Header avec gradient */}
            <div className={`${statusInfo.bgColor} p-6 border-b-2 ${statusInfo.borderColor}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-start space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                    {doctorName.split(' ')[0][0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-base-content text-xl mb-1">
                      Dr. {doctorName}
                    </h3>
                    <p className="text-primary font-semibold">{doctorSpecialty}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
              {/* Date et heure */}
              <div className="bg-base-200 rounded-2xl p-4 border-2 border-base-300">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                      <Calendar className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <div className="text-xs text-base-content/60 font-medium">Date</div>
                      <div className="font-semibold text-base-content text-lg">
                        {appointmentDate.toLocaleString(DateTime.DATE_FULL)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center">
                      <Clock className="h-6 w-6 text-secondary" />
                    </div>
                    <div>
                      <div className="text-xs text-base-content/60 font-medium">Heure</div>
                      <div className="font-semibold text-base-content text-lg">
                        {appointmentDate.toLocaleString(DateTime.TIME_24_SIMPLE)}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Informations détaillées */}
              <div className="space-y-4">
                <div className="flex items-start space-x-3 p-4 bg-base-100 rounded-xl border border-base-300">
                  <User className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-xs text-base-content/60 font-medium mb-1">Patient</div>
                    <div className="font-medium text-base-content">{appointment.patient_name}</div>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-base-100 rounded-xl border border-base-300">
                  <MapPin className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-xs text-base-content/60 font-medium mb-1">Lieu</div>
                    <div className="text-base-content">
                      {appointment.location || `Cabinet du Dr. ${doctorName}`}
                    </div>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 bg-base-100 rounded-xl border border-base-300">
                  <FileText className="h-5 w-5 text-secondary mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="text-xs text-base-content/60 font-medium mb-1">Motif de consultation</div>
                    <div className="text-base-content">{appointment.reason || 'Non spécifié'}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between p-4 bg-base-200 rounded-xl">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-base-content/60" />
                    <span className="text-sm text-base-content/70">Durée estimée</span>
                  </div>
                  <span className="font-semibold text-base-content">{appointment.duration || '30'} minutes</span>
                </div>
              </div>

              {/* Raison d'annulation */}
              {appointment.status === 'cancelled' && appointment.cancellation_reason && (
                <div className="p-4 bg-error/10 rounded-xl border border-error/30">
                  <div className="flex items-start space-x-3">
                    <AlertCircle className="h-5 w-5 text-error mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm font-semibold text-error mb-1">Motif d'annulation</div>
                      <div className="text-base-content">{appointment.cancellation_reason}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="card bg-base-100 shadow-xl border-2 border-base-300 p-6">
            <h3 className="font-bold text-lg text-base-content mb-4">Actions</h3>
            <div className="flex flex-col gap-3">
              {isUpcoming && (
                <>
                  <button className="btn btn-primary gap-2">
                    <Video className="h-5 w-5" />
                    Rejoindre la consultation
                  </button>
                  <button
                    onClick={() => {
                      const doctorId = appointment.doctor?.id || appointment.doctor_id;
                      if (doctorId) {
                        navigate(`/doctors/${doctorId}/book?appointment=${appointment.id}`);
                      }
                    }}
                    className="btn btn-outline btn-primary gap-2"
                  >
                    <FileText className="h-5 w-5" />
                    Modifier
                  </button>
                  <button 
                    onClick={handleCancel}
                    className="btn btn-outline btn-error gap-2"
                    disabled={loading}
                  >
                    <X className="h-5 w-5" />
                    {loading ? 'Annulation...' : 'Annuler'}
                  </button>
                </>
              )}
              
              {appointment.status === 'completed' && (
                <>
                  {canReview && (
                    <button 
                      onClick={() => setShowReviewForm(true)}
                      className="btn btn-primary gap-2"
                    >
                      <Star className="h-5 w-5 fill-current" />
                      Laisser un avis
                    </button>
                  )}
                  
                  {hasReview && (
                    <div className="alert alert-success gap-2">
                      <CheckCircle className="h-5 w-5" />
                      <span>✓ Avis déjà déposé</span>
                    </div>
                  )}
                  
                  {!canReview && !hasReview && reviewMessage && (
                    <div className="alert alert-info gap-2">
                      <AlertCircle className="h-5 w-5" />
                      <span>{reviewMessage}</span>
                    </div>
                  )}
                  
                  <button className="btn btn-outline btn-primary gap-2">
                    <Download className="h-5 w-5" />
                    Télécharger le compte-rendu
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Contact */}
          <div className="card bg-base-100 shadow-xl border-2 border-base-300 p-6">
            <h3 className="font-bold text-lg text-base-content mb-4">Contact</h3>
            <div className="space-y-3">
              <button className="btn btn-outline w-full justify-start gap-2">
                <Phone className="h-4 w-4" />
                Appeler le cabinet
              </button>
              <button className="btn btn-outline w-full justify-start gap-2">
                <Mail className="h-4 w-4" />
                Envoyer un email
              </button>
            </div>
          </div>

          {/* Documents */}
          {appointment.status === 'completed' && (
            <div className="card bg-base-100 shadow-xl border-2 border-base-300 p-6">
              <h3 className="font-bold text-lg text-base-content mb-4">Documents</h3>
              <div className="space-y-2">
                <button className="btn btn-ghost btn-sm w-full justify-start gap-2">
                  <FileText className="h-4 w-4" />
                  Ordonnance
                </button>
                <button className="btn btn-ghost btn-sm w-full justify-start gap-2">
                  <FileText className="h-4 w-4" />
                  Compte-rendu
                </button>
                <button className="btn btn-ghost btn-sm w-full justify-start gap-2">
                  <FileText className="h-4 w-4" />
                  Facture
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal pour laisser un avis */}
      {showReviewForm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-base-100 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-base-100 border-b-2 border-base-300 p-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-base-content">Laissez votre avis</h2>
              <button 
                onClick={() => setShowReviewForm(false)}
                className="btn btn-ghost btn-sm btn-circle"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-6">
              <ReviewForm
                appointment={appointment}
                onSuccess={handleReviewSuccess}
                onCancel={() => setShowReviewForm(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AppointmentDetail;