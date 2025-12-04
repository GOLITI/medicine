import React, { useState } from 'react';
import ChatBot from '../../components/Chat/ChatBot';
import { 
  MessageCircle, Shield, Clock, Sparkles, 
  AlertCircle, HelpCircle, Zap, Star,
  Phone, Users, BookOpen
} from 'lucide-react';

const ChatbotPage = () => {
  const [selectedQuestion, setSelectedQuestion] = useState(null);

  const handleQuestionClick = (question) => {
    setSelectedQuestion(question);
    // Cette fonction sera connectée au composant ChatBot
    console.log('Question sélectionnée:', question);
  };

  const quickQuestions = [
    {
      icon: Users,
      question: "Je cherche un cardiologue",
      category: "Recherche"
    },
    {
      icon: HelpCircle,
      question: "Quels sont les symptômes du diabète ?",
      category: "Symptômes"
    },
    {
      icon: Clock,
      question: "Comment prendre rendez-vous avec un dermatologue ?",
      category: "RDV"
    },
    {
      icon: BookOpen,
      question: "Quelle est la différence entre un généraliste et un spécialiste ?",
      category: "Info"
    }
  ];

  const features = [
    {
      icon: Zap,
      title: "Réponses instantanées",
      description: "Obtenez des réponses en quelques secondes"
    },
    {
      icon: Shield,
      title: "100% Confidentiel",
      description: "Vos conversations sont privées et sécurisées"
    },
    {
      icon: Star,
      title: "IA Avancée",
      description: "Propulsé par Google Gemini AI"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6 max-w-4xl mx-auto">
        <div className="inline-flex items-center space-x-2 bg-primary/10 text-primary px-4 py-2 rounded-full text-sm font-medium">
          <Sparkles className="h-4 w-4" />
          <span>Propulsé par l'Intelligence Artificielle</span>
        </div>
        
        <h1 className="text-4xl md:text-5xl font-bold text-base-content leading-tight">
          Assistant Médical
          <span className="text-primary"> Clinia</span>
        </h1>
        
        <p className="text-xl text-base-content/70 max-w-3xl mx-auto leading-relaxed">
          Obtenez des réponses instantanées à vos questions médicales et de l'aide pour trouver les bons professionnels de santé.
        </p>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <div 
                key={index}
                className="bg-base-100 rounded-2xl p-6 shadow-lg border border-base-300 hover:shadow-xl hover:-translate-y-1 transition-all duration-300"
              >
                <Icon className="h-8 w-8 text-primary mb-3 mx-auto" />
                <h3 className="font-semibold text-base-content mb-2">{feature.title}</h3>
                <p className="text-sm text-base-content/70">{feature.description}</p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chat - Plus large */}
        <div className="lg:col-span-2">
          <div className="bg-base-100 rounded-3xl shadow-2xl border border-base-300 overflow-hidden">
            <ChatBot 
              onQuestionSelect={handleQuestionClick}
              selectedQuestion={selectedQuestion}
            />
          </div>
        </div>

        {/* Sidebar - Plus compact et moderne */}
        <div className="space-y-6">
          {/* 'Urgence Médicale' card removed as requested. */}
          {/* Questions rapides */}
          <div className="card bg-base-100 shadow-xl border border-base-300 rounded-2xl overflow-hidden">
            <div className="card-body p-6">
              <h3 className="font-bold text-base-content mb-1 flex items-center space-x-2">
                <Zap className="h-5 w-5 text-primary" />
                <span>Questions rapides</span>
              </h3>
              <p className="text-xs text-base-content/60 mb-4">
                Cliquez pour démarrer une conversation
              </p>
              
              <div className="space-y-3">
                {quickQuestions.map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={index}
                      className="w-full text-left p-4 bg-base-200 hover:bg-primary/10 hover:border-primary/30 border border-base-300 rounded-xl transition-all duration-300 group hover:shadow-md"
                      onClick={() => handleQuestionClick(item.question)}
                    >
                      <div className="flex items-start space-x-3">
                        <div className="flex-shrink-0 w-8 h-8 bg-primary/20 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                          <Icon className="h-4 w-4 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-xs font-semibold text-primary/70">
                              {item.category}
                            </span>
                          </div>
                          <p className="text-sm text-base-content leading-relaxed">
                            {item.question}
                          </p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Informations importantes */}
          <div className="card bg-base-100 shadow-xl border border-base-300 rounded-2xl overflow-hidden">
            <div className="card-body p-6">
              <h3 className="font-bold text-base-content mb-4 flex items-center space-x-2">
                <Shield className="h-5 w-5 text-success" />
                <span>Informations importantes</span>
              </h3>
              
              <ul className="space-y-4">
                {[
                  {
                    icon: AlertCircle,
                    text: "Consultez toujours un médecin pour un diagnostic médical",
                    color: "warning"
                  },
                  {
                    icon: Shield,
                    text: "Vos conversations sont cryptées et 100% confidentielles",
                    color: "success"
                  },
                  {
                    icon: Sparkles,
                    text: "L'IA fournit des informations générales, pas des prescriptions",
                    color: "info"
                  }
                ].map((item, index) => {
                  const Icon = item.icon;
                  return (
                    <li key={index} className="flex items-start space-x-3">
                      <div className={`flex-shrink-0 w-6 h-6 bg-${item.color}/20 rounded-full flex items-center justify-center mt-0.5`}>
                        <Icon className={`h-3.5 w-3.5 text-${item.color}`} />
                      </div>
                      <span className="text-sm text-base-content/80 leading-relaxed">
                        {item.text}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>

          {/* CTA Card */}
          <div className="card bg-gradient-to-br from-primary to-secondary text-primary-content shadow-xl rounded-2xl overflow-hidden">
            <div className="card-body p-6">
              <div className="flex items-center space-x-2 mb-3">
                <MessageCircle className="h-6 w-6" />
                <h3 className="font-bold text-lg">Disponible 24/7</h3>
              </div>
              <p className="text-sm text-primary-content/90 mb-4 leading-relaxed">
                Notre assistant IA est toujours là pour répondre à vos questions sur la santé et vous orienter vers les meilleurs professionnels.
              </p>
              <div className="bg-white/20 backdrop-blur-sm rounded-lg p-3 text-xs text-primary-content/80">
                <div className="flex items-center space-x-2">
                  <Sparkles className="h-4 w-4" />
                  <span>Propulsé par <strong>Google Gemini AI</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Info Banner */}
      <div className="bg-base-200 rounded-2xl p-6 border border-base-300">
        <div className="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-primary/20 rounded-full flex items-center justify-center">
              <HelpCircle className="h-6 w-6 text-primary" />
            </div>
            <div>
              <h4 className="font-semibold text-base-content">Besoin d'aide humaine ?</h4>
              <p className="text-sm text-base-content/70">
                Notre équipe de support est disponible pour vous assister
              </p>
            </div>
          </div>
          <button className="btn btn-primary btn-outline">
            Contacter le support
          </button>
        </div>
      </div>
    </div>
  );
};

export default ChatbotPage;