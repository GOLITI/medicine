import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { doctorsAPI, appointmentAPI } from '../../services/api';
import StarRating from '../../components/doctor/StarRating';
import { 
  Search, Filter, MapPin, Star, Clock, Award,
  Calendar, Video, BadgeCheck, TrendingUp, X,
  ChevronDown, Sparkles
} from 'lucide-react';
import LoadingSpinner from '../../components/Common/LoadingSpinner';

const DoctorsPage = () => {
  const [doctors, setDoctors] = useState([]);
  const [specialties, setSpecialties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [monthlyCount, setMonthlyCount] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState('relevance');
  const [filters, setFilters] = useState({
    specialty: '',
    experience: '',
    maxFee: ''
  });
  const [availabilities, setAvailabilities] = useState({}); // { [doctorId]: boolean }

  useEffect(() => {
    loadDoctors();
    loadSpecialties();
    loadMonthlyCount();
  }, []);

  const loadDoctors = async (params = {}) => {
    try {
      const response = await doctorsAPI.getDoctors(params);
      const list = response.data.results || response.data;
      setDoctors(list);
      // fetch availability for the retrieved doctors
      loadAvailabilities(list);
    } catch (error) {
      console.error('Error loading doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSpecialties = async () => {
    try {
      const response = await doctorsAPI.getSpecialties();
      setSpecialties(response.data);
    } catch (error) {
      console.error('Error loading specialties:', error);
    }
  };

  const handleSearch = () => {
    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (filters.specialty) params.specialty = filters.specialty;
    if (filters.experience) params.experience_years = filters.experience;
    if (filters.maxFee) params.consultation_fee__lte = filters.maxFee;
    
    setLoading(true);
    loadDoctors(params);
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setSearchTerm('');
    setFilters({ specialty: '', experience: '', maxFee: '' });
    setLoading(true);
    loadDoctors();
  };

  const loadMonthlyCount = async () => {
    try {
      const res = await appointmentAPI.monthlyCount();
      const count = res.data?.count ?? 0;
      setMonthlyCount(count);
    } catch (err) {
      console.error('Error loading monthly count', err);
      setMonthlyCount(null);
    }
  };

  const loadAvailabilities = async (doctorsList) => {
    if (!doctorsList || doctorsList.length === 0) return;
    const date = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    const results = {};
    await Promise.all(doctorsList.map(async (doc) => {
      try {
        const res = await doctorsAPI.getAvailability(doc.id, date);
        const slots = res.data?.available_slots || [];
        results[doc.id] = slots.length > 0;
      } catch (err) {
        // If endpoint fails, mark as unknown (false)
        results[doc.id] = false;
      }
    }));
    setAvailabilities(results);
  };

  const hasActiveFilters = () => {
    return searchTerm || filters.specialty || filters.experience || filters.maxFee;
  };

  const formatXOF = (v) => {
    if (v === null || v === undefined) return '—';
    try {
      return new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'XOF' }).format(Number(v));
    } catch (e) {
      return `${v} XOF`;
    }
  };

  

  const DoctorCard = ({ doctor }) => {
    const rating = (doctor.average_rating !== undefined && doctor.average_rating !== null) ? doctor.average_rating : null;
    const reviewCount = (doctor.review_count !== undefined && doctor.review_count !== null) ? doctor.review_count : 0;
    const availableToday = availabilities[doctor.id];
    const isPopular = (reviewCount >= 10) || ((rating || 0) >= 4.5);
    
    return (
      <div className="card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 border-base-300 hover:border-primary/30 overflow-hidden group">
        {/* Header avec badge vérifié */}
        <div className="relative bg-gradient-to-br from-primary/5 to-secondary/5 p-6 border-b-2 border-base-300">
          {doctor.is_verified && (
            <div className="absolute top-4 right-4">
              <div className="bg-success text-success-content px-3 py-1 rounded-full text-xs font-semibold flex items-center space-x-1 shadow-lg">
                <BadgeCheck className="h-3 w-3" />
                <span>Vérifié</span>
              </div>
            </div>
          )}
          
          <div className="flex items-start space-x-4">
            <div className="w-20 h-20 bg-gradient-to-br from-primary to-secondary rounded-2xl flex items-center justify-center text-white font-bold text-2xl shadow-lg group-hover:scale-110 transition-transform">
              {doctor.user?.first_name?.[0]}{doctor.user?.last_name?.[0]}
            </div>
            <div className="flex-1">
              <h3 className="font-bold text-base-content text-xl mb-1">
                Dr. {doctor.user?.first_name} {doctor.user?.last_name}
              </h3>
              <p className="text-primary font-semibold mb-2">{doctor.specialty}</p>
              <div className="flex items-center space-x-1 text-base-content/70 text-sm">
                <MapPin className="h-4 w-4 text-error" />
                <span>{doctor.user?.address || 'Localisation non fournie'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4">
          {/* Rating */}
          <div className="flex items-center justify-between pb-4 border-b border-base-300">
            <StarRating 
              rating={doctor.average_rating || 0}
              reviewCount={doctor.review_count || 0}
              showCount={true} 
              size="sm" 
            />
            {isPopular && (
              <div className="badge badge-primary badge-outline">Populaire</div>
            )}
          </div>

          {/* Infos */}
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-base-200 rounded-xl p-3 border border-base-300">
              <div className="flex items-center space-x-2 text-base-content/70 mb-1">
                <Clock className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium">Expérience</span>
              </div>
              <p className="font-bold text-base-content">{(doctor.experience_years || 0) > 0 ? `${doctor.experience_years} ans` : '—'}</p>
            </div>
            
            <div className="bg-base-200 rounded-xl p-3 border border-base-300">
              <div className="flex items-center space-x-2 text-base-content/70 mb-1">
                <Award className="h-4 w-4 text-success" />
                <span className="text-xs font-medium">Tarif</span>
              </div>
              <p className="font-bold text-base-content">{formatXOF(doctor.consultation_fee)}</p>
            </div>
          </div>

          {/* Disponibilités */}
          <div className={`${availableToday === true ? 'bg-success/10 border-success/30' : 'bg-base-200 border-base-300'} rounded-xl p-3 border`}> 
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Calendar className={`h-4 w-4 ${availableToday === true ? 'text-success' : 'text-base-content/60'}`} />
                <span className="text-sm font-medium text-base-content">{availableToday === undefined ? '—' : (availableToday ? "Disponible aujourd'hui" : 'Indisponible')}</span>
              </div>
              <Video className={`h-4 w-4 ${availableToday === true ? 'text-success' : 'text-base-content/60'}`} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <Link to={`/doctors/${doctor.id}-${slugify(doctor.user?.first_name + ' ' + doctor.user?.last_name)}`} title={`Voir le profil de Dr. ${doctor.user?.first_name} ${doctor.user?.last_name}`} className="btn btn-primary flex-1 shadow-lg hover:shadow-xl group">
              <span>Voir le profil</span>
              <ChevronDown className="h-4 w-4 rotate-[-90deg] group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to={`/doctors/${doctor.id}-${slugify(doctor.user?.first_name + ' ' + doctor.user?.last_name)}/book`} title={`Prendre rendez-vous avec Dr. ${doctor.user?.first_name} ${doctor.user?.last_name}`} className="btn btn-outline btn-primary hover:scale-105 transition-transform flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>Prendre RDV</span>
            </Link>
          </div>
        </div>
      </div>
    );
  };

  const slugify = (str = '') => {
    return str.toString().toLowerCase().trim()
      .replace(/\s+/g, '-')           // Replace spaces with -
      .replace(/[^a-z0-9\-]/g, '')    // Remove all non-word chars
      .replace(/\-+/g, '-');          // Replace multiple - with single -
  };

  const formatCompact = (n) => {
    try {
      return new Intl.NumberFormat('fr-FR', { notation: 'compact', compactDisplay: 'short', maximumFractionDigits: 1 }).format(n);
    } catch (e) {
      return String(n);
    }
  };

  const stats = [
    { 
      label: 'Médecins disponibles', 
      value: doctors.length,
      icon: Award,
      color: 'primary'
    },
    { 
      label: 'Spécialités', 
      value: specialties.length,
      icon: Sparkles,
      color: 'secondary'
    },
    { 
      label: 'Consultations ce mois', 
      value: monthlyCount === null ? '—' : formatCompact(monthlyCount),
      icon: TrendingUp,
      color: 'success'
    }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header amélioré */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold text-base-content mb-3">
              Trouvez votre
              <span className="text-primary"> médecin</span>
            </h1>
            <p className="text-lg text-base-content/70">
              Recherchez parmi nos professionnels de santé qualifiés
            </p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <div 
                key={index}
                className={`bg-gradient-to-br from-${stat.color}/10 to-${stat.color}/5 rounded-2xl p-5 border-2 border-${stat.color}/20 hover:shadow-lg transition-shadow`}
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-base-content/70 font-medium mb-1">{stat.label}</p>
                    <p className={`text-3xl font-bold text-${stat.color}`}>{stat.value}</p>
                  </div>
                  <div className={`w-12 h-12 bg-${stat.color}/20 rounded-xl flex items-center justify-center`}>
                    <Icon className={`h-6 w-6 text-${stat.color}`} />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Search Bar Principal */}
      <div className="card bg-gradient-to-br from-base-100 to-base-200 shadow-2xl border-2 border-base-300 p-8 mb-8">
        <div className="flex flex-col lg:flex-row gap-4">
          {/* Search Input */}
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-base-content/40 h-6 w-6" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Rechercher par nom, spécialité, localisation..."
                className="input input-bordered input-lg w-full pl-14 pr-4 shadow-lg border-2 focus:border-primary"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              onClick={handleSearch}
              className="btn btn-primary btn-lg shadow-lg hover:shadow-xl px-8"
            >
              <Search className="h-5 w-5" />
              Rechercher
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`btn btn-outline btn-lg ${hasActiveFilters() ? 'btn-primary' : ''}`}
            >
              <Filter className="h-5 w-5" />
              Filtres
              {hasActiveFilters() && (
                <span className="badge badge-primary badge-sm">!</span>
              )}
            </button>
          </div>
        </div>

        {/* Filtres Avancés (Collapsible) */}
        {showFilters && (
          <div className="mt-6 pt-6 border-t-2 border-base-300 space-y-4 animate-in fade-in slide-in-from-top-2">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-base-content">Filtres avancés</h3>
              {hasActiveFilters() && (
                <button
                  onClick={clearFilters}
                  className="btn btn-ghost btn-sm text-error"
                >
                  <X className="h-4 w-4" />
                  Réinitialiser
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Specialty Filter */}
              <div>
                <label className="label">
                  <span className="label-text font-semibold">Spécialité</span>
                </label>
                <select
                  value={filters.specialty}
                  onChange={(e) => handleFilterChange('specialty', e.target.value)}
                  className="select select-bordered w-full border-2"
                >
                  <option value="">Toutes les spécialités</option>
                  {specialties.map((specialty) => (
                    <option key={specialty} value={specialty}>
                      {specialty}
                    </option>
                  ))}
                </select>
              </div>

              {/* Experience Filter */}
              <div>
                <label className="label">
                  <span className="label-text font-semibold">Expérience minimale</span>
                </label>
                <select
                  value={filters.experience}
                  onChange={(e) => handleFilterChange('experience', e.target.value)}
                  className="select select-bordered w-full border-2"
                >
                  <option value="">Toute expérience</option>
                  <option value="5">5+ ans</option>
                  <option value="10">10+ ans</option>
                  <option value="15">15+ ans</option>
                  <option value="20">20+ ans</option>
                </select>
              </div>

              {/* Max Fee */}
              <div>
                <label className="label">
                  <span className="label-text font-semibold">Tarif max (FCFA)</span>
                </label>
                <input
                  type="number"
                  value={filters.maxFee}
                  onChange={(e) => handleFilterChange('maxFee', e.target.value)}
                  placeholder="Ex: 50000"
                  className="input input-bordered w-full border-2"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleSearch}
                className="btn btn-primary shadow-lg"
              >
                <Filter className="h-5 w-5" />
                Appliquer les filtres
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      {!loading && (
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-base-content">
              {doctors.length} médecin{doctors.length > 1 ? 's' : ''} trouvé{doctors.length > 1 ? 's' : ''}
            </h2>
            {hasActiveFilters() && (
              <p className="text-sm text-base-content/70 mt-1">
                Résultats filtrés
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-3">
            <span className="text-sm text-base-content/70">Trier par:</span>
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="select select-bordered select-sm border-2"
            >
              <option value="relevance">Pertinence</option>
              <option value="rating">Note (décroissant)</option>
              <option value="experience_asc">Expérience (croissant)</option>
              <option value="experience_desc">Expérience (décroissant)</option>
              <option value="price_asc">Tarif (croissant)</option>
              <option value="price_desc">Tarif (décroissant)</option>
            </select>
          </div>
        </div>
      )}

      {/* Results Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center py-20">
          <LoadingSpinner size="lg" />
          <p className="text-base-content/70 mt-4">Chargement des médecins...</p>
        </div>
      ) : (
        <div>
          {doctors.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-32 h-32 bg-gradient-to-br from-base-200 to-base-300 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Search className="h-16 w-16 text-base-content/40" />
              </div>
              <h3 className="text-2xl font-bold text-base-content mb-3">
                Aucun médecin trouvé
              </h3>
              <p className="text-base-content/70 mb-6 max-w-md mx-auto">
                Essayez de modifier vos critères de recherche ou réinitialisez les filtres
              </p>
              <button
                onClick={clearFilters}
                className="btn btn-primary btn-lg shadow-lg"
              >
                <X className="h-5 w-5" />
                Réinitialiser la recherche
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bottom CTA */}
      {doctors.length > 0 && (
        <div className="mt-12 bg-gradient-to-r from-primary to-secondary text-primary-content rounded-3xl p-8 text-center shadow-2xl">
          <h3 className="text-2xl font-bold mb-3">
            Vous ne trouvez pas ce que vous cherchez ?
          </h3>
          <p className="text-primary-content/90 mb-6 max-w-2xl mx-auto">
            Contactez notre équipe pour vous aider à trouver le médecin idéal pour vos besoins
          </p>
          <button className="btn btn-secondary btn-lg shadow-xl">
            Contacter le support
          </button>
        </div>
      )}
    </div>
  );
};

export default DoctorsPage;