import { Shield, Lock, Eye, Database, UserCheck, AlertTriangle, FileText, Mail } from 'lucide-react';

const PrivacyPage = () => {
  const sections = [
    {
      icon: <Database className="h-8 w-8" />,
      title: "1. Données Collectées",
      content: [
        {
          subtitle: "Informations Personnelles",
          items: [
            "Nom, prénom, date de naissance",
            "Adresse email et numéro de téléphone",
            "Adresse postale",
            "Identifiant unique de compte"
          ]
        },
        {
          subtitle: "Données Médicales",
          items: [
            "Groupe sanguin",
            "Allergies connues",
            "Traitements en cours",
            "Historique de consultations",
            "Notes médicales (avec votre consentement)"
          ]
        },
        {
          subtitle: "Données de Navigation",
          items: [
            "Adresse IP et localisation géographique",
            "Type de navigateur et système d'exploitation",
            "Pages visitées et temps passé",
            "Cookies et technologies similaires"
          ]
        }
      ]
    },
    {
      icon: <Eye className="h-8 w-8" />,
      title: "2. Utilisation des Données",
      content: [
        {
          subtitle: "Nous utilisons vos données pour :",
          items: [
            "Créer et gérer votre compte utilisateur",
            "Faciliter la prise de rendez-vous médicaux",
            "Permettre aux médecins d'accéder à votre dossier médical (avec autorisation)",
            "Améliorer nos services et votre expérience utilisateur",
            "Vous envoyer des notifications importantes (rappels de RDV, confirmations)",
            "Assurer la sécurité et prévenir les fraudes",
            "Respecter nos obligations légales et réglementaires"
          ]
        }
      ]
    },
    {
      icon: <UserCheck className="h-8 w-8" />,
      title: "3. Partage des Données",
      content: [
        {
          subtitle: "Vos données sont partagées uniquement avec :",
          items: [
            "Les médecins avec qui vous avez pris rendez-vous (dossier médical)",
            "Nos prestataires de services techniques (hébergement, sécurité) - sous accord de confidentialité",
            "Les autorités légales si requis par la loi"
          ]
        },
        {
          subtitle: "Nous ne partageons JAMAIS :",
          items: [
            "Vos données avec des annonceurs",
            "Vos informations médicales à des fins commerciales",
            "Vos données personnelles sans votre consentement explicite"
          ]
        }
      ]
    },
    {
      icon: <Lock className="h-8 w-8" />,
      title: "4. Sécurité des Données",
      content: [
        {
          subtitle: "Mesures de Protection",
          items: [
            "Cryptage SSL/TLS pour toutes les communications",
            "Serveurs sécurisés avec pare-feu et systèmes de détection d'intrusion",
            "Accès restreint aux données (authentification à deux facteurs)",
            "Sauvegardes régulières et redondantes",
            "Conformité aux normes de sécurité médicales (HIPAA, RGPD)",
            "Audits de sécurité réguliers",
            "Formation du personnel sur la protection des données"
          ]
        }
      ]
    }
  ];

  const rights = [
    {
      icon: <Eye className="h-6 w-6" />,
      title: "Droit d'Accès",
      description: "Vous pouvez demander une copie de toutes les données que nous détenons sur vous"
    },
    {
      icon: <FileText className="h-6 w-6" />,
      title: "Droit de Rectification",
      description: "Vous pouvez corriger toute information inexacte ou incomplète"
    },
    {
      icon: <AlertTriangle className="h-6 w-6" />,
      title: "Droit d'Opposition",
      description: "Vous pouvez vous opposer au traitement de vos données pour certaines finalités"
    },
    {
      icon: <Database className="h-6 w-6" />,
      title: "Droit à la Portabilité",
      description: "Vous pouvez recevoir vos données dans un format structuré et couramment utilisé"
    },
    {
      icon: <Lock className="h-6 w-6" />,
      title: "Droit à l'Oubli",
      description: "Vous pouvez demander la suppression de vos données personnelles"
    },
    {
      icon: <Shield className="h-6 w-6" />,
      title: "Droit de Limitation",
      description: "Vous pouvez demander la limitation du traitement de vos données"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Shield className="h-16 w-16 mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Politique de Confidentialité
            </h1>
            <p className="text-xl opacity-90">
              Votre vie privée et la sécurité de vos données médicales sont notre priorité absolue
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Last Updated */}
          <div className="alert alert-info mb-8">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <div>
              <h3 className="font-bold">Dernière mise à jour : 1er novembre 2025</h3>
              <p className="text-sm">Cette politique s'applique à tous les utilisateurs de Clinia</p>
            </div>
          </div>

          {/* Introduction */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">Introduction</h2>
              <p className="text-base-content/80 leading-relaxed mb-4">
                Clinia s'engage à protéger votre vie privée et à garantir la sécurité de vos données personnelles 
                et médicales. Cette politique de confidentialité explique comment nous collectons, utilisons, 
                stockons et protégeons vos informations.
              </p>
              <p className="text-base-content/80 leading-relaxed">
                En utilisant Clinia, vous acceptez les pratiques décrites dans cette politique. Si vous n'êtes pas 
                d'accord, veuillez ne pas utiliser nos services.
              </p>
            </div>
          </div>

          {/* Main Sections */}
          <div className="space-y-8 mb-8">
            {sections.map((section, index) => (
              <div key={index} className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="p-3 bg-primary/10 text-primary rounded-xl">
                      {section.icon}
                    </div>
                    <h2 className="card-title text-2xl">{section.title}</h2>
                  </div>

                  {section.content.map((subsection, idx) => (
                    <div key={idx} className="mb-6 last:mb-0">
                      <h3 className="font-semibold text-lg mb-3">{subsection.subtitle}</h3>
                      <ul className="space-y-2">
                        {subsection.items.map((item, itemIdx) => (
                          <li key={itemIdx} className="flex items-start space-x-3">
                            <span className="text-primary mt-1.5">•</span>
                            <span className="text-base-content/80">{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Data Retention */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <div className="flex items-center space-x-4 mb-4">
                <div className="p-3 bg-warning/10 text-warning rounded-xl">
                  <Database className="h-8 w-8" />
                </div>
                <h2 className="card-title text-2xl">5. Conservation des Données</h2>
              </div>
              
              <div className="space-y-4">
                <p className="text-base-content/80">
                  Nous conservons vos données uniquement aussi longtemps que nécessaire :
                </p>
                
                <div className="bg-base-200 rounded-lg p-4 space-y-3">
                  <div>
                    <strong className="text-base-content">Compte actif :</strong>
                    <span className="text-base-content/70"> Tant que votre compte est actif</span>
                  </div>
                  <div>
                    <strong className="text-base-content">Dossier médical :</strong>
                    <span className="text-base-content/70"> 10 ans après la dernière consultation (obligation légale)</span>
                  </div>
                  <div>
                    <strong className="text-base-content">Données de facturation :</strong>
                    <span className="text-base-content/70"> 7 ans (obligation comptable)</span>
                  </div>
                  <div>
                    <strong className="text-base-content">Compte supprimé :</strong>
                    <span className="text-base-content/70"> Suppression immédiate sauf obligations légales</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Your Rights */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-6">6. Vos Droits</h2>
              <p className="text-base-content/80 mb-6">
                Conformément au RGPD et aux lois ivoiriennes sur la protection des données, vous disposez des droits suivants :
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {rights.map((right, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 bg-base-200 rounded-lg">
                    <div className="text-primary flex-shrink-0">
                      {right.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{right.title}</h3>
                      <p className="text-sm text-base-content/70">{right.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="divider my-6"></div>

              <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
                <p className="text-base-content/80">
                  <strong>Pour exercer ces droits :</strong> Contactez-nous à{' '}
                  <a href="mailto:marcgoliti429@gmail.com" className="link link-primary font-semibold">
                    marcgoliti429@gmail.com
                  </a>
                  {' '}avec une preuve d'identité. Nous répondrons dans un délai de 30 jours maximum.
                </p>
              </div>
            </div>
          </div>

          {/* International Transfer */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">7. Transferts Internationaux</h2>
              <p className="text-base-content/80 mb-4">
                Vos données sont stockées principalement en Côte d'Ivoire. Certains services techniques 
                (hébergement, sécurité) peuvent nécessiter des transferts vers l'Union Européenne ou les États-Unis.
              </p>
              <p className="text-base-content/80">
                Dans tous les cas, nous nous assurons que ces transferts respectent les normes de protection 
                des données applicables et que vos données bénéficient d'un niveau de protection adéquat.
              </p>
            </div>
          </div>

          {/* Children Privacy */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">8. Protection des Mineurs</h2>
              <p className="text-base-content/80 mb-4">
                Clinia est accessible aux mineurs uniquement avec le consentement de leurs parents ou tuteurs légaux.
              </p>
              <p className="text-base-content/80">
                Pour les utilisateurs de moins de 18 ans, les parents/tuteurs doivent créer et gérer le compte. 
                Nous ne collectons pas sciemment de données personnelles de mineurs sans ce consentement.
              </p>
            </div>
          </div>

          {/* Changes to Policy */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">9. Modifications de cette Politique</h2>
              <p className="text-base-content/80 mb-4">
                Nous pouvons modifier cette politique de confidentialité pour refléter les changements dans nos 
                pratiques ou pour des raisons légales ou réglementaires.
              </p>
              <p className="text-base-content/80">
                En cas de modification importante, nous vous en informerons par email ou via une notification 
                sur la plateforme. Nous vous encourageons à consulter régulièrement cette page.
              </p>
            </div>
          </div>

          {/* Contact Section */}
          <div className="card bg-gradient-to-br from-primary to-secondary text-white shadow-xl">
            <div className="card-body">
              <Mail className="h-12 w-12 mx-auto mb-4" />
              <h2 className="card-title justify-center text-2xl mb-4">Questions ou Préoccupations ?</h2>
              <p className="text-center text-lg opacity-90 mb-6">
                Si vous avez des questions sur cette politique ou sur la gestion de vos données, 
                notre équipe est là pour vous aider
              </p>
              
              <div className="text-center space-y-2 mb-6">
                <p className="text-lg">
                  <strong>Email :</strong>{' '}
                  <a href="mailto:marcgoliti429@gmail.com" className="underline">
                    marcgoliti429@gmail.com
                  </a>
                </p>
                <p className="text-lg">
                  <strong>Délégué à la Protection des Données (DPO)</strong>
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-4">
                <a href="/contact" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                  Nous Contacter
                </a>
                <a href="/cookies" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                  Politique de Cookies
                </a>
                <a href="/terms" className="btn btn-outline text-white border-white hover:bg-white hover:text-primary">
                  Conditions d'Utilisation
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PrivacyPage;
