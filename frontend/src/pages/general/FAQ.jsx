import { useState } from 'react';
import { Search, ChevronDown, HelpCircle, Calendar, Users, Shield, CreditCard, MessageCircle } from 'lucide-react';

const FAQPage = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [expandedQuestion, setExpandedQuestion] = useState(null);

  const categories = [
    { id: 'all', name: 'Toutes', icon: <HelpCircle className="h-5 w-5" /> },
    { id: 'appointments', name: 'Rendez-vous', icon: <Calendar className="h-5 w-5" /> },
    { id: 'doctors', name: 'Médecins', icon: <Users className="h-5 w-5" /> },
    { id: 'security', name: 'Sécurité', icon: <Shield className="h-5 w-5" /> },
    { id: 'billing', name: 'Facturation', icon: <CreditCard className="h-5 w-5" /> },
    { id: 'chatbot', name: 'ChatBot', icon: <MessageCircle className="h-5 w-5" /> }
  ];

  const faqData = [
    {
      category: 'appointments',
      question: "Comment prendre un rendez-vous avec un médecin ?",
      answer: "Pour prendre un rendez-vous : 1) Connectez-vous à votre compte, 2) Cliquez sur 'Médecins' dans le menu, 3) Recherchez un médecin par spécialité ou nom, 4) Consultez ses disponibilités, 5) Sélectionnez un créneau horaire et confirmez votre rendez-vous. Vous recevrez une confirmation par email."
    },
    {
      category: 'appointments',
      question: "Puis-je annuler ou modifier un rendez-vous ?",
      answer: "Oui, vous pouvez annuler ou modifier un rendez-vous jusqu'à 24h avant l'heure prévue. Allez dans 'Mes rendez-vous', sélectionnez le rendez-vous concerné et choisissez l'option 'Modifier' ou 'Annuler'. Une annulation tardive (moins de 24h) peut entraîner des frais."
    },
    {
      category: 'appointments',
      question: "Que faire si je suis en retard à mon rendez-vous ?",
      answer: "Si vous êtes en retard, contactez immédiatement le cabinet médical par téléphone. Le médecin fera son possible pour vous recevoir, mais si le retard est trop important, le rendez-vous pourrait être annulé ou reporté. Nous vous recommandons d'arriver 10 minutes en avance."
    },
    {
      category: 'appointments',
      question: "Comment recevoir un rappel de rendez-vous ?",
      answer: "Vous recevez automatiquement des rappels par email 24h avant votre rendez-vous. Assurez-vous que votre adresse email est à jour dans votre profil et vérifiez vos spams si vous ne recevez pas les notifications."
    },
    {
      category: 'doctors',
      question: "Comment choisir le bon médecin ?",
      answer: "Pour choisir un médecin : consultez sa spécialité, lisez les avis des patients, vérifiez ses horaires de disponibilité et sa localisation. Vous pouvez aussi utiliser notre ChatBot médical pour obtenir des recommandations basées sur vos symptômes."
    },
    {
      category: 'doctors',
      question: "Comment laisser un avis sur un médecin ?",
      answer: "Après votre consultation, vous recevrez un email vous invitant à laisser un avis. Vous pouvez également aller dans 'Mes rendez-vous', sélectionner une consultation passée et cliquer sur 'Laisser un avis'. Votre avis doit respecter notre charte de modération."
    },
    {
      category: 'doctors',
      question: "Les médecins sont-ils vérifiés ?",
      answer: "Oui, tous les médecins sur notre plateforme sont vérifiés. Nous vérifions leurs diplômes, leur inscription à l'Ordre des Médecins et leur autorisation d'exercer. Cela garantit que vous consultez des professionnels qualifiés et certifiés."
    },
    {
      category: 'doctors',
      question: "Puis-je contacter directement un médecin ?",
      answer: "Les coordonnées complètes du médecin vous sont communiquées après la confirmation de votre rendez-vous. Vous pouvez également utiliser la messagerie interne pour poser des questions non urgentes au cabinet."
    },
    {
      category: 'security',
      question: "Mes données médicales sont-elles sécurisées ?",
      answer: "Oui, vos données sont hautement sécurisées. Nous utilisons un cryptage SSL/TLS pour toutes les communications, vos données sont stockées sur des serveurs sécurisés conformes aux normes médicales, et seuls vous et vos médecins autorisés peuvent accéder à votre dossier médical."
    },
    {
      category: 'security',
      question: "Qui peut voir mon dossier médical ?",
      answer: "Votre dossier médical est strictement confidentiel. Seuls vous et les médecins avec qui vous avez pris rendez-vous peuvent y accéder. Aucune donnée n'est partagée avec des tiers sans votre consentement explicite."
    },
    {
      category: 'security',
      question: "Comment modifier mon mot de passe ?",
      answer: "Pour modifier votre mot de passe : 1) Allez dans 'Mon profil', 2) Cliquez sur l'onglet 'Sécurité', 3) Entrez votre mot de passe actuel et votre nouveau mot de passe, 4) Confirmez. Utilisez un mot de passe fort avec au moins 8 caractères, incluant majuscules, minuscules, chiffres et symboles."
    },
    {
      category: 'security',
      question: "Puis-je supprimer mon compte ?",
      answer: "Oui, vous pouvez supprimer votre compte à tout moment dans 'Mon profil' > 'Sécurité' > 'Supprimer mon compte'. Attention : cette action est irréversible et toutes vos données seront définitivement supprimées, y compris votre historique de consultations."
    },
    {
      category: 'billing',
      question: "Comment sont gérés les paiements ?",
      answer: "Les paiements se font directement auprès du cabinet médical selon leurs modalités (espèces, carte bancaire, mobile money). Notre plateforme ne gère pas les transactions financières pour garantir votre sécurité et respecter la réglementation médicale."
    },
    {
      category: 'billing',
      question: "Y a-t-il des frais pour utiliser la plateforme ?",
      answer: "Non, l'utilisation de notre plateforme est entièrement gratuite pour les patients. Vous ne payez que les honoraires du médecin pour la consultation, selon ses tarifs habituels. Il n'y a aucun frais caché."
    },
    {
      category: 'billing',
      question: "Puis-je obtenir une facture pour ma mutuelle ?",
      answer: "Oui, demandez une facture directement au médecin après votre consultation. La facture contiendra tous les détails nécessaires pour votre remboursement par votre mutuelle ou assurance santé."
    },
    {
      category: 'chatbot',
      question: "Comment fonctionne le ChatBot médical ?",
      answer: "Notre ChatBot utilise l'intelligence artificielle pour répondre à vos questions médicales générales, vous aider à comprendre vos symptômes et vous orienter vers le bon spécialiste. Il est disponible 24h/24 et 7j/7."
    },
    {
      category: 'chatbot',
      question: "Le ChatBot remplace-t-il une consultation médicale ?",
      answer: "Non, le ChatBot est un outil d'information et d'orientation. Il ne remplace en aucun cas une consultation avec un médecin qualifié. En cas de symptômes graves ou d'urgence, contactez immédiatement le 15 (SAMU) ou rendez-vous aux urgences."
    },
    {
      category: 'chatbot',
      question: "Mes conversations avec le ChatBot sont-elles confidentielles ?",
      answer: "Oui, toutes vos conversations avec le ChatBot sont strictement confidentielles et sécurisées. Elles sont stockées de manière cryptée et ne sont pas partagées avec des tiers. Vous pouvez supprimer votre historique à tout moment."
    },
    {
      category: 'chatbot',
      question: "Dans quelles langues le ChatBot fonctionne-t-il ?",
      answer: "Le ChatBot fonctionne actuellement en français. Nous travaillons à ajouter d'autres langues pour mieux servir tous nos utilisateurs en Côte d'Ivoire et en Afrique."
    }
  ];

  const filteredFAQ = faqData.filter(item => {
    const matchesCategory = activeCategory === 'all' || item.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const toggleQuestion = (index) => {
    setExpandedQuestion(expandedQuestion === index ? null : index);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Questions Fréquentes (FAQ)
            </h1>
            <p className="text-xl opacity-90 mb-8">
              Trouvez rapidement des réponses à vos questions
            </p>
            
            {/* Search Bar */}
            <div className="relative">
              <input
                type="text"
                placeholder="Rechercher une question..."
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
        <div className="max-w-5xl mx-auto">
          {/* Category Filters */}
          <div className="flex flex-wrap justify-center gap-3 mb-12">
            {categories.map((category) => (
              <button
                key={category.id}
                onClick={() => setActiveCategory(category.id)}
                className={`btn ${
                  activeCategory === category.id 
                    ? 'btn-primary' 
                    : 'btn-outline'
                } gap-2`}
              >
                {category.icon}
                {category.name}
              </button>
            ))}
          </div>

          {/* FAQ Results Count */}
          <div className="text-center mb-8">
            <p className="text-base-content/70">
              {filteredFAQ.length} {filteredFAQ.length > 1 ? 'questions trouvées' : 'question trouvée'}
            </p>
          </div>

          {/* FAQ List */}
          <div className="space-y-4">
            {filteredFAQ.length > 0 ? (
              filteredFAQ.map((item, index) => (
                <div 
                  key={index} 
                  className="card bg-base-100 shadow-lg hover:shadow-xl transition-all"
                >
                  <div 
                    className="card-body cursor-pointer"
                    onClick={() => toggleQuestion(index)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="badge badge-primary badge-sm">
                            {categories.find(c => c.id === item.category)?.name}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-base-content">
                          {item.question}
                        </h3>
                      </div>
                      <ChevronDown 
                        className={`h-6 w-6 text-base-content/50 transition-transform flex-shrink-0 ml-4 ${
                          expandedQuestion === index ? 'rotate-180' : ''
                        }`}
                      />
                    </div>
                    
                    {expandedQuestion === index && (
                      <div className="mt-4 pt-4 border-t border-base-300">
                        <p className="text-base-content/80 leading-relaxed">
                          {item.answer}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <HelpCircle className="h-16 w-16 text-base-content/30 mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Aucune question trouvée</h3>
                <p className="text-base-content/60">
                  Essayez de modifier votre recherche ou sélectionnez une autre catégorie
                </p>
              </div>
            )}
          </div>

          {/* Still Need Help */}
          <div className="mt-12">
            <div className="card bg-gradient-to-br from-primary to-secondary text-white shadow-xl">
              <div className="card-body text-center">
                <h3 className="card-title justify-center text-2xl mb-4">
                  Vous n'avez pas trouvé de réponse ?
                </h3>
                <p className="text-lg opacity-90 mb-6">
                  Notre équipe est là pour vous aider
                </p>
                <div className="flex flex-wrap justify-center gap-4">
                  <a href="/contact" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                    Nous Contacter
                  </a>
                  <a href="/help" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                    Centre d'Aide
                  </a>
                  <a href="/chatbot" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                    ChatBot Médical
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FAQPage;
