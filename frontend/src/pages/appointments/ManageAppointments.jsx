import React, { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { Calendar, Clock, User, CheckCircle, X, AlertCircle, Phone, Mail } from 'lucide-react';
import api, { appointmentsAPI } from '../../services/api';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import toast from 'react-hot-toast';

const ManageAppointments = () => {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalReason, setModalReason] = useState('');
  const [modalAppointmentId, setModalAppointmentId] = useState(null);
  const [activeTab, setActiveTab] = useState('pending');

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await api.get('/appointments/doctor-appointments/');
        const data = Array.isArray(res.data) ? res.data : (res.data?.results || []);
        setAppointments(data);
      } catch (err) {
        console.error('Failed to load doctor appointments:', err);
        toast.error('Impossible de charger les rendez-vous');
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleCancel = async (id) => {
    setModalAppointmentId(id);
    setModalReason('');
    setModalOpen(true);
  };

  const handleConfirm = async (id) => {
    if (!window.confirm('Confirmer ce rendez-vous ?')) return;
    try {
      await appointmentsAPI.confirmAppointment(id);
      toast.success('Rendez-vous confirmé');
      setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'confirmed' } : a));
    } catch (err) {
      console.error('Confirm failed:', err);
      toast.error('Erreur lors de la confirmation');
    }
  };

  const getStatusInfo = (status) => {
    const statusConfig = {
      scheduled: { 
        color: 'warning', 
        bgColor: 'bg-warning/10',
        textColor: 'text-warning',
        borderColor: 'border-warning/30',
        icon: Clock, 
        label: 'En attente' 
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
        color: 'error', 
        bgColor: 'bg-error/10',
        textColor: 'text-error',
        borderColor: 'border-error/30',
        icon: AlertCircle, 
        label: 'Absent' 
      }
    };
    
    return statusConfig[status] || statusConfig.scheduled;
  };

  const filteredAppointments = appointments.filter(apt => {
    if (activeTab === 'pending') {
      return apt.status === 'scheduled';
    } else if (activeTab === 'confirmed') {
      return apt.status === 'confirmed';
    } else if (activeTab === 'completed') {
      return ['completed', 'cancelled', 'no_show'].includes(apt.status);
    }
    return true;
  });

  const pendingCount = appointments.filter(a => a.status === 'scheduled').length;
  const confirmedCount = appointments.filter(a => a.status === 'confirmed').length;
  const completedCount = appointments.filter(a => ['completed', 'cancelled', 'no_show'].includes(a.status)).length;

  const tabs = [
    { id: 'pending', name: 'En attente', count: pendingCount, icon: Clock },
    { id: 'confirmed', name: 'Confirmés', count: confirmedCount, icon: CheckCircle },
    { id: 'completed', name: 'Terminés', count: completedCount, icon: Calendar },
    { id: 'all', name: 'Tous', count: appointments.length, icon: Calendar }
  ];

  const AppointmentCard = ({ appt }) => {
    const statusInfo = getStatusInfo(appt.status);
    const StatusIcon = statusInfo.icon;
    const appointmentDate = DateTime.fromISO(appt.appointment_date).setLocale('fr');
    
    return (
      <div className={`card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 ${statusInfo.borderColor} overflow-hidden`}>
        <div className={`${statusInfo.bgColor} p-6 border-b-2 ${statusInfo.borderColor}`}>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg">
                {(appt.patient_name || appt.patient?.username || 'P')[0].toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-xl text-base-content mb-1">
                  {appt.patient_name || appt.patient?.username}
                </h3>
                <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-sm font-semibold ${statusInfo.bgColor} ${statusInfo.textColor} border ${statusInfo.borderColor}`}>
                  <StatusIcon className="h-4 w-4" />
                  <span>{statusInfo.label}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4">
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

          {appt.reason && (
            <div className="flex items-start space-x-3 p-3 bg-base-100 rounded-xl border border-base-300">
              <AlertCircle className="h-5 w-5 text-info mt-0.5 flex-shrink-0" />
              <div>
                <div className="text-xs text-base-content/60 font-medium mb-1">Motif</div>
                <div className="text-sm text-base-content">{appt.reason}</div>
              </div>
            </div>
          )}

          {appt.status === 'scheduled' && (
            <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t-2 border-base-300">
              <button 
                onClick={() => handleConfirm(appt.id)} 
                className="btn btn-success flex-1 shadow-lg hover:shadow-xl"
              >
                <CheckCircle className="h-5 w-5" />
                Accepter
              </button>
              <button 
                onClick={() => handleCancel(appt.id)} 
                className="btn btn-outline btn-error flex-1"
              >
                <X className="h-5 w-5" />
                Refuser
              </button>
            </div>
          )}

          {appt.status === 'confirmed' && (
            <div className="flex gap-3 pt-4 border-t-2 border-base-300">
              <button 
                onClick={async () => {
                  if (!window.confirm('Marquer ce rendez-vous comme terminé ?')) return;
                  try {
                    await api.patch(`/appointments/${appt.id}/`, { status: 'completed' });
                    toast.success('Rendez-vous marqué comme terminé');
                    setAppointments(prev => prev.map(a => a.id === appt.id ? { ...a, status: 'completed' } : a));
                  } catch (err) {
                    console.error('Complete failed:', err);
                    toast.error('Erreur lors du marquage comme terminé');
                  }
                }}
                className="btn btn-primary flex-1 shadow-lg hover:shadow-xl"
              >
                <CheckCircle className="h-5 w-5" />
                Marquer comme terminé
              </button>
              <button 
                onClick={() => handleCancel(appt.id)} 
                className="btn btn-outline btn-error flex-1"
              >
                <X className="h-5 w-5" />
                Annuler
              </button>
            </div>
          )}

          {(appt.status === 'cancelled' || appt.status === 'completed' || appt.status === 'no_show') && (
            <div className="flex gap-3 pt-4 border-t-2 border-base-300">
              <button
                onClick={async () => {
                  if (!window.confirm('Supprimer définitivement ce rendez-vous ? Cette action est irréversible.')) return;
                  try {
                    await appointmentsAPI.deleteAppointment(appt.id);
                    toast.success('Rendez-vous supprimé');
                    setAppointments(prev => prev.filter(a => a.id !== appt.id));
                  } catch (err) {
                    console.error('Delete failed:', err);
                    // Show server-provided message when available
                    const serverMessage = err?.response?.data?.message || err?.response?.data?.error;
                    if (serverMessage) {
                      toast.error(serverMessage);
                    } else {
                      toast.error('Erreur lors de la suppression');
                    }
                  }
                }}
                className="btn btn-ghost btn-error flex-1 border border-error/20"
              >
                <X className="h-5 w-5" />
                Supprimer définitivement
              </button>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">
              Gérer les rendez-vous
            </h1>
            <p className="text-lg text-base-content/70">
              Acceptez ou refusez les demandes de rendez-vous
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-2xl p-5 border-2 border-warning/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">En attente</p>
                <p className="text-3xl font-bold text-warning">{pendingCount}</p>
              </div>
              <div className="w-12 h-12 bg-warning/20 rounded-xl flex items-center justify-center">
                <Clock className="h-6 w-6 text-warning" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-2xl p-5 border-2 border-success/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Confirmés</p>
                <p className="text-3xl font-bold text-success">{confirmedCount}</p>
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
                <p className="text-3xl font-bold text-secondary">{appointments.length}</p>
              </div>
              <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center">
                <Calendar className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 mb-8">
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
              <h3 className="text-2xl font-bold text-base-content mb-3">Aucun rendez-vous</h3>
              <p className="text-base-content/70 mb-6 max-w-md mx-auto">
                {activeTab === 'pending' 
                  ? 'Aucun rendez-vous en attente de confirmation'
                  : activeTab === 'confirmed'
                  ? 'Aucun rendez-vous confirmé'
                  : activeTab === 'completed'
                  ? 'Aucun rendez-vous terminé'
                  : 'Aucun rendez-vous à gérer pour le moment'}
              </p>
            </div>
          ) : (
            filteredAppointments.map(appt => (
              <AppointmentCard key={appt.id} appt={appt} />
            ))
          )}
        </div>
      )}

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="bg-base-100 rounded-2xl p-8 w-full max-w-md shadow-2xl border-2 border-base-300">
            <h3 className="font-bold text-2xl mb-2 text-base-content">Motif de refus / annulation</h3>
            <p className="text-sm text-base-content/70 mb-4">Vous pouvez fournir une raison (optionnel)</p>
            <textarea 
              value={modalReason} 
              onChange={(e) => setModalReason(e.target.value)} 
              className="textarea textarea-bordered w-full mb-6 h-32 rounded-xl" 
              placeholder="Ex: Indisponibilité, urgence médicale..."
            />
            <div className="flex justify-end space-x-3">
              <button 
                onClick={() => { 
                  setModalOpen(false); 
                  setModalAppointmentId(null); 
                }} 
                className="btn btn-outline rounded-xl"
              >
                Annuler
              </button>
              <button 
                onClick={async () => {
                  try {
                    await appointmentsAPI.doctorCancelAppointment(modalAppointmentId, { reason: modalReason });
                    toast.success('Rendez-vous annulé');
                    setAppointments(prev => prev.filter(a => a.id !== modalAppointmentId));
                  } catch (err) {
                    console.error('Cancel failed:', err);
                    toast.error('Erreur lors de l\'annulation');
                  } finally {
                    setModalOpen(false);
                    setModalAppointmentId(null);
                  }
                }} 
                className="btn btn-error rounded-xl shadow-lg"
              >
                <X className="h-5 w-5" />
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAppointments;