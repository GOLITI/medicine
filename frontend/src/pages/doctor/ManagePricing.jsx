import React, { useState, useEffect } from 'react';
import { DollarSign, Plus, Edit, Trash2, Save, Clock, Tag, Check, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import toast from 'react-hot-toast';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const ManagePricing = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  // Données
  const [baseFee, setBaseFee] = useState(15000);
  const [consultationTypes, setConsultationTypes] = useState([]);
  const [medicalActs, setMedicalActs] = useState([]);
  const [paymentInfo, setPaymentInfo] = useState({
    accepts_insurance: false,
    insurance_partners: [],
    offers_payment_plans: false,
    accepts_mobile_money: true,
    payment_methods: ['cash']
  });
  
  // Modals
  const [showConsultationModal, setShowConsultationModal] = useState(false);
  const [showActModal, setShowActModal] = useState(false);
  const [editingConsultation, setEditingConsultation] = useState(null);
  const [editingAct, setEditingAct] = useState(null);
  
  // Formulaires
  const [consultationForm, setConsultationForm] = useState({
    type: 'standard',
    fee: '',
    duration: 30,
    description: ''
  });
  
  const [actForm, setActForm] = useState({
    name: '',
    category: 'diagnostic',
    price: '',
    description: ''
  });

  useEffect(() => {
    if (user?.user_type === 'doctor') {
      fetchPricingData();
    }
  }, [user]);

  const fetchPricingData = async () => {
    console.log('🔍 Début du chargement des données...');
    try {
      // Charger le profil médecin complet pour le tarif de base
      console.log('📡 Appel API: /auth/profile/');
      const profileRes = await api.get('/auth/profile/');
      console.log('✅ Profile data:', profileRes.data);
      
      // Récupérer le consultation_fee depuis le bon endroit
      let consultationFee = 15000;
      if (profileRes.data.doctorprofile) {
        consultationFee = profileRes.data.doctorprofile.consultation_fee || 15000;
        console.log('💰 Tarif depuis doctorprofile:', consultationFee);
      } else if (profileRes.data.consultation_fee) {
        consultationFee = profileRes.data.consultation_fee;
        console.log('💰 Tarif depuis profile:', consultationFee);
      }
      
      setBaseFee(consultationFee);
      
      // Récupérer les infos de paiement
      const doctorData = profileRes.data.doctorprofile || profileRes.data;
      setPaymentInfo({
        accepts_insurance: doctorData.accepts_insurance || false,
        insurance_partners: doctorData.insurance_partners || [],
        offers_payment_plans: doctorData.offers_payment_plans || false,
        accepts_mobile_money: doctorData.accepts_mobile_money !== false,
        payment_methods: doctorData.payment_methods || ['cash']
      });
      
      // Charger les types de consultation
      console.log('📡 Appel API: /doctors/me/consultation-types/');
      const consultationRes = await api.get('/doctors/me/consultation-types/');
      console.log('✅ Consultation types response:', consultationRes);
      console.log('✅ Consultation types data:', consultationRes.data);
      
      // Gérer la pagination DRF
      const consultationData = consultationRes.data.results || consultationRes.data;
      console.log('📋 Consultation types après extraction:', consultationData);
      setConsultationTypes(Array.isArray(consultationData) ? consultationData : []);
      
      // Charger les actes médicaux
      console.log('📡 Appel API: /doctors/me/medical-acts/');
      const actsRes = await api.get('/doctors/me/medical-acts/');
      console.log('✅ Medical acts response:', actsRes);
      console.log('✅ Medical acts data:', actsRes.data);
      
      // Gérer la pagination DRF
      const actsData = actsRes.data.results || actsRes.data;
      console.log('📋 Medical acts après extraction:', actsData);
      setMedicalActs(Array.isArray(actsData) ? actsData : []);
      
      console.log('✅ Chargement terminé avec succès !');
    } catch (err) {
      console.error('❌ Erreur de chargement:', err);
      console.error('❌ Error response:', err.response);
      console.error('❌ Error details:', err.response?.data);
      toast.error(err.response?.data?.detail || 'Erreur lors du chargement des données');
      // Assurer que les états sont des tableaux même en cas d'erreur
      setConsultationTypes([]);
      setMedicalActs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBaseFee = async () => {
    if (!baseFee || parseFloat(baseFee) <= 0) {
      toast.error('Veuillez saisir un tarif valide');
      return;
    }

    setSaving(true);
    try {
      await api.patch('/auth/profile/doctor/', {
        consultation_fee: parseFloat(baseFee)
      });
      toast.success('Tarif de base mis à jour !');
    } catch (err) {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveConsultationType = async () => {
    if (!consultationForm.fee || !consultationForm.duration) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      if (editingConsultation) {
        // Mise à jour
        await api.patch(`/doctors/me/consultation-types/${editingConsultation.id}/`, {
          ...consultationForm,
          fee: parseFloat(consultationForm.fee)
        });
        toast.success('Type de consultation mis à jour !');
      } else {
        // Création
        await api.post('/doctors/me/consultation-types/', {
          ...consultationForm,
          fee: parseFloat(consultationForm.fee)
        });
        toast.success('Type de consultation ajouté !');
      }
      
      fetchPricingData();
      setShowConsultationModal(false);
      setEditingConsultation(null);
      setConsultationForm({ type: 'standard', fee: '', duration: 30, description: '' });
    } catch (err) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const handleDeleteConsultationType = async (id) => {
    if (!confirm('Voulez-vous vraiment supprimer ce type de consultation ?')) return;

    try {
      await api.delete(`/doctors/me/consultation-types/${id}/`);
      toast.success('Type de consultation supprimé');
      fetchPricingData();
    } catch (err) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleSaveMedicalAct = async () => {
    if (!actForm.name || !actForm.price) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }

    try {
      if (editingAct) {
        await api.patch(`/doctors/me/medical-acts/${editingAct.id}/`, {
          ...actForm,
          price: parseFloat(actForm.price)
        });
        toast.success('Acte médical mis à jour !');
      } else {
        await api.post('/doctors/me/medical-acts/', {
          ...actForm,
          price: parseFloat(actForm.price)
        });
        toast.success('Acte médical ajouté !');
      }
      
      fetchPricingData();
      setShowActModal(false);
      setEditingAct(null);
      setActForm({ name: '', category: 'diagnostic', price: '', description: '' });
    } catch (err) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  const handleDeleteMedicalAct = async (id) => {
    if (!confirm('Voulez-vous vraiment supprimer cet acte médical ?')) return;

    try {
      await api.delete(`/doctors/me/medical-acts/${id}/`);
      toast.success('Acte médical supprimé');
      fetchPricingData();
    } catch (err) {
      toast.error('Erreur lors de la suppression');
    }
  };

  const handleUpdatePaymentMethods = async () => {
    setSaving(true);
    try {
      await api.patch('/doctors/me/payment-methods/', paymentInfo);
      toast.success('Moyens de paiement mis à jour !');
    } catch (err) {
      toast.error('Erreur lors de la mise à jour');
    } finally {
      setSaving(false);
    }
  };

  const togglePaymentMethod = (method) => {
    setPaymentInfo(prev => {
      const methods = prev.payment_methods || [];
      if (methods.includes(method)) {
        return { ...prev, payment_methods: methods.filter(m => m !== method) };
      } else {
        return { ...prev, payment_methods: [...methods, method] };
      }
    });
  };

  if (!user || user.user_type !== 'doctor') {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>Accès réservé aux médecins</span>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold mb-2">💰 Gérer mes tarifs</h1>
      <p className="text-base-content/70 mb-8">
        Configurez vos tarifs de consultation et actes médicaux
      </p>

      {/* Tarif de base */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <h2 className="card-title">
            <DollarSign className="h-6 w-6 text-primary" />
            Tarif de consultation standard
          </h2>
          <div className="flex gap-4 items-end">
            <div className="form-control flex-1">
              <label className="label">
                <span className="label-text">Tarif en FCFA (XOF)</span>
              </label>
              <input
                type="number"
                value={baseFee}
                onChange={(e) => setBaseFee(e.target.value)}
                className="input input-bordered input-lg"
                placeholder="15000"
              />
            </div>
            <button
              onClick={handleUpdateBaseFee}
              disabled={saving}
              className="btn btn-primary btn-lg"
            >
              <Save className="h-5 w-5" />
              Enregistrer
            </button>
          </div>
          <p className="text-sm text-base-content/70 mt-2">
            Ce tarif s'applique par défaut si aucun type de consultation spécifique n'est défini
          </p>
        </div>
      </div>

      {/* Types de consultation */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h2 className="card-title">
              <Clock className="h-6 w-6 text-primary" />
              Types de consultation
            </h2>
            <button
              onClick={() => setShowConsultationModal(true)}
              className="btn btn-primary btn-sm"
            >
              <Plus className="h-4 w-4" />
              Ajouter un type
            </button>
          </div>

          {consultationTypes.length === 0 ? (
            <div className="text-center py-8 text-base-content/50">
              Aucun type de consultation défini. Le tarif de base sera appliqué.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="table">
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Tarif</th>
                    <th>Durée</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {Array.isArray(consultationTypes) && consultationTypes.map((ct) => (
                    <tr key={ct.id}>
                      <td>
                        <div>
                          <div className="font-semibold">{ct.type_display}</div>
                          {ct.description && (
                            <div className="text-sm text-base-content/70">{ct.description}</div>
                          )}
                        </div>
                      </td>
                      <td className="font-bold text-primary">
                        {parseFloat(ct.fee).toLocaleString()} FCFA
                      </td>
                      <td>{ct.duration} min</td>
                      <td>
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingConsultation(ct);
                              setConsultationForm({
                                type: ct.type,
                                fee: ct.fee,
                                duration: ct.duration,
                                description: ct.description || ''
                              });
                              setShowConsultationModal(true);
                            }}
                            className="btn btn-ghost btn-xs"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteConsultationType(ct.id)}
                            className="btn btn-ghost btn-xs text-error"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Actes médicaux */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <div className="flex justify-between items-center mb-4">
            <h2 className="card-title">
              <Tag className="h-6 w-6 text-primary" />
              Actes médicaux facturables
            </h2>
            <button
              onClick={() => setShowActModal(true)}
              className="btn btn-primary btn-sm"
            >
              <Plus className="h-4 w-4" />
              Ajouter un acte
            </button>
          </div>

          {!Array.isArray(medicalActs) || medicalActs.length === 0 ? (
            <div className="text-center py-8 text-base-content/50">
              Aucun acte médical défini
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {medicalActs.map((act) => (
                <div key={act.id} className="border border-base-300 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-semibold">{act.name}</h3>
                      <p className="text-sm text-base-content/70 badge badge-outline">
                        {act.category_display}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingAct(act);
                          setActForm({
                            name: act.name,
                            category: act.category,
                            price: act.price,
                            description: act.description || ''
                          });
                          setShowActModal(true);
                        }}
                        className="btn btn-ghost btn-xs"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMedicalAct(act.id)}
                        className="btn btn-ghost btn-xs text-error"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                  <p className="text-2xl font-bold text-primary">
                    {parseFloat(act.price).toLocaleString()} FCFA
                  </p>
                  {act.description && (
                    <p className="text-sm text-base-content/70 mt-2">{act.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Moyens de paiement */}
      <div className="card bg-base-100 shadow-xl mb-6">
        <div className="card-body">
          <h2 className="card-title mb-4">Moyens de paiement acceptés</h2>

          <div className="space-y-4">
            {/* Espèces */}
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Espèces (Cash)</span>
                <input
                  type="checkbox"
                  checked={paymentInfo.payment_methods?.includes('cash')}
                  onChange={() => togglePaymentMethod('cash')}
                  className="checkbox checkbox-primary"
                />
              </label>
            </div>

            {/* Mobile Money */}
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Mobile Money (Orange Money, Wave, etc.)</span>
                <input
                  type="checkbox"
                  checked={paymentInfo.accepts_mobile_money}
                  onChange={(e) => setPaymentInfo({ ...paymentInfo, accepts_mobile_money: e.target.checked })}
                  className="checkbox checkbox-primary"
                />
              </label>
            </div>

            {/* Carte bancaire */}
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Carte bancaire</span>
                <input
                  type="checkbox"
                  checked={paymentInfo.payment_methods?.includes('card')}
                  onChange={() => togglePaymentMethod('card')}
                  className="checkbox checkbox-primary"
                />
              </label>
            </div>

            {/* Assurance */}
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Assurance / Mutuelle</span>
                <input
                  type="checkbox"
                  checked={paymentInfo.accepts_insurance}
                  onChange={(e) => setPaymentInfo({ ...paymentInfo, accepts_insurance: e.target.checked })}
                  className="checkbox checkbox-primary"
                />
              </label>
            </div>

            {/* Paiement échelonné */}
            <div className="form-control">
              <label className="cursor-pointer label">
                <span className="label-text">Paiement échelonné</span>
                <input
                  type="checkbox"
                  checked={paymentInfo.offers_payment_plans}
                  onChange={(e) => setPaymentInfo({ ...paymentInfo, offers_payment_plans: e.target.checked })}
                  className="checkbox checkbox-primary"
                />
              </label>
            </div>
          </div>

          <div className="mt-6">
            <button
              onClick={handleUpdatePaymentMethods}
              disabled={saving}
              className="btn btn-primary"
            >
              <Save className="h-5 w-5" />
              Enregistrer les moyens de paiement
            </button>
          </div>
        </div>
      </div>

      {/* Modal Type de consultation */}
      {showConsultationModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">
              {editingConsultation ? 'Modifier' : 'Ajouter'} un type de consultation
            </h3>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Type *</span>
              </label>
              <select
                value={consultationForm.type}
                onChange={(e) => setConsultationForm({ ...consultationForm, type: e.target.value })}
                className="select select-bordered"
              >
                <option value="standard">Consultation standard</option>
                <option value="urgence">Consultation d'urgence</option>
                <option value="suivi">Consultation de suivi</option>
                <option value="teleconsultation">Téléconsultation</option>
                <option value="domicile">Visite à domicile</option>
                <option value="expertise">Expertise médicale</option>
              </select>
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Tarif (FCFA) *</span>
              </label>
              <input
                type="number"
                value={consultationForm.fee}
                onChange={(e) => setConsultationForm({ ...consultationForm, fee: e.target.value })}
                className="input input-bordered"
                placeholder="15000"
              />
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Durée (minutes) *</span>
              </label>
              <input
                type="number"
                value={consultationForm.duration}
                onChange={(e) => setConsultationForm({ ...consultationForm, duration: parseInt(e.target.value) })}
                className="input input-bordered"
                placeholder="30"
              />
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Description (optionnel)</span>
              </label>
              <textarea
                value={consultationForm.description}
                onChange={(e) => setConsultationForm({ ...consultationForm, description: e.target.value })}
                className="textarea textarea-bordered"
                placeholder="Détails sur ce type de consultation..."
              />
            </div>

            <div className="modal-action">
              <button
                onClick={() => {
                  setShowConsultationModal(false);
                  setEditingConsultation(null);
                  setConsultationForm({ type: 'standard', fee: '', duration: 30, description: '' });
                }}
                className="btn"
              >
                <X className="h-4 w-4" />
                Annuler
              </button>
              <button onClick={handleSaveConsultationType} className="btn btn-primary">
                <Check className="h-4 w-4" />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Acte médical */}
      {showActModal && (
        <div className="modal modal-open">
          <div className="modal-box">
            <h3 className="font-bold text-lg mb-4">
              {editingAct ? 'Modifier' : 'Ajouter'} un acte médical
            </h3>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Nom de l'acte *</span>
              </label>
              <input
                type="text"
                value={actForm.name}
                onChange={(e) => setActForm({ ...actForm, name: e.target.value })}
                className="input input-bordered"
                placeholder="Ex: ECG, Pansement..."
              />
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Catégorie *</span>
              </label>
              <select
                value={actForm.category}
                onChange={(e) => setActForm({ ...actForm, category: e.target.value })}
                className="select select-bordered"
              >
                <option value="diagnostic">Acte diagnostique</option>
                <option value="therapeutic">Acte thérapeutique</option>
                <option value="preventive">Acte préventif</option>
                <option value="administrative">Acte administratif</option>
              </select>
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Prix (FCFA) *</span>
              </label>
              <input
                type="number"
                value={actForm.price}
                onChange={(e) => setActForm({ ...actForm, price: e.target.value })}
                className="input input-bordered"
                placeholder="5000"
              />
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Description (optionnel)</span>
              </label>
              <textarea
                value={actForm.description}
                onChange={(e) => setActForm({ ...actForm, description: e.target.value })}
                className="textarea textarea-bordered"
                placeholder="Détails sur cet acte..."
              />
            </div>

            <div className="modal-action">
              <button
                onClick={() => {
                  setShowActModal(false);
                  setEditingAct(null);
                  setActForm({ name: '', category: 'diagnostic', price: '', description: '' });
                }}
                className="btn"
              >
                <X className="h-4 w-4" />
                Annuler
              </button>
              <button onClick={handleSaveMedicalAct} className="btn btn-primary">
                <Check className="h-4 w-4" />
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePricing;
