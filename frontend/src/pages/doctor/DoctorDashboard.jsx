import React, { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import api from '../../services/api';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import toast from 'react-hot-toast';
import { Calendar, Clock, CheckCircle, Users, TrendingUp, Activity, AlertCircle, User } from 'lucide-react';

const DoctorDashboard = () => {
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);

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

  const todayISO = DateTime.local().toISODate();
  const todays = Array.isArray(appointments) ? appointments.filter(a => {
    const apptDate = DateTime.fromISO(a.appointment_date).toISODate();
    return apptDate === todayISO;
  }) : [];
  
  const upcoming = appointments.filter(a => {
    const apptDate = DateTime.fromISO(a.appointment_date);
    return apptDate > DateTime.local() && ['scheduled', 'confirmed'].includes(a.status);
  });
  
  const confirmed = appointments.filter(a => a.status === 'confirmed');
  const pending = appointments.filter(a => a.status === 'scheduled');

  const getStatusInfo = (status) => {
    const statusConfig = {
      scheduled: { 
        color: 'bg-warning/10 text-warning border-warning/30',
        label: 'En attente',
        icon: Clock
      },
      confirmed: { 
        color: 'bg-success/10 text-success border-success/30',
        label: 'Confirmé',
        icon: CheckCircle
      },
      completed: { 
        color: 'bg-base-200 text-base-content border-base-300',
        label: 'Terminé',
        icon: CheckCircle
      },
      cancelled: { 
        color: 'bg-error/10 text-error border-error/30',
        label: 'Annulé',
        icon: AlertCircle
      }
    };
    return statusConfig[status] || statusConfig.scheduled;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">
              Tableau de bord
            </h1>
            <p className="text-lg text-base-content/70">
              Vue d'ensemble de votre activité
            </p>
          </div>
          <div className="flex items-center gap-2 mt-4 sm:mt-0">
            <div className="text-sm text-base-content/60">
              {DateTime.local().setLocale('fr').toLocaleString(DateTime.DATE_FULL)}
            </div>
            <div>
              <a href="/doctor/availability" className="btn btn-outline btn-sm ml-3">Gérer mes disponibilités</a>
            </div>
          </div>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-5 border-2 border-primary/20 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Aujourd'hui</p>
                <p className="text-3xl font-bold text-primary">{todays.length}</p>
                <p className="text-xs text-base-content/60 mt-1">rendez-vous</p>
              </div>
              <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center">
                <Calendar className="h-7 w-7 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-2xl p-5 border-2 border-secondary/20 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">À venir</p>
                <p className="text-3xl font-bold text-secondary">{upcoming.length}</p>
                <p className="text-xs text-base-content/60 mt-1">rendez-vous</p>
              </div>
              <div className="w-14 h-14 bg-secondary/20 rounded-2xl flex items-center justify-center">
                <Clock className="h-7 w-7 text-secondary" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-2xl p-5 border-2 border-success/20 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Confirmés</p>
                <p className="text-3xl font-bold text-success">{confirmed.length}</p>
                <p className="text-xs text-base-content/60 mt-1">rendez-vous</p>
              </div>
              <div className="w-14 h-14 bg-success/20 rounded-2xl flex items-center justify-center">
                <CheckCircle className="h-7 w-7 text-success" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-2xl p-5 border-2 border-warning/20 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">En attente</p>
                <p className="text-3xl font-bold text-warning">{pending.length}</p>
                <p className="text-xs text-base-content/60 mt-1">à confirmer</p>
              </div>
              <div className="w-14 h-14 bg-warning/20 rounded-2xl flex items-center justify-center">
                <AlertCircle className="h-7 w-7 text-warning" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Prochains rendez-vous */}
        <div className="lg:col-span-2">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-base-content flex items-center gap-2">
                <Calendar className="h-6 w-6 text-primary" />
                Prochains rendez-vous
              </h2>
              <span className="badge badge-primary badge-lg">{upcoming.slice(0, 10).length}</span>
            </div>
            
            {loading ? (
              <div className="py-8"><LoadingSpinner /></div>
            ) : upcoming.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-20 h-20 bg-base-200 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Calendar className="h-10 w-10 text-base-content/40" />
                </div>
                <p className="text-base-content/60">Aucun rendez-vous à venir</p>
              </div>
            ) : (
              <div className="space-y-3">
                {upcoming.slice(0, 10).map(a => {
                  const appointmentDate = DateTime.fromISO(a.appointment_date).setLocale('fr');
                  const statusInfo = getStatusInfo(a.status);
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <div key={a.id} className="p-4 bg-base-100 rounded-xl border-2 border-base-300 hover:border-primary/50 hover:shadow-lg transition-all duration-200">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4 flex-1">
                          <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md">
                            {(a.patient_name || a.patient?.username || 'P')[0].toUpperCase()}
                          </div>
                          <div className="flex-1">
                            <div className="font-semibold text-base-content mb-1">
                              {a.patient_name || a.patient?.username}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-base-content/70">
                              <div className="flex items-center gap-1">
                                <Calendar className="h-4 w-4" />
                                {appointmentDate.toLocaleString(DateTime.DATE_MED)}
                              </div>
                              <div className="flex items-center gap-1">
                                <Clock className="h-4 w-4" />
                                {appointmentDate.toLocaleString(DateTime.TIME_24_SIMPLE)}
                              </div>
                            </div>
                          </div>
                        </div>
                        <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold border-2 ${statusInfo.color}`}>
                          <StatusIcon className="h-3 w-3" />
                          <span>{statusInfo.label}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Rendez-vous d'aujourd'hui */}
        <div className="lg:col-span-1">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-base-content flex items-center gap-2">
                <Activity className="h-5 w-5 text-primary" />
                Aujourd'hui
              </h2>
              <span className="badge badge-primary badge-lg">{todays.length}</span>
            </div>
            
            {loading ? (
              <div className="py-8"><LoadingSpinner /></div>
            ) : todays.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mx-auto mb-3">
                  <Clock className="h-8 w-8 text-base-content/40" />
                </div>
                <p className="text-sm text-base-content/60">Aucun rendez-vous aujourd'hui</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todays.map(a => {
                  const appointmentDate = DateTime.fromISO(a.appointment_date).setLocale('fr');
                  const statusInfo = getStatusInfo(a.status);
                  const StatusIcon = statusInfo.icon;
                  
                  return (
                    <div key={a.id} className="p-3 bg-base-200 rounded-xl border border-base-300">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-lg flex items-center justify-center text-white font-bold text-sm">
                          {(a.patient_name || a.patient?.username || 'P')[0].toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <div className="font-semibold text-sm text-base-content">
                            {a.patient_name || a.patient?.username}
                          </div>
                          <div className="text-xs text-base-content/60 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {appointmentDate.toLocaleString(DateTime.TIME_24_SIMPLE)}
                          </div>
                        </div>
                      </div>
                      <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-semibold border ${statusInfo.color}`}>
                        <StatusIcon className="h-3 w-3" />
                        <span>{statusInfo.label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-2xl p-6 border-2 border-info/20">
            <h3 className="text-lg font-bold text-base-content mb-4 flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-info" />
              Statistiques rapides
            </h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-base-100 rounded-xl">
                <span className="text-sm text-base-content/70">Total patients</span>
                <span className="font-bold text-info">{new Set(appointments.map(a => a.patient_name || a.patient?.username)).size}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-base-100 rounded-xl">
                <span className="text-sm text-base-content/70">Cette semaine</span>
                <span className="font-bold text-info">
                  {appointments.filter(a => {
                    const apptDate = DateTime.fromISO(a.appointment_date);
                    const weekStart = DateTime.local().startOf('week');
                    const weekEnd = DateTime.local().endOf('week');
                    return apptDate >= weekStart && apptDate <= weekEnd;
                  }).length}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-base-100 rounded-xl">
                <span className="text-sm text-base-content/70">Ce mois</span>
                <span className="font-bold text-info">
                  {appointments.filter(a => {
                    const apptDate = DateTime.fromISO(a.appointment_date);
                    return apptDate.month === DateTime.local().month && apptDate.year === DateTime.local().year;
                  }).length}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Notifications section */}
      {pending.length > 0 && (
        <div className="mt-6">
          <div className="bg-gradient-to-r from-warning/10 to-warning/5 border-2 border-warning/30 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-warning/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertCircle className="h-6 w-6 text-warning" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-base-content mb-1">
                  Rendez-vous en attente de confirmation
                </h3>
                <p className="text-sm text-base-content/70 mb-3">
                  Vous avez {pending.length} rendez-vous en attente de confirmation
                </p>
                <button 
                  onClick={() => window.location.href = '/manage-appointments'}
                  className="btn btn-warning btn-sm shadow-lg"
                >
                  <CheckCircle className="h-4 w-4" />
                  Gérer les rendez-vous
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorDashboard;