import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import { 
  DollarSign, 
  Save, 
  ArrowLeft, 
  Calendar, 
  Shield, 
  Users,
  TrendingUp,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const DoctorEditFee = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [fee, setFee] = useState('');
  const [saving, setSaving] = useState(false);
  const [slotLength, setSlotLength] = useState(30);
  const [doctorProfile, setDoctorProfile] = useState(null);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const res = await api.get('/auth/profile/doctor/');
        setDoctorProfile(res.data);
        setFee(res.data?.consultation_fee ?? '0');
        setSlotLength(res.data?.slot_length_minutes ?? 30);
      } catch (err) {
        console.error('Failed to load doctor profile', err);
        toast.error("Impossible de charger le profil médecin");
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, []);

  const handleSave = async () => {
    if (!fee || parseFloat(fee) <= 0) {
      toast.error('Veuillez saisir un tarif valide');
      return;
    }

    setSaving(true);
    try {
      const payload = { consultation_fee: parseFloat(fee), slot_length_minutes: parseInt(slotLength, 10) };
      const res = await api.patch('/auth/profile/doctor/', payload);
      setFee(res.data?.consultation_fee ?? fee);
      setDoctorProfile(prev => ({ ...prev, consultation_fee: res.data?.consultation_fee, slot_length_minutes: res.data?.slot_length_minutes ?? slotLength }));
      toast.success('Tarif mis à jour avec succès');
    } catch (err) {
      console.error('Failed to save fee', err);
      const errorMsg = err.response?.data?.detail || err.response?.data?.consultation_fee || 'Impossible de sauvegarder le tarif';
      toast.error(typeof errorMsg === 'string' ? errorMsg : 'Erreur lors de la sauvegarde');
    } finally {
      setSaving(false);
    }
  };

  const formatXOF = (amount) => {
    if (!amount) return '0 FCFA';
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'XOF',
      minimumFractionDigits: 0
    }).format(amount);
  };

  if (!user) return null;
  
  if (user.user_type !== 'doctor') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-gradient-to-br from-error/10 to-error/5 rounded-2xl p-8 border-2 border-error/20 text-center">
          <AlertCircle className="h-16 w-16 text-error mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-base-content mb-2">Accès refusé</h2>
          <p className="text-base-content/70 mb-6">Cette page est réservée aux médecins.</p>
          <button 
            onClick={() => window.history.back()} 
            className="btn btn-outline"
          >
            <ArrowLeft className="h-4 w-4" />
            Retour
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <button 
          onClick={() => window.history.back()}
          className="btn btn-ghost btn-sm mb-4 text-base-content/70 hover:text-base-content"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour
        </button>
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">
              Gestion des tarifs
            </h1>
            <p className="text-lg text-base-content/70">
              Modifiez votre tarif de consultation
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Formulaire principal */}
        <div className="lg:col-span-2">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center">
                <DollarSign className="h-6 w-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-base-content">
                  Tarif de consultation
                </h2>
                <p className="text-base-content/70">
                  Définissez le montant de vos consultations
                </p>
              </div>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="text-center">
                  <LoadingSpinner size="lg" />
                  <p className="mt-4 text-base-content/60">Chargement du profil...</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Input tarif */}
                <div>
                  <label className="block text-lg font-semibold text-base-content mb-3">
                    Montant de la consultation (FCFA)
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                      <DollarSign className="h-5 w-5 text-base-content/60" />
                    </div>
                    <input 
                      type="number" 
                      step="100"
                      min="0"
                      value={fee} 
                      onChange={e => setFee(e.target.value)} 
                      className="input input-bordered w-full pl-12 text-lg py-4 rounded-xl"
                      placeholder="5000"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-sm text-base-content/60">
                    <Shield className="h-4 w-4" />
                    <span>Ce tarif sera visible par tous les patients</span>
                  </div>
                </div>

                {/* Durée d'un créneau */}
                <div>
                  <label className="block text-lg font-semibold text-base-content mb-3">
                    Durée d'un créneau (minutes)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="5"
                      min="5"
                      max="120"
                      value={slotLength}
                      onChange={e => setSlotLength(e.target.value)}
                      className="input input-bordered w-full text-lg py-3 rounded-xl"
                    />
                  </div>
                  <div className="flex items-center gap-2 mt-2 text-sm text-base-content/60">
                    <Calendar className="h-4 w-4" />
                    <span>Définissez la granularité des rendez-vous (ex: 15, 30, 60)</span>
                  </div>
                </div>

                {/* Aperçu */}
                <div className="bg-base-200 rounded-2xl p-4">
                  <h3 className="font-semibold text-base-content mb-2 flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    Aperçu du tarif
                  </h3>
                  <div className="text-2xl font-bold text-primary">
                    {formatXOF(parseFloat(fee) || 0)}
                  </div>
                  <p className="text-sm text-base-content/60 mt-1">
                    Tel qu'il apparaîtra aux patients
                  </p>
                </div>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3 pt-4">
                  <button 
                    onClick={handleSave} 
                    disabled={saving || !fee || parseFloat(fee) <= 0 || !slotLength || parseInt(slotLength, 10) < 5}
                    className={`
                      btn btn-primary btn-lg rounded-xl shadow-lg hover:shadow-xl transition-all duration-200
                      flex-1 min-w-48
                      ${(saving || !fee || parseFloat(fee) <= 0 || !slotLength || parseInt(slotLength, 10) < 5) ? 'btn-disabled' : ''}
                    `}
                  >
                    {saving ? (
                      <>
                        <div className="loading loading-spinner loading-sm"></div>
                        Enregistrement...
                      </>
                    ) : (
                      <>
                        <Save className="h-5 w-5" />
                        Enregistrer le tarif
                      </>
                    )}
                  </button>
                  <button 
                    onClick={() => window.history.back()} 
                    className="btn btn-outline btn-lg rounded-xl flex-1 sm:flex-none"
                  >
                    Annuler
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar - Informations et conseils */}
        <div className="lg:col-span-1">
          <div className="space-y-6">
            {/* Informations du médecin */}
            <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300">
              <h3 className="text-lg font-bold text-base-content mb-4 flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Votre profil
              </h3>
              {doctorProfile && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl">
                    <span className="text-sm text-base-content/70">Spécialité</span>
                    <span className="font-semibold text-base-content">{doctorProfile.specialty}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl">
                    <span className="text-sm text-base-content/70">Expérience</span>
                    <span className="font-semibold text-base-content">{doctorProfile.experience_years || 0} ans</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl">
                    <span className="text-sm text-base-content/70">Tarif actuel</span>
                    <span className="font-semibold text-primary">{formatXOF(doctorProfile.consultation_fee)}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-base-200 rounded-xl">
                    <span className="text-sm text-base-content/70">Durée d'un créneau</span>
                    <span className="font-semibold text-base-content">{doctorProfile.slot_length_minutes ?? slotLength} min</span>
                  </div>
                </div>
              )}
            </div>

            {/* Conseils */}
            <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-2xl p-6 border-2 border-info/20">
              <h3 className="text-lg font-bold text-base-content mb-4 flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-info" />
                Conseils tarifaires
              </h3>
              <ul className="space-y-3 text-sm text-base-content/70">
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-info rounded-full mt-2 flex-shrink-0"></div>
                  <span>Consultez les tarifs moyens de votre spécialité</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-info rounded-full mt-2 flex-shrink-0"></div>
                  <span>Prenez en compte votre expérience et expertise</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-info rounded-full mt-2 flex-shrink-0"></div>
                  <span>Le tarif peut être ajusté à tout moment</span>
                </li>
                <li className="flex items-start gap-2">
                  <div className="w-2 h-2 bg-info rounded-full mt-2 flex-shrink-0"></div>
                  <span>Les patients voient le tarif avant la réservation</span>
                </li>
              </ul>
            </div>

            {/* Impact sur les rendez-vous */}
            <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-2xl p-6 border-2 border-success/20">
              <h3 className="text-lg font-bold text-base-content mb-3 flex items-center gap-2">
                <Calendar className="h-5 w-5 text-success" />
                Impact
              </h3>
              <p className="text-sm text-base-content/70">
                Le nouveau tarif s'appliquera immédiatement à tous les nouveaux rendez-vous. Les rendez-vous déjà confirmés conservent leur tarif initial.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorEditFee;