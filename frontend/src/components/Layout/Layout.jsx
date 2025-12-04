import React from 'react';
import Header from './Header';
import { Stethoscope } from 'lucide-react';

const Layout = ({ children }) => {
  return (
    <div data-theme="medical" className="min-h-screen bg-gradient-to-br from-base-100 to-base-200">
      <Header />
      
      {/* Main Content avec padding amélioré */}
      <main className="container mx-auto max-w-7xl py-6 px-4 sm:px-6 lg:px-8">
        {children}
      </main>
      
      {/* Footer professionnel */}
      <footer className="bg-base-200 border-t border-base-300 mt-20">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {/* Logo et description */}
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-xl flex items-center justify-center shadow-lg">
                  <Stethoscope className="h-5 w-5 text-white" />
                </div>
                <span className="text-2xl font-bold text-base-content">Clinia</span>
              </div>
              <p className="text-sm text-base-content/70 leading-relaxed">
                Votre plateforme médicale de confiance pour simplifier votre parcours de santé.
              </p>
            </div>
            
            {/* Liens rapides */}
            <div>
              <h3 className="font-semibold text-base-content mb-4">Navigation</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="/" className="text-base-content/70 hover:text-primary transition-colors">Accueil</a></li>
                <li><a href="/doctors" className="text-base-content/70 hover:text-primary transition-colors">Trouver un médecin</a></li>
                <li><a href="/appointments" className="text-base-content/70 hover:text-primary transition-colors">Rendez-vous</a></li>
                <li><a href="/chatbot" className="text-base-content/70 hover:text-primary transition-colors">Assistant IA</a></li>
              </ul>
            </div>
            
            {/* Support */}
            <div>
              <h3 className="font-semibold text-base-content mb-4">Support</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="/help" className="text-base-content/70 hover:text-primary transition-colors">Centre d'aide</a></li>
                <li><a href="/contact" className="text-base-content/70 hover:text-primary transition-colors">Contact</a></li>
                <li><a href="/faq" className="text-base-content/70 hover:text-primary transition-colors">FAQ</a></li>
                <li><a href="/about" className="text-base-content/70 hover:text-primary transition-colors">À propos</a></li>
              </ul>
            </div>
            
            {/* Légal */}
            <div>
              <h3 className="font-semibold text-base-content mb-4">Légal</h3>
              <ul className="space-y-2 text-sm">
                <li><a href="/privacy" className="text-base-content/70 hover:text-primary transition-colors">Confidentialité</a></li>
                <li><a href="/terms" className="text-base-content/70 hover:text-primary transition-colors">Conditions d'utilisation</a></li>
                <li><a href="/cookies" className="text-base-content/70 hover:text-primary transition-colors">Cookies</a></li>
              </ul>
            </div>
          </div>
          
          {/* Copyright */}
          <div className="border-t border-base-300 mt-8 pt-8 text-center">
            <p className="text-sm text-base-content/60">
              © {new Date().getFullYear()} Clinia. Tous droits réservés. Fait avec ❤️ pour votre santé.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Layout;