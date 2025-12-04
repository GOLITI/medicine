import { useState } from 'react';
import { Mail, Phone, MapPin, Send, CheckCircle, AlertCircle, Clock, MessageSquare } from 'lucide-react';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });
  const [status, setStatus] = useState({ type: '', message: '' });
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setStatus({ type: '', message: '' });

    try {
      // Simuler l'envoi d'email (à remplacer par une vraie API backend)
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // TODO: Intégrer avec un service d'envoi d'email (SendGrid, Mailgun, etc.)
      // Pour le moment, on simule l'envoi vers marcgoliti429@gmail.com
      
      setStatus({
        type: 'success',
        message: 'Votre message a été envoyé avec succès ! Nous vous répondrons dans les 24h.'
      });
      
      // Réinitialiser le formulaire
      setFormData({
        name: '',
        email: '',
        subject: '',
        message: ''
      });
    } catch (error) {
      setStatus({
        type: 'error',
        message: 'Une erreur est survenue. Veuillez réessayer ou nous contacter directement par email.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const contactInfo = [
    {
      icon: <Mail className="h-6 w-6" />,
      title: "Email",
      content: "marcgoliti429@gmail.com",
      description: "Réponse sous 24h",
      link: "mailto:marcgoliti429@gmail.com"
    },
    {
      icon: <Phone className="h-6 w-6" />,
      title: "Téléphone",
      content: "+225 07 XX XX XX XX",
      description: "Lun-Ven: 9h-18h",
      link: "tel:+2250700000000"
    },
    {
      icon: <MapPin className="h-6 w-6" />,
      title: "Adresse",
      content: "Abidjan, Côte d'Ivoire",
      description: "Plateau - Cocody",
      link: null
    },
    {
      icon: <Clock className="h-6 w-6" />,
      title: "Horaires",
      content: "Lundi - Vendredi",
      description: "9h00 - 18h00",
      link: null
    }
  ];

  const subjects = [
    "Question générale",
    "Problème technique",
    "Rendez-vous",
    "Dossier médical",
    "Facturation",
    "Partenariat",
    "Autre"
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-base-200 to-base-300">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Contactez-nous
            </h1>
            <p className="text-xl opacity-90">
              Notre équipe est là pour répondre à toutes vos questions
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Contact Info Cards */}
            <div className="lg:col-span-1 space-y-6">
              <h2 className="text-2xl font-bold mb-6">Informations de Contact</h2>
              
              {contactInfo.map((info, index) => (
                <div key={index} className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all">
                  <div className="card-body">
                    <div className="flex items-start space-x-4">
                      <div className="p-3 bg-primary/10 text-primary rounded-xl">
                        {info.icon}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{info.title}</h3>
                        {info.link ? (
                          <a 
                            href={info.link} 
                            className="text-primary hover:text-primary-focus font-medium"
                          >
                            {info.content}
                          </a>
                        ) : (
                          <p className="font-medium">{info.content}</p>
                        )}
                        <p className="text-sm text-base-content/60 mt-1">{info.description}</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Quick Links */}
              <div className="card bg-gradient-to-br from-primary to-secondary text-white shadow-xl">
                <div className="card-body">
                  <MessageSquare className="h-8 w-8 mb-2" />
                  <h3 className="card-title">Besoin d'aide immédiate ?</h3>
                  <p className="text-sm opacity-90 mb-4">
                    Consultez notre FAQ ou utilisez le ChatBot médical pour des réponses instantanées.
                  </p>
                  <div className="space-y-2">
                    <a href="/faq" className="btn btn-sm btn-outline text-white border-white hover:bg-white hover:text-primary w-full">
                      Voir la FAQ
                    </a>
                    <a href="/chatbot" className="btn btn-sm btn-outline text-white border-white hover:bg-white hover:text-primary w-full">
                      ChatBot Médical
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <div className="card bg-base-100 shadow-xl">
                <div className="card-body">
                  <h2 className="card-title text-2xl mb-6">Envoyez-nous un message</h2>
                  
                  {status.message && (
                    <div className={`alert ${status.type === 'success' ? 'alert-success' : 'alert-error'} mb-6`}>
                      {status.type === 'success' ? (
                        <CheckCircle className="h-6 w-6" />
                      ) : (
                        <AlertCircle className="h-6 w-6" />
                      )}
                      <span>{status.message}</span>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="form-control">
                        <label className="label">
                          <span className="label-text font-semibold">Nom complet *</span>
                        </label>
                        <input
                          type="text"
                          name="name"
                          placeholder="Votre nom"
                          className="input input-bordered w-full"
                          value={formData.name}
                          onChange={handleChange}
                          required
                        />
                      </div>

                      <div className="form-control">
                        <label className="label">
                          <span className="label-text font-semibold">Email *</span>
                        </label>
                        <input
                          type="email"
                          name="email"
                          placeholder="votre.email@exemple.com"
                          className="input input-bordered w-full"
                          value={formData.email}
                          onChange={handleChange}
                          required
                        />
                      </div>
                    </div>

                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-semibold">Sujet *</span>
                      </label>
                      <select
                        name="subject"
                        className="select select-bordered w-full"
                        value={formData.subject}
                        onChange={handleChange}
                        required
                      >
                        <option value="">Sélectionnez un sujet</option>
                        {subjects.map((subject, index) => (
                          <option key={index} value={subject}>{subject}</option>
                        ))}
                      </select>
                    </div>

                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-semibold">Message *</span>
                      </label>
                      <textarea
                        name="message"
                        placeholder="Décrivez votre demande en détail..."
                        className="textarea textarea-bordered h-40 w-full"
                        value={formData.message}
                        onChange={handleChange}
                        required
                      ></textarea>
                      <label className="label">
                        <span className="label-text-alt text-base-content/60">
                          Minimum 10 caractères
                        </span>
                      </label>
                    </div>

                    <div className="form-control">
                      <button 
                        type="submit" 
                        className="btn btn-primary btn-lg w-full"
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <>
                            <span className="loading loading-spinner"></span>
                            Envoi en cours...
                          </>
                        ) : (
                          <>
                            <Send className="h-5 w-5 mr-2" />
                            Envoyer le message
                          </>
                        )}
                      </button>
                    </div>

                    <p className="text-sm text-center text-base-content/60">
                      En soumettant ce formulaire, vous acceptez notre{' '}
                      <a href="/privacy" className="link link-primary">politique de confidentialité</a>
                    </p>
                  </form>
                </div>
              </div>

              {/* Response Time Info */}
              <div className="alert alert-info mt-6">
                <Clock className="h-6 w-6" />
                <div>
                  <h4 className="font-bold">Temps de réponse</h4>
                  <p className="text-sm">
                    Nous nous engageons à répondre à tous les messages dans un délai de 24 heures ouvrables.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
