import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import DoctorRating from '../../components/doctor/DoctorRating';
import ReviewsList from '../../components/doctor/ReviewsList';
import DoctorPricingDisplay from '../../components/doctor/DoctorPricingDisplay';
import { doctorAPI } from '../../services/api';
import { 
  Star, 
  MapPin, 
  Phone, 
  Mail, 
  Calendar, 
  Clock, 
  Award, 
  Languages, 
  User, 
  Stethoscope,
  ArrowLeft,
  Shield,
  BadgeCheck,
  DollarSign
} from 'lucide-react';

const DoctorProfile = () => {
  const params = useParams();
  const rawId = params.id || '';
  const id = rawId.split('-')[0];
  const [loading, setLoading] = useState(true);
  const [doctor, setDoctor] = useState(null);

  useEffect(() => {
    const fetchDoctor = async () => {
      setLoading(true);
      try {
        const res = await doctorAPI.getDoctor(id);
        setDoctor(res.data);
      } catch (err) {
        console.error('Failed to load doctor:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchDoctor();
  }, [id]);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <LoadingSpinner size="lg" />
        <p className="mt-4 text-base-content/60">Chargement du profil...</p>
      </div>
    </div>
  );

  if (!doctor) return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="text-center py-12">
        <User className="h-16 w-16 text-base-content/40 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-base-content mb-2">Médecin introuvable</h2>
        <p className="text-base-content/60 mb-6">Le profil demandé n'existe pas ou a été supprimé.</p>
        <Link to="/doctors" className="btn btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Retour aux médecins
        </Link>
      </div>
    </div>
  );

  const formatXOF = (v) => {
    if (v === null || v === undefined) return '—';
    try {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(Number(v));
    } catch (e) {
      return `${v} XOF`;
    }
  };

  const getDisplayLicense = () => {
    const ln = doctor.license_number || '';
    const uname = doctor.user?.username || '';
    const isAuto = ln && uname && ln.startsWith('LIC-') && ln.includes(uname.toUpperCase());
    return ln && !isAuto ? ln : '—';
  };

  const languages = doctor.languages || [];
  const hasLanguages = languages.length > 0;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header avec bouton retour */}
      <div className="mb-8">
        <Link 
          to="/doctors" 
          className="btn btn-ghost btn-sm mb-4 text-base-content/70 hover:text-base-content"
        >
          <ArrowLeft className="h-4 w-4" />
          Retour aux médecins
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar - Informations principales */}
        <div className="lg:col-span-1">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300 sticky top-6">
            {/* Photo de profil */}
            <div className="text-center mb-6">
              <div className="w-32 h-32 bg-gradient-to-br from-primary to-secondary rounded-2xl mx-auto flex items-center justify-center text-white font-bold text-3xl shadow-lg mb-4">
                <User className="h-12 w-12" />
              </div>
              <h1 className="text-2xl font-bold text-base-content">
                Dr. {doctor.user?.first_name} {doctor.user?.last_name}
              </h1>
              <p className="text-base-content/70">{doctor.specialty}</p>
              
              {/* Note du médecin */}
              <div className="mt-3">
                <DoctorRating doctorId={id} showCount={true} />
              </div>
            </div>

            {/* Badge de vérification */}
            {getDisplayLicense() !== '—' && (
              <div className="bg-success/10 border-2 border-success/30 rounded-xl p-3 mb-4">
                <div className="flex items-center gap-2 text-success text-sm">
                  <BadgeCheck className="h-4 w-4" />
                  <span className="font-medium">Médecin vérifié</span>
                </div>
              </div>
            )}

            {/* Actions principales */}
            <div className="space-y-3">
              <Link 
                to={`/doctors/${id}/book`} 
                className="btn btn-primary w-full rounded-xl shadow-lg hover:shadow-xl transition-shadow"
              >
                <Calendar className="h-4 w-4" />
                Prendre rendez-vous
              </Link>
              
              {/* Informations de contact */}
              <div className="bg-base-200 rounded-xl p-4 space-y-3">
                {doctor.user?.phone_number && (
                  <div className="flex items-center gap-3 text-sm">
                    <Phone className="h-4 w-4 text-primary flex-shrink-0" />
                    <span className="text-base-content">{doctor.user.phone_number}</span>
                  </div>
                )}
                
                {doctor.user?.email && (
                  <div className="flex items-center gap-3 text-sm">
                    <Mail className="h-4 w-4 text-primary flex-shrink-0" />
                    <span className="text-base-content">{doctor.user.email}</span>
                  </div>
                )}
                
                {doctor.user?.address && (
                  <div className="flex items-center gap-3 text-sm">
                    <MapPin className="h-4 w-4 text-primary flex-shrink-0" />
                    <span className="text-base-content">{doctor.user.address}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Contenu principal */}
        <div className="lg:col-span-3">
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300 mb-6">
            {/* En-tête avec spécialité et expérience */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
              <div>
                <h2 className="text-3xl font-bold text-base-content mb-2">
                  Dr. {doctor.user?.first_name} {doctor.user?.last_name}
                </h2>
                <div className="flex items-center gap-4 text-base-content/70">
                  <div className="flex items-center gap-2">
                    <Stethoscope className="h-4 w-4" />
                    <span className="font-medium">{doctor.specialty}</span>
                  </div>
                  {doctor.experience_years && (
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      <span>{doctor.experience_years} ans d'expérience</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Grid d'informations */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              {/* Tarif de consultation */}
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-4 border-2 border-primary/20">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                    <Clock className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <div className="text-sm text-base-content/70">Tarif consultation</div>
                    <div className="text-xl font-bold text-primary">{formatXOF(doctor.consultation_fee)}</div>
                  </div>
                </div>
              </div>

              {/* Numéro de licence */}
              {getDisplayLicense() !== '—' && (
                <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-2xl p-4 border-2 border-success/20">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-success/20 rounded-xl flex items-center justify-center">
                      <Shield className="h-6 w-6 text-success" />
                    </div>
                    <div>
                      <div className="text-sm text-base-content/70">Numéro de licence</div>
                      <div className="text-lg font-bold text-success">{getDisplayLicense()}</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Langues parlées */}
              {hasLanguages && (
                <div className="bg-gradient-to-br from-info/10 to-info/5 rounded-2xl p-4 border-2 border-info/20">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-info/20 rounded-xl flex items-center justify-center">
                      <Languages className="h-6 w-6 text-info" />
                    </div>
                    <div>
                      <div className="text-sm text-base-content/70">Langues parlées</div>
                      <div className="text-lg font-bold text-info">{languages.length}</div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Biographie */}
            <div className="mb-6">
              <h3 className="text-xl font-bold text-base-content mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                À propos du docteur
              </h3>
              <div className="bg-base-200 rounded-2xl p-6">
                {doctor.bio ? (
                  <p className="text-base-content leading-relaxed whitespace-pre-line">{doctor.bio}</p>
                ) : (
                  <div className="text-center py-8 text-base-content/60">
                    <User className="h-12 w-12 mx-auto mb-3 opacity-40" />
                    <p>Aucune biographie renseignée pour le moment.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Langues parlées (détail) */}
            {hasLanguages && (
              <div className="mb-6">
                <h3 className="text-xl font-bold text-base-content mb-4 flex items-center gap-2">
                  <Languages className="h-5 w-5 text-primary" />
                  Langues parlées
                </h3>
                <div className="flex flex-wrap gap-2">
                  {languages.map((language, index) => (
                    <span 
                      key={index}
                      className="badge badge-lg badge-outline badge-primary px-4 py-3 text-sm font-medium"
                    >
                      {language}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA Principal */}
            <div className="bg-gradient-to-r from-primary/10 to-secondary/10 rounded-2xl p-6 border-2 border-primary/20">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h3 className="text-xl font-bold text-base-content mb-2">
                    Prendre rendez-vous
                  </h3>
                  <p className="text-base-content/70">
                    Consultez le Dr. {doctor.user?.first_name} {doctor.user?.last_name} pour votre santé
                  </p>
                </div>
                <Link 
                  to={`/doctors/${id}/book`} 
                  className="btn btn-primary btn-lg rounded-xl shadow-lg hover:shadow-xl transition-shadow flex-shrink-0"
                >
                  <Calendar className="h-5 w-5" />
                  Réserver une consultation
                </Link>
              </div>
            </div>
          </div>

          {/* Section Tarifs & Paiements */}
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300 mb-6">
            <h3 className="text-xl font-bold text-base-content mb-4 flex items-center gap-2">
              <DollarSign className="h-5 w-5 text-primary" />
              Tarifs & Paiements
            </h3>
            <DoctorPricingDisplay doctorId={id} />
          </div>

          {/* Section Avis des patients */}
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300 mb-6">
            <h3 className="text-xl font-bold text-base-content mb-4 flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />
              Avis des patients
            </h3>
            <ReviewsList doctorId={id} />
          </div>

          {/* Section disponibilités (optionnelle) */}
          <div className="bg-base-100 rounded-2xl shadow-xl p-6 border-2 border-base-300">
            <h3 className="text-xl font-bold text-base-content mb-4 flex items-center gap-2">
              <Clock className="h-5 w-5 text-primary" />
              Prochaines disponibilités
            </h3>
            <div className="text-center py-8 bg-base-200 rounded-2xl">
              <Calendar className="h-12 w-12 text-base-content/40 mx-auto mb-3" />
              <p className="text-base-content/60 mb-4">
                Consultez les disponibilités du docteur lors de la réservation
              </p>
              <Link 
                to={`/doctors/${id}/book`} 
                className="btn btn-outline btn-sm"
              >
                Voir les créneaux disponibles
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorProfile;