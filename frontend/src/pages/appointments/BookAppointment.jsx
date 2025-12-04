import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { doctorAPI, appointmentsAPI } from '../../services/api';
import api from '../../services/api';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import { DateTime } from 'luxon';
import toast from 'react-hot-toast';
import { Calendar, Clock, User, AlertCircle, CheckCircle, ArrowLeft, Stethoscope } from 'lucide-react';

const BookAppointment = () => {
  const params = useParams();
  const rawId = params.id || '';
  const id = rawId.split('-')[0];
  const navigate = useNavigate();
  const location = useLocation();
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [reason, setReason] = useState('');
  const [duration, setDuration] = useState(30);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [doctorInfo, setDoctorInfo] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editingAppointmentId, setEditingAppointmentId] = useState(null);

  useEffect(() => {
    // Try to prefill date/time from query params
    const qs = new URLSearchParams(location.search);
    const qDate = qs.get('date');
    const qTime = qs.get('time');
    const qAppointment = qs.get('appointment');
    const qReason = qs.get('reason');
    const qDuration = qs.get('duration');
    if (qDate) setDate(qDate);
    if (qTime) setSelectedSlot(qTime);
    if (qReason) setReason(qReason);
    if (qDuration) setDuration(Number(qDuration));

    // Fetch doctor info
    const fetchDoctorInfo = async () => {
      try {
        // doctorAPI exposes getDoctor(id)
        const res = await doctorAPI.getDoctor(id);
        setDoctorInfo(res.data);
        // If the doctor has weekly availabilities and no date selected,
        // pick the next calendar date matching one of the configured days.
        if (!date) {
          const avail = res.data?.availabilities || [];
          if (Array.isArray(avail) && avail.length > 0) {
            const daySet = new Set(avail.map(a => a.day_of_week));
            // Search the next 14 days for a matching day
            for (let i = 0; i < 14; i++) {
              const candidate = DateTime.local().plus({ days: i });
              // DRF model day_of_week: 0=Monday ... 6=Sunday
              const modelDay = candidate.weekday - 1; // DateTime.weekday: 1=Mon .. 7=Sun
              if (daySet.has(modelDay)) {
                setDate(candidate.toISODate());
                break;
              }
            }
          }
        }
      } catch (err) {
        console.error('Failed to load doctor info:', err);
      }
    };
    fetchDoctorInfo();

    // If an appointment id is present in query params, fetch it and prefill for editing
    const fetchEditingAppointment = async () => {
      if (!qAppointment) return;
      try {
        setLoading(true);
        const res = await api.get(`/appointments/${qAppointment}/`);
        const appt = res.data;
        // Ensure the appointment belongs to this doctor (best-effort check)
        const apptDoctorId = appt.doctor?.id || appt.doctor_id || appt.doctor;
        if (String(apptDoctorId) !== String(id)) {
          console.warn('Appointment doctor mismatch: cannot edit appointment for a different doctor.');
        }
        setIsEditing(true);
        setEditingAppointmentId(appt.id);
        // appointment_date is an ISO datetime string
        setSelectedSlot(appt.appointment_date);
        setDate(appt.appointment_date ? appt.appointment_date.split('T')[0] : date);
        setReason(appt.reason || '');
        setDuration(appt.duration || 30);
      } catch (err) {
        console.error('Failed to load appointment for editing:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEditingAppointment();

    const fetchSlots = async () => {
      if (!date) return setSlots([]);
      setLoading(true);
      try {
        const res = await doctorAPI.getAvailability(id, date);
        setSlots(res.data?.available_slots || []);
      } catch (err) {
        console.error('Failed to load slots:', err);
        setSlots([]);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, [date, id, location.search]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!selectedSlot) {
      setError('Veuillez sélectionner un créneau.');
      return;
    }
    if (!reason || reason.trim().length < 3) {
      setError('Veuillez indiquer un motif (3 caractères minimum).');
      return;
    }

    const selectedDate = DateTime.fromISO(selectedSlot);
    if (selectedDate < DateTime.now()) {
      setError('Le créneau sélectionné est dans le passé. Choisissez un autre créneau.');
      return;
    }

    setSubmitting(true);
    try {
      const availability = await doctorAPI.getAvailability(id, date);
      const available = (availability.data?.available_slots || []).includes(selectedSlot);
      if (!available) {
        toast.error('Désolé, le créneau n\'est plus disponible. Sélectionnez un autre créneau.');
        setSlots(availability.data?.available_slots || []);
        setSelectedSlot(null);
        setSubmitting(false);
        return;
      }

      if (isEditing && editingAppointmentId) {
        // Update existing appointment (PATCH)
        await api.patch(`/appointments/${editingAppointmentId}/`, {
          doctor: id,
          appointment_date: selectedSlot,
          duration,
          reason,
        });
        toast.success('Rendez-vous mis à jour avec succès.');
      } else {
        await appointmentsAPI.create({ doctor: id, appointment_date: selectedSlot, duration, reason });
        toast.success('Rendez-vous réservé avec succès.');
      }
      navigate('/appointments');
    } catch (err) {
      console.error('Booking failed:', err);
      const msg = err.response?.data?.error || err.response?.data || err.message || 'Erreur lors de la réservation.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
      toast.error(typeof msg === 'string' ? msg : 'Erreur lors de la réservation');
    } finally {
      setSubmitting(false);
    }
  };

  const formatSlotTime = (isoString) => {
    return DateTime.fromISO(isoString).setLocale('fr').toLocaleString(DateTime.TIME_24_SIMPLE);
  };

  const formatSelectedDate = () => {
    if (!selectedSlot) return '';
    return DateTime.fromISO(selectedSlot).setLocale('fr').toLocaleString({
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button 
          onClick={() => navigate(-1)}
          className="btn btn-ghost btn-sm mb-4 text-base-content/70 hover:text-base-content"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </button>
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">
              Prendre rendez-vous
            </h1>
            <p className="text-lg text-base-content/70">
              Sélectionnez une date et un créneau pour votre consultation
            </p>
          </div>
        </div>

        {/* Doctor Info Card */}
        {doctorInfo && (
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-6 border-2 border-primary/20 mb-8">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg">
                <Stethoscope className="h-8 w-8" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-bold text-base-content">
                  Dr. {doctorInfo.user?.first_name} {doctorInfo.user?.last_name}
                </h2>
                <p className="text-base-content/70">{doctorInfo.specialty}</p>
                <div className="flex items-center gap-4 mt-2 text-sm text-base-content/60">
                  <div className="flex items-center gap-1">
                    <User className="h-4 w-4" />
                    {doctorInfo.years_of_experience || 'Plusieurs'} ans d'expérience
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulaire principal */}
        <div className="lg:col-span-2">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Date Selection */}
              <div>
                <label className="block text-lg font-semibold text-base-content mb-3 flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-primary" />
                  Sélectionnez une date
                </label>
                <input 
                  type="date" 
                  value={date} 
                  onChange={e => setDate(e.target.value)} 
                  className="input input-bordered w-full rounded-xl text-lg py-4"
                  min={DateTime.now().toISODate()}
                />
              </div>

              {/* Time Slots */}
              <div>
                <label className="block text-lg font-semibold text-base-content mb-3 flex items-center gap-2">
                  <Clock className="h-5 w-5 text-primary" />
                  Créneaux disponibles
                </label>
                
                {loading ? (
                  <div className="flex items-center justify-center py-8 bg-base-200 rounded-2xl">
                    <div className="loading loading-spinner loading-lg text-primary"></div>
                  </div>
                ) : slots.length === 0 ? (
                  <div className="text-center py-8 bg-base-200 rounded-2xl">
                    <Clock className="h-12 w-12 text-base-content/40 mx-auto mb-3" />
                    <p className="text-base-content/60">
                      {date ? 'Aucun créneau disponible pour cette date' : 'Sélectionnez une date pour voir les créneaux disponibles'}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                    {slots.map(slot => {
                      const timeLabel = formatSlotTime(slot);
                      const isSelected = selectedSlot === slot;
                      
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => setSelectedSlot(slot)}
                          className={`
                            btn h-16 rounded-xl border-2 text-base font-medium transition-all duration-200
                            ${isSelected 
                              ? 'btn-primary text-white shadow-lg scale-105' 
                              : 'btn-outline hover:btn-primary hover:text-white hover:border-primary hover:shadow-md'
                            }
                          `}
                        >
                          {timeLabel}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Appointment Details */}
              <div className="bg-base-200 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-base-content mb-4 flex items-center gap-2">
                  <User className="h-5 w-5 text-primary" />
                  Détails du rendez-vous
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2 text-base-content/80">
                      Motif de la consultation
                    </label>
                    <input 
                      type="text" 
                      value={reason} 
                      onChange={e => setReason(e.target.value)} 
                      className="input input-bordered w-full rounded-xl"
                      placeholder="Ex: Consultation de suivi, douleurs, examen..."
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2 text-base-content/80">
                      Durée estimée
                    </label>
                    <select 
                      value={duration} 
                      onChange={e => setDuration(Number(e.target.value))} 
                      className="select select-bordered w-full rounded-xl"
                    >
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={45}>45 minutes</option>
                      <option value={60}>60 minutes</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <div className="bg-error/10 border-2 border-error/30 rounded-2xl p-4">
                  <div className="flex items-center gap-3 text-error">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <span className="font-medium">{error}</span>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <div className="flex justify-end pt-4">
                <button 
                  type="submit" 
                  disabled={submitting || !selectedSlot}
                  className={`
                    btn btn-primary btn-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200
                    min-w-48 text-lg font-semibold
                    ${(submitting || !selectedSlot) ? 'btn-disabled' : ''}
                  `}
                >
                  {submitting ? (
                    <>
                      <div className="loading loading-spinner loading-sm"></div>
                      Réservation en cours...
                    </>
                  ) : (
                    <>
                      <CheckCircle className="h-5 w-5" />
                      Confirmer le rendez-vous
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Sidebar - Récapitulatif */}
        <div className="lg:col-span-1">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300 sticky top-6">
            <h3 className="text-xl font-bold text-base-content mb-6 flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-success" />
              Récapitulatif
            </h3>

            <div className="space-y-4">
              {/* Date sélectionnée */}
              <div className="bg-base-200 rounded-xl p-4">
                <div className="text-sm text-base-content/70 mb-1">Date et heure</div>
                <div className="font-semibold text-base-content">
                  {selectedSlot ? (
                    formatSelectedDate()
                  ) : (
                    <span className="text-base-content/50">Non sélectionné</span>
                  )}
                </div>
              </div>

              {/* Durée */}
              <div className="bg-base-200 rounded-xl p-4">
                <div className="text-sm text-base-content/70 mb-1">Durée</div>
                <div className="font-semibold text-base-content">{duration} minutes</div>
              </div>

              {/* Médecin */}
              {doctorInfo && (
                <div className="bg-base-200 rounded-xl p-4">
                  <div className="text-sm text-base-content/70 mb-1">Médecin</div>
                  <div className="font-semibold text-base-content">
                    Dr. {doctorInfo.user?.first_name} {doctorInfo.user?.last_name}
                  </div>
                  <div className="text-sm text-base-content/60 mt-1">{doctorInfo.specialty}</div>
                </div>
              )}

              {/* Informations importantes */}
              <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-2xl p-4 border-2 border-info/20">
                <h4 className="font-semibold text-base-content mb-2 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 text-info" />
                  Important
                </h4>
                <ul className="text-xs text-base-content/70 space-y-1">
                  <li>• Présentez-vous 10 minutes avant l'heure</li>
                  <li>• Annulation possible jusqu'à 24h avant</li>
                  <li>• Pensez à votre carte vitale</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;