import { Heart, Target, Users, Award, Shield, Stethoscope, Clock, MapPin } from 'lucide-react';

const AboutPage = () => {
  const stats = [
    { number: "500+", label: "Médecins Partenaires", icon: <Users className="h-8 w-8" /> },
    { number: "10,000+", label: "Patients Satisfaits", icon: <Heart className="h-8 w-8" /> },
    { number: "50,000+", label: "Consultations Réalisées", icon: <Stethoscope className="h-8 w-8" /> },
    { number: "24/7", label: "Support Disponible", icon: <Clock className="h-8 w-8" /> }
  ];

  const values = [
    {
      icon: <Heart className="h-12 w-12" />,
      title: "Santé Accessible",
      description: "Nous croyons que chacun mérite un accès facile et rapide aux soins de santé de qualité, où qu'il soit."
    },
    {
      icon: <Shield className="h-12 w-12" />,
      title: "Sécurité & Confidentialité",
      description: "Vos données médicales sont protégées par les plus hauts standards de sécurité et restent strictement confidentielles."
    },
    {
      icon: <Award className="h-12 w-12" />,
      title: "Excellence Médicale",
      description: "Nous collaborons uniquement avec des médecins certifiés et expérimentés pour garantir des soins de qualité supérieure."
    },
    {
      icon: <Users className="h-12 w-12" />,
      title: "Approche Humaine",
      description: "Au-delà de la technologie, nous plaçons l'humain au cœur de notre mission avec une écoute attentive et bienveillante."
    }
  ];

  const team = [
    {
      name: "Dr. Kouamé Adjoua",
      role: "Directrice Médicale",
      description: "20 ans d'expérience en médecine générale et santé publique"
    },
    {
      name: "Marc Goliti",
      role: "Fondateur & CEO",
      description: "Passionné par l'innovation dans la santé digitale"
    },
    {
      name: "Fatou Diabaté",
      role: "Responsable Relations Médecins",
      description: "Experte en coordination des soins et partenariats médicaux"
    },
    {
      name: "Yao Koffi",
      role: "Directeur Technique",
      description: "Spécialiste en sécurité des données de santé"
    }
  ];

  const milestones = [
    { year: "2023", event: "Lancement de la plateforme Clinia en Côte d'Ivoire" },
    { year: "2024", event: "Partenariat avec 100+ cabinets médicaux à Abidjan" },
    { year: "2024", event: "Intégration du ChatBot médical intelligent" },
    { year: "2025", event: "Extension nationale et 500+ médecins partenaires" }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-5xl md:text-6xl font-bold mb-6">
              À Propos de Clinia
            </h1>
            <p className="text-xl md:text-2xl opacity-90 leading-relaxed">
              Révolutionner l'accès aux soins de santé en Côte d'Ivoire et en Afrique grâce à la technologie et l'innovation
            </p>
          </div>
        </div>
      </div>

      {/* Mission Statement */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="card bg-base-100 shadow-2xl">
            <div className="card-body text-center p-8 md:p-12">
              <Target className="h-16 w-16 text-primary mx-auto mb-6" />
              <h2 className="text-3xl font-bold mb-6">Notre Mission</h2>
              <p className="text-lg text-base-content/80 leading-relaxed">
                Clinia est née d'une conviction simple : la technologie peut et doit faciliter l'accès aux soins de santé. 
                Notre mission est de connecter les patients avec les meilleurs médecins, de simplifier la prise de rendez-vous 
                et d'offrir des outils d'information médicale fiables et accessibles à tous.
              </p>
              <div className="divider my-8"></div>
              <p className="text-lg text-base-content/80 leading-relaxed">
                Nous construisons un écosystème de santé digitale qui place le patient au centre, en garantissant 
                sécurité, confidentialité et excellence médicale à chaque étape du parcours de soins.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">Clinia en Chiffres</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-6xl mx-auto">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="inline-block p-4 bg-white/10 rounded-2xl mb-4">
                  {stat.icon}
                </div>
                <h3 className="text-4xl font-bold mb-2">{stat.number}</h3>
                <p className="text-lg opacity-90">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Nos Valeurs</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {values.map((value, index) => (
              <div key={index} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all">
                <div className="card-body">
                  <div className="text-primary mb-4">{value.icon}</div>
                  <h3 className="card-title text-2xl mb-3">{value.title}</h3>
                  <p className="text-base-content/80 leading-relaxed">{value.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Timeline Section */}
      <div className="bg-base-200 py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-bold text-center mb-12">Notre Parcours</h2>
            <div className="space-y-8">
              {milestones.map((milestone, index) => (
                <div key={index} className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-20 h-20 bg-primary text-white rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                      {milestone.year}
                    </div>
                  </div>
                  <div className="flex-1 card bg-base-100 shadow-lg">
                    <div className="card-body">
                      <p className="text-lg font-medium">{milestone.event}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Team Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Notre Équipe</h2>
          <p className="text-center text-base-content/70 mb-12 max-w-2xl mx-auto">
            Une équipe passionnée de professionnels de la santé et de la technologie, 
            unis pour transformer l'accès aux soins en Afrique
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <div key={index} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all">
                <div className="card-body text-center">
                  <div className="avatar placeholder mb-4">
                    <div className="bg-gradient-to-br from-primary to-secondary text-white rounded-full w-24 h-24 mx-auto">
                      <span className="text-3xl font-bold">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                  </div>
                  <h3 className="font-bold text-lg">{member.name}</h3>
                  <p className="text-primary font-semibold">{member.role}</p>
                  <p className="text-sm text-base-content/70 mt-2">{member.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Location Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <MapPin className="h-16 w-16 mx-auto mb-6" />
            <h2 className="text-3xl font-bold mb-6">Où Nous Trouver</h2>
            <p className="text-xl opacity-90 mb-4">
              Abidjan, Côte d'Ivoire
            </p>
            <p className="text-lg opacity-80">
              Plateau - Cocody | Email: marcgoliti429@gmail.com
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto">
          <div className="card bg-base-100 shadow-2xl">
            <div className="card-body text-center p-8 md:p-12">
              <h2 className="text-3xl font-bold mb-6">Rejoignez Notre Mission</h2>
              <p className="text-lg text-base-content/80 mb-8">
                Que vous soyez patient, médecin ou partenaire, rejoignez-nous pour construire 
                l'avenir de la santé digitale en Afrique
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <a href="/register" className="btn btn-primary btn-lg">
                  Créer un Compte Patient
                </a>
                <a href="/contact" className="btn btn-outline btn-lg">
                  Devenir Médecin Partenaire
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutPage;
