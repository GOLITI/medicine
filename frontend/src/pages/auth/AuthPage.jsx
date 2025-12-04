import React, { useState } from 'react';
import LoginForm from '../../components/Auth/LoginForm';
import RegisterForm from '../../components/Auth/RegisterForm';
import { Stethoscope, Shield, Clock, Users } from 'lucide-react';

const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);

  const features = [
    // Removed static "Accès à +500 médecins" feature because it's hard-coded
    { icon: Clock, text: 'Disponible 24/7' },
    { icon: Shield, text: 'Données sécurisées' },
    { icon: Users, text: 'Assistant IA inclus' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 via-base-100 to-primary/10 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/5 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/5 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full max-w-6xl relative z-10">
        <div className="grid lg:grid-cols-2 gap-8 items-center">
          {/* Left Side - Branding */}
          <div className="hidden lg:block space-y-8">
            <div className="space-y-6">
              <div className="flex items-center space-x-4">
                <div className="w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center shadow-2xl">
                  <Stethoscope className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h1 className="text-5xl font-bold text-base-content">Clinia</h1>
                  <p className="text-base-content/70 text-lg">Votre santé simplifiée</p>
                </div>
              </div>
              
              <h2 className="text-4xl font-bold text-base-content leading-tight">
                Prenez soin de votre santé
                <span className="text-primary"> en toute simplicité</span>
              </h2>
              
              <p className="text-xl text-base-content/70 leading-relaxed">
                Connectez-vous avec les meilleurs professionnels de santé et gérez vos rendez-vous en quelques clics.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-2 gap-4">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <div 
                    key={index}
                    className="bg-base-100 rounded-2xl p-5 border-2 border-base-300 hover:border-primary/30 transition-all shadow-lg hover:shadow-xl"
                  >
                    <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center mb-3">
                      <Icon className="h-6 w-6 text-primary" />
                    </div>
                    <p className="font-semibold text-base-content">{feature.text}</p>
                  </div>
                );
              })}
            </div>

            {/* Static stats removed (dynamic stats should be fetched from the API if needed) */}
          </div>

          {/* Right Side - Forms */}
          <div className="w-full max-w-md mx-auto">
            {/* Logo mobile */}
            <div className="lg:hidden text-center mb-8">
              <div className="flex items-center justify-center space-x-3 mb-4">
                <div className="w-14 h-14 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center shadow-2xl">
                  <Stethoscope className="h-7 w-7 text-white" />
                </div>
                <h1 className="text-4xl font-bold text-base-content">Clinia</h1>
              </div>
              <p className="text-base-content/70 text-lg">
                Votre plateforme médicale de confiance
              </p>
            </div>

            {/* Form Card */}
            <div className="bg-base-100 rounded-3xl shadow-2xl p-8 md:p-10 border-2 border-base-300">
              {isLogin ? (
                <LoginForm onSwitchToRegister={() => setIsLogin(false)} />
              ) : (
                <RegisterForm onSwitchToLogin={() => setIsLogin(true)} />
              )}
            </div>

            {/* Footer */}
            <div className="text-center mt-8">
              <p className="text-base-content/60 text-sm">
                © 2025 Clinia. Tous droits réservés.
              </p>
              <div className="flex items-center justify-center space-x-4 mt-3 text-xs text-base-content/50">
                <a href="#" className="hover:text-primary transition-colors">Politique de confidentialité</a>
                <span>•</span>
                <a href="#" className="hover:text-primary transition-colors">Conditions d'utilisation</a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;