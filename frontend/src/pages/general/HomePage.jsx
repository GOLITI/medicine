import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Search, Calendar, MessageCircle, Shield, 
  Users, Clock, Star, ArrowRight, Check, Sparkles 
} from 'lucide-react';

const HomePage = () => {
  const { user } = useAuth();

  const features = [
    {
      icon: Search,
      title: 'Trouvez un Médecin',
      description: 'Recherchez par spécialité, localisation et disponibilité',
      color: 'primary'
    },
    {
      icon: Calendar,
      title: 'Prenez Rendez-vous',
      description: 'Réservez en ligne en quelques clics, 24h/24',
      color: 'success'
    },
    {
      icon: MessageCircle,
      title: 'Assistant IA',
      description: 'Obtenez des réponses instantanées à vos questions médicales',
      color: 'secondary'
    },
    {
      icon: Shield,
      title: 'Sécurisé & Confidentiel',
      description: 'Vos données médicales sont protégées et chiffrées',
      color: 'warning'
    }
  ];

  const stats = [
    { number: '500+', label: 'Médecins partenaires', icon: Users },
    { number: '10k+', label: 'Patients satisfaits', icon: Star },
    { number: '24/7', label: 'Disponibilité', icon: Clock },
    { number: '98%', label: 'Taux de satisfaction', icon: Check }
  ];

  const benefits = [
    'Prise de rendez-vous instantanée',
    'Rappels automatiques par SMS/Email',
    'Dossier médical sécurisé',
    'Consultation vidéo disponible',
    'Historique complet de vos consultations',
    'Support client réactif'
  ];

  const getColorClasses = (color) => {
    const colors = {
      primary: 'from-primary/20 to-primary/5 text-primary',
      success: 'from-success/20 to-success/5 text-success',
      secondary: 'from-secondary/20 to-secondary/5 text-secondary',
      warning: 'from-warning/20 to-warning/5 text-warning'
    };
    return colors[color] || colors.primary;
  };

  return (
    <div className="space-y-24 py-12">
      {/* Hero Section */}
      <section className="relative px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center space-y-8">
            <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
              <Sparkles className="h-4 w-4" />
              <span>La plateforme médicale nouvelle génération</span>
            </div>
            
            <div className="space-y-6">
              <h1 className="text-5xl md:text-7xl font-bold text-base-content leading-tight">
                Votre santé,
                <br />
                <span className="text-primary bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                  simplifiée et accessible
                </span>
              </h1>
              <p className="text-xl md:text-2xl text-base-content/70 max-w-3xl mx-auto leading-relaxed">
                Clinia vous connecte avec les meilleurs professionnels de santé et vous accompagne à chaque étape de votre parcours médical.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link
                to="/doctors"
                className="btn btn-primary btn-lg text-lg px-10 h-14 flex items-center space-x-2 shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
              >
                <Search className="h-5 w-5" />
                <span>Trouver un médecin</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/chatbot"
                className="btn btn-outline btn-primary btn-lg text-lg px-10 h-14 flex items-center space-x-2 hover:scale-105 transition-all duration-300"
              >
                <MessageCircle className="h-5 w-5" />
                <span>Parler à l'assistant IA</span>
              </Link>
            </div>

            {/* Stats removed (static marketing placeholders). Use dynamic API-driven values if needed. */}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="px-4 bg-base-200/50 py-20 -mx-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-base-content mb-6">
              Pourquoi choisir Clinia ?
            </h2>
            <p className="text-xl text-base-content/70 max-w-3xl mx-auto">
              Une expérience médicale moderne, sécurisée et entièrement centrée sur vos besoins
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div 
                  key={index} 
                  className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-500 text-center group border border-base-300 hover:border-primary/30 hover:-translate-y-2"
                >
                  <div className="card-body p-8">
                    <div className={`w-16 h-16 bg-gradient-to-br ${getColorClasses(feature.color)} rounded-2xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all duration-300 shadow-lg`}>
                      <Icon className="h-8 w-8" />
                    </div>
                    <h3 className="font-bold text-base-content mb-3 text-xl">
                      {feature.title}
                    </h3>
                    <p className="text-base-content/70 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid gap-12 items-center">
            <div className="space-y-6 max-w-3xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-bold text-base-content leading-tight">
                Tout ce dont vous avez besoin pour gérer votre santé
              </h2>
              <p className="text-lg text-base-content/70 leading-relaxed">
                Clinia centralise tous vos besoins médicaux en une seule plateforme intuitive et sécurisée.
              </p>
              <div className="space-y-4 pt-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3 group">
                    <div className="flex-shrink-0 w-6 h-6 rounded-full bg-success/20 flex items-center justify-center group-hover:bg-success/30 transition-colors">
                      <Check className="h-4 w-4 text-success" />
                    </div>
                    <span className="text-base-content/80 font-medium">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* 'Vos données en sécurité' card removed as requested. */}
          </div>
        </div>
      </section>

      {/* Testimonials removed as requested. */}

      {/* CTA Section */}
      <section className="px-4 pb-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-gradient-to-r from-primary to-secondary text-primary-content rounded-3xl p-12 md:p-16 text-center shadow-2xl relative overflow-hidden">
            <div className="absolute inset-0 bg-black/10"></div>
            <div className="relative z-10 space-y-8">
              <h2 className="text-3xl md:text-5xl font-bold leading-tight">
                Prêt à prendre soin de votre santé ?
              </h2>
              <p className="text-primary-content/90 text-xl max-w-2xl mx-auto leading-relaxed">
                Rejoignez des milliers de patients qui font confiance à Clinia pour simplifier leur parcours médical
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
                {!user ? (
                  <>
                    <Link
                      to="/auth?tab=register"
                      className="btn btn-secondary btn-lg text-lg px-10 h-14 flex items-center space-x-2 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                    >
                      <span>Créer un compte gratuit</span>
                      <ArrowRight className="h-5 w-5" />
                    </Link>
                    <Link
                      to="/doctors"
                      className="btn btn-outline border-2 border-primary-content text-primary-content hover:bg-primary-content hover:text-primary btn-lg text-lg px-10 h-14 hover:scale-105 transition-all duration-300"
                    >
                      Voir les médecins
                    </Link>
                  </>
                ) : (
                  <Link
                    to="/doctors"
                    className="btn btn-secondary btn-lg text-lg px-10 h-14 flex items-center space-x-2 shadow-xl hover:shadow-2xl hover:scale-105 transition-all duration-300"
                  >
                    <Search className="h-5 w-5" />
                    <span>Trouver un médecin</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;