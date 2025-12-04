import { FileText, Scale, AlertTriangle, CheckCircle, UserX, Shield, Ban } from 'lucide-react';

const TermsPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <Scale className="h-16 w-16 mx-auto mb-6" />
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Conditions Générales d'Utilisation
            </h1>
            <p className="text-xl opacity-90">
              Veuillez lire attentivement ces conditions avant d'utiliser Clinia
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-5xl mx-auto">
          {/* Last Updated */}
          <div className="alert alert-info mb-8">
            <FileText className="h-6 w-6" />
            <div>
              <h3 className="font-bold">Dernière mise à jour : 1er novembre 2025</h3>
              <p className="text-sm">Version 1.0 - Applicable à tous les utilisateurs de Clinia</p>
            </div>
          </div>

          {/* Acceptance */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <div className="flex items-center space-x-4 mb-4">
                <CheckCircle className="h-8 w-8 text-primary" />
                <h2 className="card-title text-2xl">1. Acceptation des Conditions</h2>
              </div>
              <p className="text-base-content/80 leading-relaxed mb-4">
                En accédant et en utilisant la plateforme Clinia (ci-après "la Plateforme"), vous acceptez d'être lié 
                par ces Conditions Générales d'Utilisation (CGU). Si vous n'acceptez pas ces conditions, veuillez ne 
                pas utiliser nos services.
              </p>
              <p className="text-base-content/80 leading-relaxed">
                Ces CGU constituent un accord juridiquement contraignant entre vous et Clinia. Nous nous réservons 
                le droit de modifier ces conditions à tout moment. Votre utilisation continue de la Plateforme après 
                de telles modifications constitue votre acceptation des nouvelles conditions.
              </p>
            </div>
          </div>

          {/* Description of Services */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">2. Description des Services</h2>
              
              <p className="text-base-content/80 mb-4">Clinia est une plateforme de santé digitale qui propose :</p>
              
              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    <strong>Recherche de médecins :</strong> Recherche et consultation des profils de médecins certifiés
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    <strong>Prise de rendez-vous :</strong> Réservation en ligne de consultations médicales
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    <strong>Dossier médical :</strong> Gestion sécurisée de vos informations médicales personnelles
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    <strong>ChatBot médical :</strong> Assistant virtuel pour l'information et l'orientation médicale
                  </span>
                </li>
              </ul>

              <div className="divider my-6"></div>

              <div className="alert alert-warning">
                <AlertTriangle className="h-6 w-6" />
                <div>
                  <h4 className="font-bold">Important</h4>
                  <p className="text-sm">
                    Clinia est un outil de mise en relation et d'information. Nous ne pratiquons pas la médecine 
                    et ne fournissons pas de diagnostic, traitement ou conseil médical direct.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* User Accounts */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">3. Comptes Utilisateurs</h2>
              
              <h3 className="font-semibold text-lg mb-3">3.1 Création de Compte</h3>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Vous devez être âgé d'au moins 18 ans ou avoir le consentement d'un parent/tuteur</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Les informations fournies doivent être exactes, complètes et à jour</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Un seul compte par utilisateur est autorisé</span>
                </li>
              </ul>

              <h3 className="font-semibold text-lg mb-3">3.2 Sécurité du Compte</h3>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Vous êtes responsable de la confidentialité de votre mot de passe</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Vous devez nous informer immédiatement de toute utilisation non autorisée</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Vous êtes responsable de toutes les activités effectuées depuis votre compte</span>
                </li>
              </ul>

              <h3 className="font-semibold text-lg mb-3">3.3 Comptes Médecins</h3>
              <p className="text-base-content/80">
                Les médecins doivent fournir une preuve de leurs qualifications et de leur autorisation d'exercer. 
                Nous vérifions tous les médecins avant leur inscription sur la Plateforme.
              </p>
            </div>
          </div>

          {/* Acceptable Use */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <div className="flex items-center space-x-4 mb-4">
                <Shield className="h-8 w-8 text-success" />
                <h2 className="card-title text-2xl">4. Utilisation Acceptable</h2>
              </div>

              <h3 className="font-semibold text-lg mb-3">Vous vous engagez à :</h3>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-success mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Utiliser la Plateforme de manière légale et responsable</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-success mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Respecter les droits des autres utilisateurs et des médecins</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-success mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Fournir des informations exactes et véridiques</span>
                </li>
                <li className="flex items-start space-x-3">
                  <CheckCircle className="h-5 w-5 text-success mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Respecter la confidentialité médicale</span>
                </li>
              </ul>

              <h3 className="font-semibold text-lg mb-3">Il est strictement interdit de :</h3>
              <ul className="space-y-2">
                <li className="flex items-start space-x-3">
                  <Ban className="h-5 w-5 text-error mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Publier du contenu illégal, offensant ou diffamatoire</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Ban className="h-5 w-5 text-error mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Usurper l'identité d'une autre personne</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Ban className="h-5 w-5 text-error mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Tenter d'accéder à des comptes ou données non autorisés</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Ban className="h-5 w-5 text-error mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Utiliser des robots, scripts ou outils automatisés non autorisés</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Ban className="h-5 w-5 text-error mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Perturber ou interrompre le fonctionnement de la Plateforme</span>
                </li>
                <li className="flex items-start space-x-3">
                  <Ban className="h-5 w-5 text-error mt-1 flex-shrink-0" />
                  <span className="text-base-content/80">Utiliser la Plateforme à des fins commerciales non autorisées</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Appointments */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">5. Rendez-vous Médicaux</h2>
              
              <h3 className="font-semibold text-lg mb-3">5.1 Prise de Rendez-vous</h3>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Les rendez-vous sont confirmés sous réserve de disponibilité du médecin</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Vous recevrez une confirmation par email</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Il est de votre responsabilité d'arriver à l'heure</span>
                </li>
              </ul>

              <h3 className="font-semibold text-lg mb-3">5.2 Annulation et Modification</h3>
              <ul className="space-y-2 mb-6">
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Vous pouvez annuler ou modifier un rendez-vous jusqu'à 24h avant</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Les annulations tardives peuvent entraîner des frais</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">Les absences répétées peuvent entraîner une restriction d'accès</span>
                </li>
              </ul>

              <h3 className="font-semibold text-lg mb-3">5.3 Paiement</h3>
              <p className="text-base-content/80">
                Le paiement des consultations se fait directement auprès du cabinet médical. Clinia ne gère pas 
                les transactions financières et n'est pas responsable des litiges de paiement.
              </p>
            </div>
          </div>

          {/* Medical Information */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">6. Informations Médicales</h2>
              
              <div className="alert alert-error mb-6">
                <AlertTriangle className="h-6 w-6" />
                <div>
                  <h4 className="font-bold">Avertissement Important</h4>
                  <p className="text-sm">
                    Les informations fournies par Clinia et le ChatBot sont à titre informatif uniquement et ne 
                    constituent pas un avis médical professionnel, un diagnostic ou un traitement.
                  </p>
                </div>
              </div>

              <ul className="space-y-3">
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    Consultez toujours un médecin qualifié pour tout problème de santé
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    N'ignorez jamais un avis médical professionnel à cause d'informations trouvées sur Clinia
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    En cas d'urgence médicale, appelez immédiatement le 15 (SAMU)
                  </span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">
                    Clinia ne peut être tenu responsable des décisions prises sur la base des informations fournies
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Intellectual Property */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">7. Propriété Intellectuelle</h2>
              <p className="text-base-content/80 mb-4">
                Tous les contenus de la Plateforme (textes, graphiques, logos, images, logiciels) sont la propriété 
                de Clinia ou de ses concédants de licence et sont protégés par les lois sur le droit d'auteur.
              </p>
              <p className="text-base-content/80">
                Vous ne pouvez pas reproduire, distribuer, modifier ou créer des œuvres dérivées sans notre 
                autorisation écrite préalable.
              </p>
            </div>
          </div>

          {/* Limitation of Liability */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">8. Limitation de Responsabilité</h2>
              
              <p className="text-base-content/80 mb-4">
                Clinia s'efforce de fournir des services fiables, mais ne garantit pas :
              </p>

              <ul className="space-y-2 mb-6">
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">L'absence d'interruptions ou d'erreurs</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">L'exactitude ou l'exhaustivité des informations</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-primary mt-1.5">•</span>
                  <span className="text-base-content/80">La qualité des services fournis par les médecins</span>
                </li>
              </ul>

              <div className="bg-warning/10 border border-warning/20 rounded-lg p-4">
                <p className="text-base-content/80 font-semibold">
                  Clinia ne peut être tenu responsable des dommages directs, indirects, accessoires ou 
                  consécutifs résultant de l'utilisation ou de l'impossibilité d'utiliser la Plateforme.
                </p>
              </div>
            </div>
          </div>

          {/* Termination */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <div className="flex items-center space-x-4 mb-4">
                <UserX className="h-8 w-8 text-error" />
                <h2 className="card-title text-2xl">9. Résiliation</h2>
              </div>

              <h3 className="font-semibold text-lg mb-3">9.1 Par Vous</h3>
              <p className="text-base-content/80 mb-6">
                Vous pouvez supprimer votre compte à tout moment via les paramètres de votre profil. 
                La suppression est définitive et irréversible.
              </p>

              <h3 className="font-semibold text-lg mb-3">9.2 Par Clinia</h3>
              <p className="text-base-content/80 mb-4">
                Nous pouvons suspendre ou résilier votre accès immédiatement en cas de :
              </p>
              <ul className="space-y-2">
                <li className="flex items-start space-x-3">
                  <span className="text-error mt-1.5">•</span>
                  <span className="text-base-content/80">Violation de ces CGU</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-error mt-1.5">•</span>
                  <span className="text-base-content/80">Activité frauduleuse ou illégale</span>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-error mt-1.5">•</span>
                  <span className="text-base-content/80">Comportement abusif envers d'autres utilisateurs ou médecins</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Governing Law */}
          <div className="card bg-base-100 shadow-xl mb-8">
            <div className="card-body">
              <h2 className="card-title text-2xl mb-4">10. Droit Applicable et Juridiction</h2>
              <p className="text-base-content/80 mb-4">
                Ces CGU sont régies par les lois de la République de Côte d'Ivoire.
              </p>
              <p className="text-base-content/80">
                Tout litige relatif à ces conditions sera soumis à la compétence exclusive des tribunaux d'Abidjan, 
                Côte d'Ivoire.
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="card bg-gradient-to-br from-primary to-secondary text-white shadow-xl">
            <div className="card-body text-center">
              <FileText className="h-12 w-12 mx-auto mb-4" />
              <h2 className="card-title justify-center text-2xl mb-4">Questions sur ces Conditions ?</h2>
              <p className="text-lg opacity-90 mb-6">
                Pour toute question concernant ces CGU, contactez-nous
              </p>
              <p className="text-lg mb-6">
                <strong>Email :</strong>{' '}
                <a href="mailto:marcgoliti429@gmail.com" className="underline">
                  marcgoliti429@gmail.com
                </a>
              </p>
              <div className="flex flex-wrap justify-center gap-4">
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

export default TermsPage;
