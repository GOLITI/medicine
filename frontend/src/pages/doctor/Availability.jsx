import React, { useEffect, useState } from 'react';
import { DateTime } from 'luxon';
import { DayPicker } from 'react-day-picker';
import 'react-day-picker/dist/style.css';
import api, { doctorAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { toast } from 'react-hot-toast';
import { Link } from 'react-router-dom';
import { Calendar, Clock, Plus, Trash2, Users, Settings, AlertCircle, CheckCircle, Timer, Coffee } from 'lucide-react';

const Availability = () => {
  const { user } = useAuth();
  const [doctor, setDoctor] = useState(null);
  const [date, setDate] = useState(DateTime.now().toISODate());
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const [myAvailabilities, setMyAvailabilities] = useState([]);
  const [loadingMy, setLoadingMy] = useState(false);
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [slotDuration, setSlotDuration] = useState(30);
  const [breakDuration, setBreakDuration] = useState(0);
  const [isActive, setIsActive] = useState(true);

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await api.get('/auth/profile/doctor/');
        setDoctor(res.data);
        // DEBUG: log doctor response to help troubleshoot visibility
        console.debug('[Availability] fetchDoctor response:', res.data);
      } catch (err) {
        // If the backend returns 404 it means no DoctorProfile exists for
        // the current user. That's expected for non-doctor accounts and
        // during initial setup — handle quietly and keep doctor as null.
        if (err?.response?.status === 404) {
          console.debug('[Availability] pas de profil médecin pour cet utilisateur (404)');
        } else {
          console.error('Impossible de charger le profil médecin', err);
        }
      }
    };
    fetchDoctor();
  }, []);

  useEffect(() => {
    // Fetch available slots only when we have a doctor object
    const fetchSlots = async () => {
      if (!doctor) {
        // Clear slots until we know the doctor's id
        setSlots([]);
        return;
      }
      setLoading(true);
      try {
        const res = await doctorAPI.getAvailability(doctor.id, date);
        const available = res.data?.available_slots || [];
        // DEBUG: log availability response
        console.debug('[Availability] getAvailability for', doctor?.id, date, res.data);
        setSlots(available);
      } catch (err) {
        console.error('[Availability] Erreur récupération créneaux', err);
        setSlots([]);
      } finally {
        setLoading(false);
      }
    };
    fetchSlots();

    // Consider the user a doctor if their account type is 'doctor'.
    // This lets a logged-in doctor manage their availabilities even if
    // the explicit `doctor` profile object hasn't been fetched yet.
    const isDoctor = user && user.user_type === 'doctor';
    if (isDoctor) {
      const fetchMy = async () => {
        setLoadingMy(true);
        try {
          const res = await doctorAPI.getMyAvailabilities();
          const data = res.data;
          // DRF may return a paginated response { results: [...] } or a raw list []
          const items = Array.isArray(data) ? data : (data?.results || []);
          setMyAvailabilities(items);
        } catch (err) {
          console.error('[Availability] Erreur récupération disponibilités du médecin', err, err?.response?.data);
          setMyAvailabilities([]);
        } finally {
          setLoadingMy(false);
        }
      };
      fetchMy();
    }
  }, [doctor, date, user]);

  const formatSlot = (iso) => {
    try {
      return DateTime.fromISO(iso).setLocale('fr').toLocaleString(DateTime.TIME_SIMPLE);
    } catch (e) {
      return iso;
    }
  };

  // Helper to extract readable error message(s) from axios error responses
  const extractApiErrorMessage = (err) => {
    const data = err?.response?.data;
    if (!data) return err.message || 'Erreur inconnue';

    // If DRF returns a dict of field errors, join them
    if (typeof data === 'object') {
      try {
        // Flatten messages: { field: ["msg"] } or { "non_field_errors": [..] }
        const parts = [];
        Object.keys(data).forEach(k => {
          const v = data[k];
          if (Array.isArray(v)) parts.push(`${k}: ${v.join('; ')}`);
          else if (typeof v === 'string') parts.push(`${k}: ${v}`);
          else parts.push(`${k}: ${JSON.stringify(v)}`);
        });
        return parts.join(' | ');
      } catch (e) {
        return JSON.stringify(data);
      }
    }

    return String(data);
  };

  const getDayName = (dayNumber) => {
    return ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'][dayNumber];
  };

  const isDoctorOwner = user && doctor && doctor.user?.id === user.id;
  const isDoctor = user && user.user_type === 'doctor';
  const showDebug = new URLSearchParams(window.location.search).get('debug') === '1';

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">
              Gestion des disponibilités
            </h1>
            <p className="text-lg text-base-content/70">
              Gérez vos créneaux et plages horaires
            </p>
          </div>
          <div className="flex items-center gap-2 mt-4 sm:mt-0">
            <div className="text-sm text-base-content/60">
              {DateTime.local().setLocale('fr').toLocaleString(DateTime.DATE_FULL)}
            </div>
          </div>
        </div>
      </div>

      {/* Debug panel (visible si ?debug=1) */}
      {showDebug && (
        <div className="mb-6 p-4 rounded-xl bg-yellow-50 border border-yellow-200 text-sm text-yellow-900">
          <div className="font-semibold mb-2">Debug Availability</div>
          <div><strong>user:</strong> {user ? JSON.stringify({ id: user.id, username: user.username, user_type: user.user_type }) : 'null'}</div>
          <div><strong>doctor:</strong> {doctor ? JSON.stringify({ id: doctor.id, user: doctor.user, slot_length_minutes: doctor.slot_length_minutes }) : 'null'}</div>
          <div><strong>isDoctorOwner:</strong> {String(isDoctorOwner)}</div>
          <div><strong>slots.length:</strong> {slots?.length ?? 0}</div>
          <div className="mt-2 text-xs text-base-content/60">(Utilise <code>?debug=1</code> dans l'URL pour activer)</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendrier et créneaux */}
        <div className="lg:col-span-2">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300 mb-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-base-content flex items-center gap-2">
                <Calendar className="h-6 w-6 text-primary" />
                Créneaux disponibles
              </h2>
              <button
                onClick={() => setDate(DateTime.now().toISODate())}
                className="btn btn-outline btn-sm"
              >
                Aujourd'hui
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-6">
              {/* Calendrier */}
              <div className="bg-base-200 rounded-2xl p-4">
                <DayPicker
                  mode="single"
                  selected={DateTime.fromISO(date).toJSDate()}
                  onSelect={(d) => d && setDate(DateTime.fromJSDate(d).toISODate())}
                  className="rounded-2xl"
                  styles={{
                    root: { margin: 0 },
                    month: { margin: 0 },
                    table: { margin: '0 auto' }
                  }}
                />
              </div>

              {/* Créneaux */}
              <div className="flex-1">
                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-base-content mb-2">
                    {DateTime.fromISO(date).setLocale('fr').toLocaleString(DateTime.DATE_FULL)}
                  </h3>
                  <p className="text-sm text-base-content/60">
                    Sélectionnez un créneau pour prendre rendez-vous
                  </p>
                </div>

                {loading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="loading loading-spinner loading-lg text-primary"></div>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {slots.length === 0 ? (
                      <div className="col-span-full text-center py-8 bg-base-200 rounded-2xl">
                        <Clock className="h-12 w-12 text-base-content/40 mx-auto mb-3" />
                        <p className="text-base-content/60">Aucun créneau disponible pour cette date</p>
                      </div>
                    ) : (
                      slots.map((s, idx) => (
                        <Link
                          key={idx}
                          to={`/doctors/${doctor?.id}/book?date=${date}&time=${encodeURIComponent(s)}`}
                          className="btn btn-outline hover:btn-primary hover:text-white transition-all duration-200 h-14 flex items-center justify-center text-sm font-medium rounded-xl border-2 hover:border-primary hover:shadow-lg"
                          title={`Prendre rendez-vous à ${formatSlot(s)}`}
                        >
                          {formatSlot(s)}
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Gestion des disponibilités (pour médecin) */}
  {isDoctor && (
          <div className="lg:col-span-1">
            <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-base-content flex items-center gap-2">
                  <Settings className="h-5 w-5 text-primary" />
                  Mes horaires
                </h2>
                <span className="badge badge-primary badge-lg">{myAvailabilities.length}</span>
              </div>

              {loadingMy ? (
                <div className="flex items-center justify-center py-8">
                  <div className="loading loading-spinner loading-md text-primary"></div>
                </div>
              ) : myAvailabilities.length === 0 ? (
                <div className="text-center py-6 bg-base-200 rounded-2xl mb-4">
                  <AlertCircle className="h-8 w-8 text-base-content/40 mx-auto mb-2" />
                  <p className="text-sm text-base-content/60">Aucune disponibilité configurée</p>
                </div>
              ) : (
                <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
                  {myAvailabilities.map(av => (
                    <div key={av.id} className={`rounded-xl p-4 border-2 transition-all ${
                      av.is_active 
                        ? 'bg-base-200 border-base-300 hover:border-primary/50' 
                        : 'bg-base-300/50 border-warning/30 opacity-75'
                    }`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <div className="font-semibold text-base-content">
                            {getDayName(av.day_of_week)}
                          </div>
                          {!av.is_active && (
                            <span className="badge badge-warning badge-xs">Inactif</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          {/* Toggle actif/inactif */}
                          <button
                            onClick={async () => {
                              try {
                                const newStatus = !av.is_active;
                                await doctorAPI.patchAvailability(av.id, { is_active: newStatus });
                                setMyAvailabilities(prev => 
                                  prev.map(x => x.id === av.id ? { ...x, is_active: newStatus } : x)
                                );
                                // Rafraîchir les créneaux
                                if (doctor && doctor.id) {
                                  const res = await doctorAPI.getAvailability(doctor.id, date);
                                  setSlots(res.data?.available_slots || []);
                                }
                                toast.success(newStatus ? 'Plage activée' : 'Plage désactivée');
                              } catch (err) {
                                console.error('[Availability] Erreur toggle disponibilité', err);
                                const pretty = extractApiErrorMessage(err);
                                toast.error(pretty);
                              }
                            }}
                            className={`btn btn-xs ${
                              av.is_active 
                                ? 'btn-success btn-outline' 
                                : 'btn-warning btn-outline'
                            }`}
                            title={av.is_active ? 'Désactiver cette plage' : 'Activer cette plage'}
                          >
                            {av.is_active ? (
                              <>
                                <CheckCircle className="h-3 w-3" />
                                Actif
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-3 w-3" />
                                Inactif
                              </>
                            )}
                          </button>
                          
                          {/* Bouton supprimer */}
                          <button 
                            onClick={async () => {
                              if (!window.confirm('Supprimer cette disponibilité ?')) return;
                              try {
                                await doctorAPI.deleteAvailability(av.id);
                                setMyAvailabilities(prev => prev.filter(x => x.id !== av.id));
                                const res = await doctorAPI.getAvailability(doctor.id, date);
                                  setSlots(res.data?.available_slots || []);
                                  toast.success('Disponibilité supprimée');
                              } catch (err) {
                                  console.error('[Availability] Erreur suppression disponibilité', err, err?.response?.data);
                                  const pretty = extractApiErrorMessage(err);
                                  toast.error(pretty);
                              }
                            }}
                            className="btn btn-ghost btn-xs text-error hover:bg-error/10"
                            title="Supprimer cette plage"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-base-content/70 mb-1">
                        <Clock className="h-4 w-4" />
                        <span>{av.start_time} - {av.end_time}</span>
                      </div>
                      <div className="flex items-center gap-3 text-xs text-base-content/60">
                        <div className="flex items-center gap-1">
                          <Timer className="h-3 w-3" />
                          <span>{av.slot_duration || 30} min</span>
                        </div>
                        {av.break_duration > 0 && (
                          <div className="flex items-center gap-1">
                            <Coffee className="h-3 w-3" />
                            <span>{av.break_duration} min</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Formulaire d'ajout */}
              <div className="bg-gradient-to-br from-primary/5 to-primary/10 rounded-2xl p-4 border-2 border-primary/20">
                <h3 className="font-semibold text-base-content mb-3 flex items-center gap-2">
                  <Plus className="h-4 w-4 text-primary" />
                  Ajouter une plage horaire
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="label">
                      <span className="label-text font-medium">Jour de la semaine</span>
                    </label>
                    <select 
                      value={dayOfWeek} 
                      onChange={e => setDayOfWeek(parseInt(e.target.value))} 
                      className="select select-bordered w-full rounded-xl"
                    >
                      <option value={0}>Lundi</option>
                      <option value={1}>Mardi</option>
                      <option value={2}>Mercredi</option>
                      <option value={3}>Jeudi</option>
                      <option value={4}>Vendredi</option>
                      <option value={5}>Samedi</option>
                      <option value={6}>Dimanche</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label">
                        <span className="label-text font-medium">Début</span>
                      </label>
                      <input 
                        type="time" 
                        value={startTime} 
                        onChange={e => setStartTime(e.target.value)} 
                        className="input input-bordered w-full rounded-xl"
                      />
                    </div>
                    <div>
                      <label className="label">
                        <span className="label-text font-medium">Fin</span>
                      </label>
                      <input 
                        type="time" 
                        value={endTime} 
                        onChange={e => setEndTime(e.target.value)} 
                        className="input input-bordered w-full rounded-xl"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="label">
                        <span className="label-text font-medium flex items-center gap-1">
                          <Timer className="h-3 w-3" />
                          Durée consultation (min)
                        </span>
                      </label>
                      <input 
                        type="number" 
                        min="5"
                        max="180"
                        step="5"
                        value={slotDuration} 
                        onChange={e => setSlotDuration(parseInt(e.target.value))} 
                        className="input input-bordered w-full rounded-xl"
                        placeholder="Ex: 30"
                      />
                      <label className="label">
                        <span className="label-text-alt text-base-content/60">Entre 5 et 180 minutes</span>
                      </label>
                    </div>
                    <div>
                      <label className="label">
                        <span className="label-text font-medium flex items-center gap-1">
                          <Coffee className="h-3 w-3" />
                          Pause entre RDV (min)
                        </span>
                      </label>
                      <input 
                        type="number" 
                        min="0"
                        max="60"
                        step="5"
                        value={breakDuration} 
                        onChange={e => setBreakDuration(parseInt(e.target.value))} 
                        className="input input-bordered w-full rounded-xl"
                        placeholder="Ex: 5"
                      />
                      <label className="label">
                        <span className="label-text-alt text-base-content/60">0 à 60 minutes</span>
                      </label>
                    </div>
                  </div>

                  <div className="form-control">
                    <label className="label cursor-pointer justify-start gap-3">
                      <input 
                        type="checkbox" 
                        checked={isActive}
                        onChange={e => setIsActive(e.target.checked)}
                        className="checkbox checkbox-primary" 
                      />
                      <span className="label-text font-medium">Activer cette plage horaire</span>
                    </label>
                  </div>

                  <button 
                    className="btn btn-primary w-full rounded-xl shadow-lg hover:shadow-xl transition-shadow mt-2"
                    onClick={async () => {
                      try {
                        // Ensure time fields include seconds for DRF TimeField (HH:MM[:SS])
                        const normalizeTime = (t) => t && t.length === 5 ? `${t}:00` : t;
                        const payload = { 
                          day_of_week: dayOfWeek, 
                          start_time: normalizeTime(startTime), 
                          end_time: normalizeTime(endTime),
                          slot_duration: slotDuration,
                          break_duration: breakDuration,
                          is_active: isActive
                        };
                        const res = await doctorAPI.createAvailability(payload);
                        setMyAvailabilities(prev => [res.data, ...prev]);
                        // If we have a doctor.id try to refresh slots, otherwise skip
                        if (doctor && doctor.id) {
                          const resp = await doctorAPI.getAvailability(doctor.id, date);
                          setSlots(resp.data?.available_slots || []);
                        }
                        toast.success('Disponibilité ajoutée avec succès');
                      } catch (err) {
                        // Log response body when available to help debugging
                        console.error('Erreur création disponibilité', err, err?.response?.data);
                        const pretty = extractApiErrorMessage(err);
                        toast.error(pretty);
                      }
                    }}
                  >
                    <Plus className="h-4 w-4" />
                    Ajouter la plage horaire
                  </button>
                </div>
              </div>
            </div>

            {/* Statistiques rapides */}
            <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-2xl p-6 border-2 border-info/20 mt-6">
              <h3 className="text-lg font-bold text-base-content mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-info" />
                Vue d'ensemble
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-base-100 rounded-xl">
                  <span className="text-sm text-base-content/70">Jours configurés</span>
                  <span className="font-bold text-info">
                    {new Set(myAvailabilities.map(av => av.day_of_week)).size}/7
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-base-100 rounded-xl">
                  <span className="text-sm text-base-content/70">Créneaux aujourd'hui</span>
                  <span className="font-bold text-info">{slots.length}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-base-100 rounded-xl">
                  <span className="text-sm text-base-content/70">Plages horaires</span>
                  <span className="font-bold text-info">{myAvailabilities.length}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Message pour les non-médecins */}
  {!isDoctor && (
          <div className="lg:col-span-1">
            <div className="bg-gradient-to-br from-warning/10 to-warning/5 rounded-2xl p-6 border-2 border-warning/20">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-6 w-6 text-warning mt-1" />
                <div>
                  <h3 className="font-bold text-base-content mb-2">
                    Gestion des disponibilités
                  </h3>
                  <p className="text-sm text-base-content/70">
                    Cette section est réservée aux médecins pour gérer leurs plages horaires.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Notifications */}
  {isDoctor && myAvailabilities.length === 0 && (
        <div className="mt-6">
          <div className="bg-gradient-to-r from-warning/10 to-warning/5 border-2 border-warning/30 rounded-2xl p-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-warning/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <AlertCircle className="h-6 w-6 text-warning" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-base-content mb-1">
                  Configuration requise
                </h3>
                <p className="text-sm text-base-content/70 mb-3">
                  Aucune plage horaire configurée. Ajoutez vos disponibilités pour permettre aux patients de prendre rendez-vous.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Availability;