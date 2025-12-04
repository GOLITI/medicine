import { Cookie, Shield, Eye, Trash2, Settings, CheckCircle } from 'lucide-react';

const CookiesPage = () => {
  const cookieTypes = [
    {
      title: "Cookies Essentiels",
      required: true,
      description: "Ces cookies sont nécessaires au fonctionnement du site et ne peuvent pas être désactivés.",
      examples: [
        "Authentification et session utilisateur",
        "Préférences de langue",
        "Sécurité et protection CSRF",
        "Panier de rendez-vous"
      ]
    },
    {
      title: "Cookies de Performance",
      required: false,
      description: "Ces cookies nous aident à comprendre comment les visiteurs utilisent notre site.",
      examples: [
        "Google Analytics",
        "Mesure du temps de chargement",
        "Statistiques de navigation",
        "Pages les plus visitées"
      ]
    },
    {
      title: "Cookies Fonctionnels",
      required: false,
      description: "Ces cookies permettent d'améliorer votre expérience utilisateur.",
      examples: [
        "Préférences d'affichage",
        "Historique de recherche",
        "Médecins favoris",
        "Paramètres personnalisés"
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Cookie className="h-16 w-16 mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Politique de Cookies
            </h1>
            <p className="text-xl opacity-90">
              Comment nous utilisons les cookies pour améliorer votre expérience
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          {/* Introduction */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">Qu'est-ce qu'un cookie ?</h2>
              <p className="text-base-content/80 leading-relaxed mb-4">
                Un cookie est un petit fichier texte stocké sur votre appareil lorsque vous visitez un site web. 
                Les cookies permettent au site de se souvenir de vos actions et préférences sur une période donnée, 
                afin que vous n'ayez pas à les ressaisir à chaque visite.
              </p>
              <p className="text-base-content/80 leading-relaxed">
                Nous utilisons les cookies pour améliorer votre expérience sur Clinia, garantir la sécurité de votre 
                compte et comprendre comment vous utilisez nos services.
              </p>
            </div>
          </div>

          {/* Last Updated */}
          <div className="alert alert-info mb-8">
            <CheckCircle className="h-6 w-6" />
            <span>
              <strong>Dernière mise à jour :</strong> 1er novembre 2025
            </span>
          </div>

          {/* Cookie Types */}
          <div className="space-y-6 mb-8">
            <h2 className="text-2xl font-bold">Types de Cookies Utilisés</h2>
            
            {cookieTypes.map((type, index) => (
              <div key={index} className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="card-title text-xl">{type.title}</h3>
                    {type.required ? (
                      <span className="badge badge-error">Obligatoire</span>
                    ) : (
                      <span className="badge badge-success">Optionnel</span>
                    )}
                  </div>
                  
                  <p className="text-base-content/80 mb-4">{type.description}</p>
                  
                  <div className="bg-base-200 rounded-lg p-4">
                    <h4 className="font-semibold mb-2">Exemples :</h4>
                    <ul className="space-y-2">
                      {type.examples.map((example, idx) => (
                        <li key={idx} className="flex items-start space-x-2">
                          <span className="text-primary mt-1">•</span>
                          <span className="text-base-content/70">{example}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Cookie Management */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <div className="flex items-center space-x-3 mb-4">
                <Settings className="h-8 w-8 text-primary" />
                <h2 className="card-title text-2xl">Gestion des Cookies</h2>
              </div>
              
              <p className="text-base-content/80 mb-4">
                Vous pouvez contrôler et gérer les cookies de plusieurs façons :
              </p>

              <div className="space-y-4">
                <div className="flex items-start space-x-4 p-4 bg-base-200 rounded-lg">
                  <Eye className="h-6 w-6 text-primary flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-2">Paramètres du Navigateur</h4>
                    <p className="text-sm text-base-content/70">
                      La plupart des navigateurs vous permettent de voir quels cookies sont stockés et de les supprimer 
                      individuellement ou tous en une fois. Consultez l'aide de votre navigateur pour plus d'informations.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-base-200 rounded-lg">
                  <Trash2 className="h-6 w-6 text-error flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-2">Suppression des Cookies</h4>
                    <p className="text-sm text-base-content/70">
                      Vous pouvez supprimer tous les cookies déjà stockés sur votre ordinateur. Attention : cela peut 
                      entraîner la suppression de vos préférences et nécessiter une nouvelle connexion.
                    </p>
                  </div>
                </div>

                <div className="flex items-start space-x-4 p-4 bg-base-200 rounded-lg">
                  <Shield className="h-6 w-6 text-success flex-shrink-0 mt-1" />
                  <div>
                    <h4 className="font-semibold mb-2">Blocage des Cookies</h4>
                    <p className="text-sm text-base-content/70">
                      Vous pouvez configurer votre navigateur pour bloquer tous les cookies ou seulement certains types. 
                      Notez que certaines fonctionnalités du site peuvent ne plus fonctionner correctement.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Browser Instructions */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">Instructions par Navigateur</h2>
              
              <div className="overflow-x-auto">
                <table className="table">
                  <thead>
                    <tr>
                      <th>Navigateur</th>
                      <th>Lien d'Aide</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="font-semibold">Google Chrome</td>
                      <td>
                        <a 
                          href="https://support.google.com/chrome/answer/95647" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="link link-primary"
                        >
                          Gérer les cookies dans Chrome
                        </a>
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold">Mozilla Firefox</td>
                      <td>
                        <a 
                          href="https://support.mozilla.org/fr/kb/activer-desactiver-cookies" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="link link-primary"
                        >
                          Gérer les cookies dans Firefox
                        </a>
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold">Safari</td>
                      <td>
                        <a 
                          href="https://support.apple.com/fr-fr/guide/safari/sfri11471/mac" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="link link-primary"
                        >
                          Gérer les cookies dans Safari
                        </a>
                      </td>
                    </tr>
                    <tr>
                      <td className="font-semibold">Microsoft Edge</td>
                      <td>
                        <a 
                          href="https://support.microsoft.com/fr-fr/microsoft-edge/supprimer-les-cookies-dans-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09" 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="link link-primary"
                        >
                          Gérer les cookies dans Edge
                        </a>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Third-Party Cookies */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">Cookies Tiers</h2>
              <p className="text-base-content/80 mb-4">
                Nous utilisons certains services tiers qui peuvent déposer leurs propres cookies :
              </p>
              
              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <span className="text-primary font-bold">•</span>
                  <div>
                    <strong>Google Analytics :</strong> Pour analyser l'utilisation du site et améliorer nos services. 
                    <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="link link-primary ml-1">
                      Politique de confidentialité Google
                    </a>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Impact Notice */}
          <div className="alert alert-warning mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div>
              <h3 className="font-bold">Impact du Blocage des Cookies</h3>
              <p className="text-sm">
                Si vous bloquez ou supprimez les cookies, certaines fonctionnalités du site peuvent ne pas fonctionner 
                correctement, notamment la connexion, la prise de rendez-vous et la sauvegarde de vos préférences.
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="card bg-gradient-to-br from-primary to-secondary text-white shadow-xl">
            <div className="card-body text-center">
              <h2 className="card-title justify-center text-2xl mb-4">Questions sur les Cookies ?</h2>
              <p className="text-lg opacity-90 mb-6">
                Si vous avez des questions concernant notre utilisation des cookies, 
                n'hésitez pas à nous contacter
              </p>
              <div className="flex justify-center gap-4">
                <a href="/contact" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                  Nous Contacter
                </a>
                <a href="/privacy" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                  Politique de Confidentialité
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CookiesPage;
