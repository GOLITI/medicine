import { useState } from 'react';
import { Search, Calendar, Users, MessageCircle, FileText, Phone, Mail, Clock, CheckCircle } from 'lucide-react';

const HelpPage = () => {
  const [searchQuery, setSearchQuery] = useState('');

  const helpCategories = [
    {
      icon: <Calendar className="h-8 w-8 text-primary" />,
      title: "Rendez-vous",
      description: "Prendre, modifier ou annuler vos rendez-vous",
      articles: [
        "Comment prendre un rendez-vous ?",
        "Comment annuler un rendez-vous ?",
        "Comment modifier un rendez-vous ?",
        "Que faire en cas de retard ?"
      ]
    },
    {
      icon: <Users className="h-8 w-8 text-success" />,
      title: "Médecins",
      description: "Trouver et contacter des médecins",
      articles: [
        "Comment rechercher un médecin ?",
        "Comment voir les disponibilités ?",
        "Comment lire les avis ?",
        "Comment contacter un médecin ?"
      ]
    },
    {
      icon: <MessageCircle className="h-8 w-8 text-secondary" />,
      title: "ChatBot Médical",
      description: "Utiliser l'assistant médical intelligent",
      articles: [
        "Comment utiliser le ChatBot ?",
        "Quelles questions poser ?",
        "Le ChatBot remplace-t-il un médecin ?",
        "Confidentialité des conversations"
      ]
    },
    {
      icon: <FileText className="h-8 w-8 text-warning" />,
      title: "Dossier Médical",
      description: "Gérer votre dossier médical personnel",
      articles: [
        "Comment remplir mon dossier médical ?",
        "Qui peut voir mon dossier ?",
        "Comment mettre à jour mes allergies ?",
        "Sécurité de mes données médicales"
      ]
    }
  ];

  const quickActions = [
    {
      icon: <Phone className="h-6 w-6" />,
      title: "Urgence Médicale",
      description: "Appelez le 15 (SAMU) en cas d'urgence vitale",
      action: "Appeler le 15",
      urgent: true
    },
    {
      icon: <Mail className="h-6 w-6" />,
      title: "Contactez-nous",
      description: "Notre équipe vous répond sous 24h",
      action: "Envoyer un email",
      link: "/contact"
    },
    {
      icon: <MessageCircle className="h-6 w-6" />,
      title: "ChatBot",
      description: "Posez vos questions à notre assistant médical",
      action: "Démarrer une conversation",
      link: "/chatbot"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Comment pouvons-nous vous aider ?
            </h1>
            <p className="text-xl mb-8 opacity-90">
              Trouvez rapidement des réponses à vos questions
            </p>
            
            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher dans l'aide (ex: comment prendre un rendez-vous ?)"
                className="w-full px-6 py-4 rounded-full text-base-content pl-14 focus:outline-none focus:ring-4 focus:ring-white/30 shadow-xl"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Search className="absolute left-5 top-1/2 transform -translate-y-1/2 h-6 w-6 text-base-content/50" />
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Quick Actions */}
        <div className="max-w-6xl mx-auto mb-12">
          <h2 className="text-2xl font-bold text-center mb-8">Actions Rapides</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {quickActions.map((action, index) => (
              <div 
                key={index}
                className={`card bg-base-100 shadow-xl hover:shadow-2xl transition-all ${
                  action.urgent ? 'border-2 border-error' : ''
                }`}
              >
                <div className="card-body">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${
                    action.urgent ? 'bg-error text-error-content' : 'bg-primary/10 text-primary'
                  }`}>
                    {action.icon}
                  </div>
                  <h3 className={`card-title ${action.urgent ? 'text-error' : ''}`}>
                    {action.title}
                  </h3>
                  <p className="text-base-content/70">{action.description}</p>
                  {action.link ? (
                    <div className="card-actions justify-end mt-4">
                      <a href={action.link} className="btn btn-primary btn-sm">
                        {action.action}
                      </a>
                    </div>
                  ) : (
                    <div className="card-actions justify-end mt-4">
                      <button className={`btn btn-sm ${action.urgent ? 'btn-error' : 'btn-primary'}`}>
                        {action.action}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Help Categories */}
        <div className="max-w-6xl mx-auto">
          <h2 className="text-2xl font-bold text-center mb-8">Catégories d'Aide</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {helpCategories.map((category, index) => (
              <div key={index} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all">
                <div className="card-body">
                  <div className="flex items-center space-x-4 mb-4">
                    <div className="p-3 bg-base-200 rounded-xl">
                      {category.icon}
                    </div>
                    <div>
                      <h3 className="card-title">{category.title}</h3>
                      <p className="text-sm text-base-content/70">{category.description}</p>
                    </div>
                  </div>
                  
                  <div className="divider my-2"></div>
                  
                  <ul className="space-y-2">
                    {category.articles.map((article, idx) => (
                      <li key={idx}>
                        <a 
                          href="#" 
                          className="flex items-start space-x-2 p-2 rounded-lg hover:bg-base-200 transition-colors group"
                        >
                          <CheckCircle className="h-5 w-5 text-success mt-0.5 flex-shrink-0" />
                          <span className="text-base-content/80 group-hover:text-base-content group-hover:font-medium">
                            {article}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Support Hours */}
        <div className="max-w-4xl mx-auto mt-12">
          <div className="card bg-gradient-to-r from-primary to-secondary text-white shadow-xl">
            <div className="card-body text-center">
              <Clock className="h-12 w-12 mx-auto mb-4" />
              <h3 className="card-title justify-center text-2xl">Heures de Support</h3>
              <p className="text-lg opacity-90">
                Notre équipe est disponible du lundi au vendredi de 9h à 18h
              </p>
              <p className="text-sm opacity-75 mt-2">
                Les emails envoyés en dehors de ces horaires recevront une réponse le jour ouvrable suivant
              </p>
            </div>
          </div>
        </div>

        {/* Still Need Help */}
        <div className="max-w-4xl mx-auto mt-12 text-center">
          <div className="card bg-base-100 shadow-xl">
            <div className="card-body">
              <h3 className="card-title justify-center text-2xl mb-4">
                Vous n'avez pas trouvé de réponse ?
              </h3>
              <p className="text-base-content/70 mb-6">
                Notre équipe est là pour vous aider. Contactez-nous et nous vous répondrons dans les plus brefs délais.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a href="/contact" className="btn btn-primary">
                  <Mail className="h-5 w-5 mr-2" />
                  Nous Contacter
                </a>
                <a href="/faq" className="btn btn-outline">
                  <FileText className="h-5 w-5 mr-2" />
                  Voir la FAQ
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpPage;
