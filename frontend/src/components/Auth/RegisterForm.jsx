import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, Mail, Lock, User, Phone, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';

const RegisterForm = ({ onSwitchToLogin }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    password2: '',
    first_name: '',
    last_name: '',
    phone_number: '',
    user_type: 'patient'
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const { register } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.password2) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    if (formData.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    setLoading(true);
    setError('');

    console.log('Tentative d\'inscription avec:', formData);
    
    const result = await register(formData);
    
    console.log('Résultat d\'inscription:', result);
    
    if (!result.success) {
      let errorMessage = 'Erreur lors de l\'inscription';
      
      if (typeof result.error === 'object') {
        const firstError = Object.values(result.error)[0];
        if (Array.isArray(firstError)) {
          errorMessage = firstError[0];
        } else if (typeof firstError === 'string') {
          errorMessage = firstError;
        } else {
          errorMessage = JSON.stringify(result.error);
        }
      } else if (typeof result.error === 'string') {
        errorMessage = result.error;
      }
      
      setError(errorMessage);
    }
    
    setLoading(false);
  };

  const passwordStrength = formData.password.length >= 8 ? 'strong' : formData.password.length >= 6 ? 'medium' : 'weak';
  const passwordMatch = formData.password2 && formData.password === formData.password2;

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-base-content mb-2">Rejoignez-nous</h2>
        <p className="text-base-content/70">Créez votre compte Clinia en quelques instants</p>
      </div>

      {error && (
        <div className="bg-error/10 border-2 border-error/30 rounded-xl p-4 mb-6 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-error flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-error mb-1">Erreur d'inscription</p>
              <p className="text-sm text-base-content/70">{error}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type de compte */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold text-base-content">Type de compte</span>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleChange({ target: { name: 'user_type', value: 'patient' }})}
              className={`p-4 rounded-xl border-2 transition-all ${
                formData.user_type === 'patient' 
                  ? 'border-primary bg-primary/10 shadow-lg' 
                  : 'border-base-300 hover:border-primary/50'
              }`}
            >
              <User className="h-6 w-6 mx-auto mb-2 text-primary" />
              <p className="font-semibold text-base-content">Patient</p>
              <p className="text-xs text-base-content/60 mt-1">Je cherche un médecin</p>
            </button>
            <button
              type="button"
              onClick={() => handleChange({ target: { name: 'user_type', value: 'doctor' }})}
              className={`p-4 rounded-xl border-2 transition-all ${
                formData.user_type === 'doctor' 
                  ? 'border-primary bg-primary/10 shadow-lg' 
                  : 'border-base-300 hover:border-primary/50'
              }`}
            >
              <User className="h-6 w-6 mx-auto mb-2 text-secondary" />
              <p className="font-semibold text-base-content">Médecin</p>
              <p className="text-xs text-base-content/60 mt-1">Je suis professionnel</p>
            </button>
          </div>
        </div>

        {/* Nom et Prénom */}
        <div className="grid grid-cols-2 gap-4">
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold text-base-content">Prénom</span>
            </label>
            <input
              type="text"
              name="first_name"
              value={formData.first_name}
              onChange={handleChange}
              className="input input-bordered input-lg border-2 focus:border-primary"
              placeholder="Votre prénom"
              required
            />
          </div>
          <div className="form-control">
            <label className="label">
              <span className="label-text font-semibold text-base-content">Nom</span>
            </label>
            <input
              type="text"
              name="last_name"
              value={formData.last_name}
              onChange={handleChange}
              className="input input-bordered input-lg border-2 focus:border-primary"
              placeholder="Votre nom"
              required
            />
          </div>
        </div>

        {/* Nom d'utilisateur */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold text-base-content">Nom d'utilisateur</span>
          </label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <User className="h-5 w-5 text-primary" />
              </div>
            </div>
            <input
              type="text"
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="input input-bordered input-lg w-full pl-16 border-2 focus:border-primary"
              placeholder="Choisissez un nom d'utilisateur"
              required
            />
          </div>
        </div>

        {/* Email */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold text-base-content">Email</span>
          </label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Mail className="h-5 w-5 text-primary" />
              </div>
            </div>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="input input-bordered input-lg w-full pl-16 border-2 focus:border-primary"
              placeholder="votre@email.com"
              required
            />
          </div>
        </div>

        {/* Téléphone */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold text-base-content">Téléphone</span>
          </label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Phone className="h-5 w-5 text-primary" />
              </div>
            </div>
            <input
              type="tel"
              name="phone_number"
              value={formData.phone_number}
              onChange={handleChange}
              className="input input-bordered input-lg w-full pl-16 border-2 focus:border-primary"
              placeholder="+225 XX XX XX XX XX"
            />
          </div>
        </div>

        {/* Mot de passe */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold text-base-content">Mot de passe</span>
          </label>
          <div className="relative">
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
              <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                <Lock className="h-5 w-5 text-primary" />
              </div>
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="input input-bordered input-lg w-full pl-16 pr-12 border-2 focus:border-primary"
              placeholder="Minimum 8 caractères"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-base-content/40 hover:text-base-content/60"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
          {formData.password && (
            <div className="mt-2">
              <div className="flex gap-1">
                <div className={`h-1 flex-1 rounded-full ${passwordStrength === 'weak' ? 'bg-error' : passwordStrength === 'medium' ? 'bg-warning' : 'bg-success'}`}></div>
                <div className={`h-1 flex-1 rounded-full ${passwordStrength === 'medium' || passwordStrength === 'strong' ? passwordStrength === 'medium' ? 'bg-warning' : 'bg-success' : 'bg-base-300'}`}></div>
                <div className={`h-1 flex-1 rounded-full ${passwordStrength === 'strong' ? 'bg-success' : 'bg-base-300'}`}></div>
              </div>
              <p className={`text-xs mt-1 ${passwordStrength === 'weak' ? 'text-error' : passwordStrength === 'medium' ? 'text-warning' : 'text-success'}`}>
                Force du mot de passe: {passwordStrength === 'weak' ? 'Faible' : passwordStrength === 'medium' ? 'Moyen' : 'Fort'}
              </p>
            </div>
          )}
        </div>

        {/* Confirmation mot de passe */}
        <div className="form-control">
          <label className="label">
            <span className="label-text font-semibold text-base-content">Confirmer le mot de passe</span>
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              name="password2"
              value={formData.password2}
              onChange={handleChange}
              className={`input input-bordered input-lg w-full pr-12 border-2 ${
                formData.password2 ? (passwordMatch ? 'border-success focus:border-success' : 'border-error focus:border-error') : 'focus:border-primary'
              }`}
              placeholder="Confirmez votre mot de passe"
              required
            />
            {formData.password2 && (
              <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                {passwordMatch ? (
                  <CheckCircle2 className="h-5 w-5 text-success" />
                ) : (
                  <AlertCircle className="h-5 w-5 text-error" />
                )}
              </div>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg w-full mt-8 shadow-lg hover:shadow-xl transition-all group"
        >
          {loading ? (
            <>
              <span className="loading loading-spinner loading-md"></span>
              <span>Création du compte...</span>
            </>
          ) : (
            <>
              <span>Créer mon compte</span>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="divider my-8 text-base-content/60">OU</div>

      <div className="text-center">
        <p className="text-base-content/70">
          Déjà un compte ?{' '}
          <button
            onClick={onSwitchToLogin}
            className="link link-primary font-semibold hover:underline"
          >
            Se connecter
          </button>
        </p>
      </div>
    </div>
  );
};

export default RegisterForm;