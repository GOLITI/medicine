import React, { useState, useCallback, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api, { authAPI } from '../../services/api';
import { toast } from 'react-hot-toast';
import { 
  User, Mail, Phone, MapPin, Calendar, Edit, Save, X,
  Shield, Bell, Key, Trash2, Camera, CheckCircle,
  Activity, Heart, Pill, Clock, Award, AlertCircle, Eye, EyeOff
} from 'lucide-react';
import Field from '../../components/Profile/Field';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import ProfilePictureModal from '../../components/Profile/ProfilePictureModal';

const ProfilePage = () => {
  const { user, updateProfile, logout, setUser } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const [errors, setErrors] = useState({});
  const [showPhotoModal, setShowPhotoModal] = useState(false);
  const [profilePicture, setProfilePicture] = useState(user?.profile_picture || null);
  const [stats, setStats] = useState({
    upcoming: 0,
    past: 0,
    doctors: 0
  });
  const [showPasswords, setShowPasswords] = useState({
    old_password: false,
    new_password: false,
    confirm_password: false,
    delete_password: false
  });
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    phone_number: user?.phone_number || '',
    address: user?.address || '',
    date_of_birth: user?.date_of_birth || '',
    blood_type: user?.blood_type || '',
    allergies: user?.allergies || '',
    current_treatments: user?.current_treatments || ''
  });

  const handleSave = () => {
    (async () => {
      setIsSaving(true);
      setErrors({});
      try {
        const res = await updateProfile(formData);
        if (res.success) {
          toast.success('Profil mis à jour');
          // update local form with returned user data when available
          if (res.data) {
            setFormData((prev) => ({
              ...prev,
              first_name: res.data.first_name || '',
              last_name: res.data.last_name || '',
              email: res.data.email || '',
              phone_number: res.data.phone_number || '',
              address: res.data.address || '',
              date_of_birth: res.data.date_of_birth || '',
            }));
          }
          setIsEditing(false);
        } else {
          // If backend returned validation errors as an object, show them under fields
          if (res.error && typeof res.error === 'object') {
            setErrors(res.error);
          }
          toast.error('Échec de la mise à jour');
          console.error(res.error);
        }
      } catch (err) {
        toast.error('Erreur lors de la sauvegarde');
        console.error(err);
      } finally {
        setIsSaving(false);
      }
    })();
  };

  const handleCancel = () => {
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone_number: user?.phone_number || '',
      address: user?.address || '',
      date_of_birth: user?.date_of_birth || '',
      blood_type: user?.blood_type || '',
      allergies: user?.allergies || '',
      current_treatments: user?.current_treatments || ''
    });
    setIsEditing(false);
  };

  const handleReset = () => {
    // reset form to current user values (without leaving edit mode)
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone_number: user?.phone_number || '',
      address: user?.address || '',
      date_of_birth: user?.date_of_birth || '',
      blood_type: user?.blood_type || '',
      allergies: user?.allergies || '',
      current_treatments: user?.current_treatments || ''
    });
    setErrors({});
  };

  const handleChange = useCallback((e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  }, []);

  const handleProfilePictureUpdate = async (newPictureUrl) => {
    setProfilePicture(newPictureUrl);
    
    // Mettre à jour le contexte utilisateur
    try {
      const response = await authAPI.getProfile();
      setUser(response.data);
    } catch (error) {
      console.error('Error refreshing profile:', error);
    }
  };

  // Synchroniser la photo de profil avec le user
  useEffect(() => {
    if (user?.profile_picture) {
      setProfilePicture(user.profile_picture);
    }
  }, [user]);

  // Onglets dynamiques - TOUS les utilisateurs ont accès au dossier médical
  const tabs = [
    { id: 'personal', name: 'Informations personnelles', icon: User },
    { id: 'medical', name: 'Dossier médical', icon: Heart },
    { id: 'security', name: 'Sécurité', icon: Shield }
  ];

  // Charger les statistiques dynamiques
  useEffect(() => {
    const fetchStats = async () => {
      if (user?.user_type !== 'patient') return;
      
      try {
        const response = await api.get('/appointments/my-appointments/');
        const appointments = response.data.results || response.data;
        
        const now = new Date();
        const upcoming = appointments.filter(apt => 
          new Date(apt.date) >= now && apt.status !== 'cancelled'
        ).length;
        
        const past = appointments.filter(apt => 
          new Date(apt.date) < now || apt.status === 'completed'
        ).length;
        
        // Compter les docteurs uniques consultés
        const uniqueDoctors = new Set(
          appointments.map(apt => apt.doctor?.id).filter(Boolean)
        ).size;
        
        setStats({
          upcoming,
          past,
          doctors: uniqueDoctors
        });
      } catch (error) {
        console.error('Erreur lors du chargement des statistiques:', error);
      }
    };
    
    fetchStats();
  }, [user]);

  // Synchroniser formData avec user quand user change
  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone_number: user.phone_number || '',
        address: user.address || '',
        date_of_birth: user.date_of_birth || '',
        blood_type: user.blood_type || '',
        allergies: user.allergies || '',
        current_treatments: user.current_treatments || ''
      });
    }
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header avec gradient */}
      <div className="bg-gradient-to-r from-primary to-secondary text-primary-content rounded-3xl p-8 md:p-12 mb-8 shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10"></div>
        <div className="relative z-10">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div className="flex items-center space-x-6 mb-6 md:mb-0">
              <div className="relative">
                <div className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center shadow-xl overflow-hidden">
                  {profilePicture ? (
                    <img
                      src={profilePicture}
                      alt={user?.username}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-12 w-12 text-white" />
                  )}
                </div>
                <button 
                  onClick={() => setShowPhotoModal(true)}
                  className="absolute -bottom-2 -right-2 w-10 h-10 bg-secondary text-secondary-content rounded-full flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
                >
                  <Camera className="h-5 w-5" />
                </button>
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold mb-2">
                  {user?.first_name} {user?.last_name}
                </h1>
                <div className="flex items-center space-x-3 text-primary-content/90">
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full text-sm font-semibold capitalize">
                    {user?.user_type}
                  </span>
                  <span className="text-sm">
                    Membre depuis {new Date(user?.created_at).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
                  </span>
                </div>
              </div>
            </div>
            
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="btn btn-secondary btn-lg shadow-xl hover:shadow-2xl"
              >
                <Edit className="h-5 w-5" />
                Modifier mon profil
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`btn btn-success btn-lg shadow-xl hover:shadow-2xl ${isSaving ? 'opacity-70 pointer-events-none' : ''}`}
                >
                  {isSaving ? (
                    <span className="flex items-center gap-2"><LoadingSpinner size="sm" /> Enregistrement...</span>
                  ) : (
                    <><Save className="h-5 w-5" /> Sauvegarder</>
                  )}
                </button>

                <button
                  onClick={handleCancel}
                  className="btn btn-outline btn-secondary btn-lg border-2 border-white/30 hover:bg-white/20"
                >
                  <X className="h-5 w-5" />
                  Annuler
                </button>

                <button
                  onClick={handleReset}
                  className="btn btn-ghost btn-lg border-2 border-base-300"
                >
                  Réinitialiser
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Statistiques dynamiques - Uniquement pour les patients */}
          {user?.user_type === 'patient' && (
            <div className="card bg-base-100 shadow-xl border-2 border-base-300 rounded-2xl overflow-hidden">
              <div className="card-body p-6">
                <h3 className="font-bold text-base-content mb-4 flex items-center space-x-2">
                  <Activity className="h-5 w-5 text-primary" />
                  <span>Statistiques</span>
                </h3>
                <div className="space-y-4">
                  {[
                    { label: 'Rendez-vous à venir', value: stats.upcoming, icon: Clock, color: 'primary' },
                    { label: 'Rendez-vous passés', value: stats.past, icon: CheckCircle, color: 'success' },
                    { label: 'Médecins consultés', value: stats.doctors, icon: Award, color: 'secondary' }
                  ].map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                      <div key={index} className="flex items-center justify-between p-3 bg-base-200 rounded-xl border border-base-300">
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 bg-${stat.color}/20 rounded-lg flex items-center justify-center`}>
                            <Icon className={`h-4 w-4 text-${stat.color}`} />
                          </div>
                          <span className="text-sm text-base-content/70">{stat.label}</span>
                        </div>
                        <span className="text-xl font-bold text-base-content">{stat.value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tabs */}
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
                  <span className="hidden sm:inline">{tab.name}</span>
                </button>
              );
            })}
          </div>

          {/* Personal Info Tab */}
          {activeTab === 'personal' && (
            <div className="card bg-base-100 shadow-xl border-2 border-base-300 rounded-2xl overflow-hidden">
              <div className="card-body p-8">
                <h2 className="text-2xl font-bold text-base-content mb-6 flex items-center space-x-3">
                  <User className="h-6 w-6 text-primary" />
                  <span>Informations personnelles</span>
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Field
                    icon={User}
                    label="Prénom"
                    name="first_name"
                    value={formData.first_name}
                    isEditing={isEditing}
                    onChange={handleChange}
                    error={errors.first_name}
                  />
                  <Field
                    icon={User}
                    label="Nom"
                    name="last_name"
                    value={formData.last_name}
                    isEditing={isEditing}
                    onChange={handleChange}
                    error={errors.last_name}
                  />
                  <Field
                    icon={Mail}
                    label="Email"
                    name="email"
                    value={formData.email}
                    type="email"
                    isEditing={isEditing}
                    onChange={handleChange}
                    error={errors.email}
                  />
                  <Field
                    icon={Phone}
                    label="Téléphone"
                    name="phone_number"
                    value={formData.phone_number}
                    type="tel"
                    isEditing={isEditing}
                    onChange={handleChange}
                    error={errors.phone_number}
                  />
                  <Field
                    icon={Calendar}
                    label="Date de naissance"
                    name="date_of_birth"
                    value={formData.date_of_birth}
                    type="date"
                    isEditing={isEditing}
                    onChange={handleChange}
                    error={errors.date_of_birth}
                  />
                  <Field
                    icon={MapPin}
                    label="Ville"
                    name="address"
                    value={formData.address}
                    isEditing={isEditing}
                    onChange={handleChange}
                    error={errors.address}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Medical Info Tab - Disponible pour TOUS les utilisateurs */}
          {activeTab === 'medical' && (
            <div className="space-y-6">
              {/* Alert */}
              <div className="bg-info/10 border-2 border-info/30 rounded-2xl p-6">
                <div className="flex items-start space-x-3">
                  <AlertCircle className="h-6 w-6 text-info flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="font-bold text-base-content mb-1">Informations médicales confidentielles</h3>
                    <p className="text-sm text-base-content/70">
                      Ces informations sont strictement confidentielles et ne sont accessibles qu'à vous et aux professionnels de santé que vous consultez.
                      {user?.user_type === 'doctor' && (
                        <span className="block mt-2 text-info font-medium">
                          💡 En tant que médecin, vous pouvez aussi avoir besoin d'un dossier médical lorsque vous consultez un autre praticien.
                        </span>
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="card bg-base-100 shadow-xl border-2 border-base-300 rounded-2xl overflow-hidden">
                <div className="card-body p-8">
                  <h2 className="text-2xl font-bold text-base-content mb-6 flex items-center space-x-3">
                    <Heart className="h-6 w-6 text-error" />
                    <span>Dossier médical</span>
                  </h2>
                  
                  <div className="space-y-6">
                    {/* Blood Type */}
                    <div className="bg-base-100 rounded-xl p-4 border-2 border-base-300">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-error/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Activity className="h-5 w-5 text-error" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm font-semibold text-base-content/70 mb-2">
                            Groupe sanguin
                          </label>
                          {isEditing ? (
                            <>
                              <select 
                                name="blood_type"
                                value={formData.blood_type}
                                onChange={handleChange}
                                className="select select-bordered w-full border-2 focus:border-primary"
                              >
                                <option value="">Sélectionner</option>
                                <option value="A+">A+</option>
                                <option value="A-">A-</option>
                                <option value="B+">B+</option>
                                <option value="B-">B-</option>
                                <option value="AB+">AB+</option>
                                <option value="AB-">AB-</option>
                                <option value="O+">O+</option>
                                <option value="O-">O-</option>
                              </select>
                              {errors.blood_type && <div className="text-sm text-error mt-2">{Array.isArray(errors.blood_type) ? errors.blood_type.join(' ') : errors.blood_type}</div>}
                            </>
                          ) : (
                            <p className="text-base-content font-medium">
                              {formData.blood_type || <span className="text-base-content/40 italic">Non renseigné</span>}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Allergies */}
                    <div className="bg-base-100 rounded-xl p-4 border-2 border-base-300">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-warning/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <AlertCircle className="h-5 w-5 text-warning" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm font-semibold text-base-content/70 mb-2">
                            Allergies connues
                          </label>
                          {isEditing ? (
                            <textarea
                              name="allergies"
                              value={formData.allergies}
                              onChange={handleChange}
                              className="textarea textarea-bordered w-full border-2 focus:border-primary"
                              placeholder="Listez vos allergies (médicaments, aliments, etc.)..."
                              rows="3"
                            />
                          ) : (
                            <p className="text-base-content font-medium">
                              {formData.allergies || <span className="text-base-content/40 italic">Aucune allergie connue</span>}
                            </p>
                          )}
                          {errors.allergies && <div className="text-sm text-error mt-2">{Array.isArray(errors.allergies) ? errors.allergies.join(' ') : errors.allergies}</div>}
                        </div>
                      </div>
                    </div>

                    {/* Current Treatments */}
                    <div className="bg-base-100 rounded-xl p-4 border-2 border-base-300">
                      <div className="flex items-start space-x-4">
                        <div className="w-10 h-10 bg-success/10 rounded-xl flex items-center justify-center flex-shrink-0">
                          <Pill className="h-5 w-5 text-success" />
                        </div>
                        <div className="flex-1">
                          <label className="block text-sm font-semibold text-base-content/70 mb-2">
                            Traitements en cours
                          </label>
                          {isEditing ? (
                            <textarea
                              name="current_treatments"
                              value={formData.current_treatments}
                              onChange={handleChange}
                              className="textarea textarea-bordered w-full border-2 focus:border-primary"
                              placeholder="Listez vos traitements actuels..."
                              rows="3"
                            />
                          ) : (
                            <p className="text-base-content font-medium">
                              {formData.current_treatments || <span className="text-base-content/40 italic">Aucun traitement en cours</span>}
                            </p>
                          )}
                          {errors.current_treatments && <div className="text-sm text-error mt-2">{Array.isArray(errors.current_treatments) ? errors.current_treatments.join(' ') : errors.current_treatments}</div>}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Security Tab */}
          {activeTab === 'security' && (
            <div className="card bg-base-100 shadow-xl border-2 border-base-300 rounded-2xl overflow-hidden">
              <div className="card-body p-8">
                <h2 className="text-2xl font-bold text-base-content mb-6 flex items-center space-x-3">
                  <Shield className="h-6 w-6 text-primary" />
                  <span>Sécurité et confidentialité</span>
                </h2>
                
                <div className="space-y-4">
                  {/* Changement de mot de passe */}
                  <div className="bg-base-200 rounded-xl p-6 border border-base-300">
                    <h3 className="font-bold text-base-content mb-2 flex items-center space-x-2">
                      <Key className="h-5 w-5 text-primary" />
                      <span>Mot de passe</span>
                    </h3>
                    <p className="text-sm text-base-content/70 mb-4">
                      Dernière modification: {new Date(user?.updated_at).toLocaleDateString('fr-FR', { 
                        year: 'numeric', 
                        month: 'long', 
                        day: 'numeric' 
                      })}
                    </p>
                    <button 
                      onClick={() => document.getElementById('change_password_modal').showModal()}
                      className="btn btn-primary btn-outline"
                    >
                      Changer le mot de passe
                    </button>
                  </div>

                  {/* Suppression de compte */}
                  <div className="bg-error/10 rounded-xl p-6 border-2 border-error/30">
                    <h3 className="font-bold text-error mb-2 flex items-center space-x-2">
                      <Trash2 className="h-5 w-5" />
                      <span>Zone de danger</span>
                    </h3>
                    <p className="text-sm text-base-content/70 mb-4">
                      La suppression de votre compte est irréversible
                    </p>
                    <button 
                      onClick={() => document.getElementById('delete_account_modal').showModal()}
                      className="btn btn-error btn-outline"
                    >
                      Supprimer mon compte
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modal Changement de mot de passe */}
      <dialog id="change_password_modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg mb-4">Changer le mot de passe</h3>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const oldPassword = formData.get('old_password');
              const newPassword = formData.get('new_password');
              const confirmPassword = formData.get('confirm_password');

              if (newPassword !== confirmPassword) {
                toast.error('Les mots de passe ne correspondent pas');
                return;
              }

              try {
                await api.post('/auth/change-password/', {
                  old_password: oldPassword,
                  new_password: newPassword
                });
                toast.success('Mot de passe modifié avec succès !');
                document.getElementById('change_password_modal').close();
                e.target.reset();
              } catch (err) {
                const errorMsg = err.response?.data?.error;
                if (Array.isArray(errorMsg)) {
                  errorMsg.forEach(msg => toast.error(msg));
                } else {
                  toast.error(errorMsg || 'Erreur lors du changement de mot de passe');
                }
              }
            }}
          >
            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Ancien mot de passe</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.old_password ? "text" : "password"}
                  name="old_password"
                  required
                  className="input input-bordered w-full pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, old_password: !prev.old_password }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                >
                  {showPasswords.old_password ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Nouveau mot de passe</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.new_password ? "text" : "password"}
                  name="new_password"
                  required
                  minLength={8}
                  className="input input-bordered w-full pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, new_password: !prev.new_password }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                >
                  {showPasswords.new_password ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              <label className="label">
                <span className="label-text-alt">Minimum 8 caractères</span>
              </label>
            </div>

            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Confirmer le nouveau mot de passe</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.confirm_password ? "text" : "password"}
                  name="confirm_password"
                  required
                  className="input input-bordered w-full pr-10"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, confirm_password: !prev.confirm_password }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                >
                  {showPasswords.confirm_password ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="modal-action">
              <button
                type="button"
                onClick={() => document.getElementById('change_password_modal').close()}
                className="btn"
              >
                Annuler
              </button>
              <button type="submit" className="btn btn-primary">
                Changer le mot de passe
              </button>
            </div>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>

      {/* Modal Suppression de compte */}
      <dialog id="delete_account_modal" className="modal">
        <div className="modal-box">
          <h3 className="font-bold text-lg mb-4 text-error">⚠️ Supprimer mon compte</h3>
          <p className="mb-4">
            Cette action est <strong>irréversible</strong>. Toutes vos données seront définitivement supprimées.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.target);
              const password = formData.get('password');

              try {
                await api.delete('/auth/delete-account/', {
                  data: { password }
                });
                toast.success('Compte supprimé avec succès');
                // Déconnexion et redirection
                logout();
                window.location.href = '/auth';
              } catch (err) {
                toast.error(err.response?.data?.error || 'Erreur lors de la suppression du compte');
              }
            }}
          >
            <div className="form-control mb-4">
              <label className="label">
                <span className="label-text">Confirmez avec votre mot de passe</span>
              </label>
              <div className="relative">
                <input
                  type={showPasswords.delete_password ? "text" : "password"}
                  name="password"
                  required
                  className="input input-bordered w-full pr-10"
                  placeholder="Votre mot de passe"
                />
                <button
                  type="button"
                  onClick={() => setShowPasswords(prev => ({ ...prev, delete_password: !prev.delete_password }))}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/50 hover:text-base-content"
                >
                  {showPasswords.delete_password ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="modal-action">
              <button
                type="button"
                onClick={() => document.getElementById('delete_account_modal').close()}
                className="btn"
              >
                Annuler
              </button>
              <button type="submit" className="btn btn-error">
                Supprimer définitivement
              </button>
            </div>
          </form>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>

      {/* Modal photo de profil */}
      <ProfilePictureModal
        isOpen={showPhotoModal}
        onClose={() => setShowPhotoModal(false)}
        currentPicture={profilePicture}
        onUpdate={handleProfilePictureUpdate}
      />
    </div>
  );
};

export default ProfilePage;