import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Eye, EyeOff, User, Lock, ArrowRight, AlertCircle } from 'lucide-react';

const LoginForm = ({ onSwitchToRegister }) => {
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [remember, setRemember] = useState(true);
  
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    console.log('Tentative de connexion avec:', formData);
    
  const result = await login(formData, { remember });
    
    console.log('Résultat de connexion:', result);
    
    if (!result.success) {
      const errorMessage = result.error?.detail || 
                          result.error?.non_field_errors?.[0] || 
                          result.error?.username?.[0] ||
                          result.error?.password?.[0] ||
                          'Erreur de connexion';
      setError(errorMessage);
    }
    
    setLoading(false);
  };

  return (
    <div className="w-full">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold text-base-content mb-2">Bon retour !</h2>
        <p className="text-base-content/70">Accédez à votre espace Clinia</p>
      </div>

      {error && (
        <div className="bg-error/10 border-2 border-error/30 rounded-xl p-4 mb-6 animate-in fade-in slide-in-from-top-2">
          <div className="flex items-start space-x-3">
            <AlertCircle className="h-5 w-5 text-error flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-error mb-1">Erreur de connexion</p>
              <p className="text-sm text-base-content/70">{error}</p>
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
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
              className="input input-bordered input-lg w-full pl-16 border-2 focus:border-primary transition-colors"
              placeholder="Votre nom d'utilisateur"
              required
            />
          </div>
        </div>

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
              className="input input-bordered input-lg w-full pl-16 pr-14 border-2 focus:border-primary transition-colors"
              placeholder="Votre mot de passe"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 text-base-content/80 hover:text-base-content transition-colors z-30 bg-transparent focus:outline-none"
            >
              {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between text-sm">
          <label className="label cursor-pointer space-x-2">
            <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="checkbox checkbox-primary checkbox-sm" />
            <span className="label-text text-base-content/70">Se souvenir de moi</span>
          </label>
          <button type="button" className="link link-primary font-medium">
            Mot de passe oublié ?
          </button>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary btn-lg w-full mt-8 shadow-lg hover:shadow-xl transition-all group"
        >
          {loading ? (
            <>
              <span className="loading loading-spinner loading-md"></span>
              <span>Connexion en cours...</span>
            </>
          ) : (
            <>
              <span>Se connecter</span>
              <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
            </>
          )}
        </button>
      </form>

      <div className="divider my-8 text-base-content/60">OU</div>

      <div className="text-center">
        <p className="text-base-content/70">
          Pas encore de compte ?{' '}
          <button
            onClick={onSwitchToRegister}
            className="link link-primary font-semibold hover:underline"
          >
            Créer un compte gratuitement
          </button>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;
