// Header.jsx - Version corrigée
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';
import { notificationsAPI } from '../../services/api';
import { Menu, X, Stethoscope, User, Calendar, LogOut, MessageCircle, Search, Bell, ChevronDown, Home, Activity, Clock, CalendarCheck, Grid, Clipboard, Award } from 'lucide-react';

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    let mounted = true;
    const fetchNotifs = async () => {
      try {
        const [listRes, unreadRes] = await Promise.all([
          notificationsAPI.list({ page: 1, page_size: 6 }),
          notificationsAPI.list({ page: 1, page_size: 1, unread: true }),
        ]);
        if (!mounted) return;
        setNotifications(listRes.data?.results || []);
        const unreadCount = unreadRes.data?.count || 0;
        setUnreadCount(unreadCount);
      } catch (e) {
        // ignore
      }
    };
    if (user) fetchNotifs();

    const onNotifsUpdated = () => { if (user) fetchNotifs(); };
    window.addEventListener('notifications:updated', onNotifsUpdated);

    const interval = setInterval(() => { if (user) fetchNotifs(); }, 20000);

    return () => { mounted = false; clearInterval(interval); window.removeEventListener('notifications:updated', onNotifsUpdated); };
  }, [user]);
  const location = useLocation();
  const navigate = useNavigate();

  const navigation = [
    { name: 'Accueil', href: '/', icon: Home },
    { name: 'Médecins', href: '/doctors', icon: Stethoscope },
    { name: 'Rendez-vous', href: '/appointments', icon: Calendar },
    { name: 'Assistant IA', href: '/chatbot', icon: MessageCircle },
  ];
  
  const doctorNav = user && user.user_type === 'doctor' ? [
    { name: 'Dashboard', href: '/doctor/dashboard', icon: Grid },
    { name: 'Gérer RDV', href: '/doctor/appointments', icon: Clipboard },
    { name: 'Disponibilités', href: '/doctor/availability', icon: Clock },
    { name: 'Tarifs', href: '/doctor/pricing', icon: Award },
  ] : [];

  const combinedNavigation = [...navigation, ...doctorNav];

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-base-100/80 backdrop-blur-lg shadow-md border-b border-base-300/50 sticky top-0 z-50 w-full">
      {/* SUPPRIMER le max-w-7xl mx-auto pour que le header prenne toute la largeur */}
      <div className="w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center h-20 w-full">
          {/* Logo area - garder une largeur fixe */}
          <div className="flex items-center space-x-6 min-w-[220px] flex-shrink-0">
            <Link to="/" className="flex items-center space-x-4 group min-w-0">
              <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary rounded-full overflow-hidden flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
                <Stethoscope className="h-6 w-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-bold text-base-content tracking-tight">Clinia</span>
                <span className="text-xs text-base-content/60 -mt-1">Votre santé simplifiée</span>
              </div>
            </Link>
          </div>

          {/* Zone centrale qui s'étend - MODIFICATIONS PRINCIPALES ICI */}
          <div className="flex items-center flex-1 min-w-0 justify-center">
            {/* Navigation - centré si pas d'options médecin, sinon aligné à gauche */}
            <nav className={`hidden lg:flex items-center gap-8 flex-nowrap ${doctorNav.length > 0 ? 'flex-1 pl-8' : ''}`}>
              {combinedNavigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`
                      relative px-4 py-2 rounded-lg flex items-center gap-3 whitespace-nowrap
                      transition-all duration-300 group flex-shrink-0
                      ${active 
                        ? 'text-primary font-semibold' 
                        : 'text-base-content/70 hover:text-base-content hover:bg-base-200'
                      }
                    `}
                  >
                    <Icon className={`flex-shrink-0 h-5 w-5 ${active ? 'text-primary' : 'text-base-content/60'}`} />
                    <span className="text-sm">{item.name}</span>
                    {active && (
                      <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-1 bg-primary rounded-t-full" />
                    )}
                  </Link>
                );
              })}
            </nav>

            {/* Actions utilisateur - maintenant avec margin-left auto pour pousser à droite */}
            <div className="hidden lg:flex items-center space-x-6 ml-auto flex-shrink-0">
              {user ? (
                <>
                  <div className="dropdown dropdown-end">
                    <label tabIndex={0} className="btn btn-ghost btn-circle hover:bg-base-200 transition-colors relative">
                      <div className="indicator">
                        <Bell className="h-5 w-5" />
                        {unreadCount > 0 && (
                          <span className="badge badge-sm badge-primary indicator-item animate-pulse">{unreadCount}</span>
                        )}
                      </div>
                    </label>
                    <div tabIndex={0} className="dropdown-content menu bg-base-100 rounded-2xl z-[1] w-96 shadow-2xl border border-base-300 mt-3">
                      {/* Header */}
                      <div className="px-4 py-3 border-b border-base-300 bg-gradient-to-r from-primary/5 to-secondary/5">
                        <div className="flex items-center justify-between">
                          <h3 className="font-bold text-base text-base-content flex items-center gap-2">
                            <Bell className="h-4 w-4 text-primary" />
                            Notifications
                          </h3>
                          {unreadCount > 0 && (
                            <span className="badge badge-primary badge-sm">{unreadCount} non lue{unreadCount > 1 ? 's' : ''}</span>
                          )}
                        </div>
                      </div>
                      
                      {/* Notifications List */}
                      <div className="max-h-96 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <div className="p-8 text-center">
                            <div className="w-16 h-16 bg-base-200 rounded-full flex items-center justify-center mx-auto mb-3">
                              <Bell className="h-8 w-8 text-base-content/40" />
                            </div>
                            <p className="text-sm text-base-content/70 font-medium">Aucune notification</p>
                            <p className="text-xs text-base-content/50 mt-1">Vous êtes à jour !</p>
                          </div>
                        ) : (
                          notifications.slice(0,6).map(n => (
                            <div
                              key={n.id}
                              onClick={async () => {
                                try {
                                  if (!n.is_read) {
                                    await notificationsAPI.markRead(n.id);
                                    setNotifications(prev => prev.map(p => p.id === n.id ? { ...p, is_read: true } : p));
                                    setUnreadCount(c => Math.max(0, c - 1));
                                  }
                                  if (n.appointment_id) {
                                    navigate(`/appointments/${n.appointment_id}`);
                                  } else {
                                    navigate('/notifications');
                                  }
                                } catch (err) {
                                  try { navigate('/notifications'); } catch (e) { }
                                }
                              }}
                              className={`
                                px-4 py-3 cursor-pointer transition-all duration-200
                                hover:bg-base-200 border-b border-base-200 last:border-b-0
                                ${!n.is_read ? 'bg-primary/5 border-l-4 border-l-primary' : ''}
                              `}
                            >
                              <div className="flex items-start gap-3">
                                {/* Icon based on category */}
                                <div className={`
                                  flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center
                                  ${!n.is_read 
                                    ? 'bg-gradient-to-br from-primary to-secondary' 
                                    : 'bg-base-200'}
                                `}>
                                  {n.category === 'appointment' ? (
                                    <Calendar className={`h-5 w-5 ${!n.is_read ? 'text-white' : 'text-base-content/60'}`} />
                                  ) : (
                                    <Bell className={`h-5 w-5 ${!n.is_read ? 'text-white' : 'text-base-content/60'}`} />
                                  )}
                                </div>
                                
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2 mb-1">
                                    <h4 className="text-sm font-semibold text-base-content truncate">
                                      {n.title}
                                    </h4>
                                    {!n.is_read && (
                                      <div className="flex-shrink-0 w-2 h-2 bg-primary rounded-full animate-pulse"></div>
                                    )}
                                  </div>
                                  
                                  <p className="text-xs text-base-content/70 line-clamp-2 mb-2">
                                    {n.message}
                                  </p>
                                  
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs text-base-content/50 flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {new Date(n.created_at).toLocaleDateString('fr-FR', { 
                                        day: 'numeric',
                                        month: 'short',
                                        hour: '2-digit',
                                        minute: '2-digit'
                                      })}
                                    </span>
                                    
                                    {!n.is_read && (
                                      <button
                                        onClick={async (e) => {
                                          e.stopPropagation();
                                          try {
                                            await notificationsAPI.markRead(n.id);
                                            setNotifications(prev => prev.map(p => p.id === n.id ? { ...p, is_read: true } : p));
                                            setUnreadCount(c => Math.max(0, c - 1));
                                          } catch (err) { }
                                        }}
                                        className="text-xs text-primary hover:text-primary-focus font-medium transition-colors"
                                      >
                                        Marquer lu
                                      </button>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                      
                      {/* Footer */}
                      {notifications.length > 0 && (
                        <div className="px-4 py-3 border-t border-base-300 bg-base-50">
                          <Link 
                            to="/notifications" 
                            className="text-sm text-primary hover:text-primary-focus font-semibold flex items-center justify-center gap-2 transition-colors"
                            onClick={() => { document.activeElement instanceof HTMLElement && document.activeElement.blur(); }}
                          >
                            Voir toutes les notifications
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                            </svg>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="dropdown dropdown-end">
                    <div 
                      tabIndex={0} 
                      role="button" 
                      className="flex items-center space-x-3 px-3 py-2 rounded-xl hover:bg-base-200 transition-colors cursor-pointer"
                    >
                      {/* Avatar avec l'initiale du nom - taille réduite pour cohérence */}
                      <div className="w-12 h-12 bg-gradient-to-br from-primary to-secondary text-white rounded-full overflow-hidden flex items-center justify-center font-semibold shadow-lg">
                        {user.first_name ? user.first_name[0].toUpperCase() : user.username[0].toUpperCase()}
                      </div>
                      <div className="hidden md:block text-left">
                        <div className="text-sm font-semibold text-base-content">
                          {user.first_name || user.username}
                        </div>
                        <div className="text-xs text-base-content/60">
                          {user.user_type === 'doctor' ? 'Médecin' : 'Patient'}
                        </div>
                      </div>
                      <ChevronDown className="h-4 w-4 text-base-content/60" />
                    </div>
                    
                    <ul 
                      tabIndex={0} 
                      className="dropdown-content menu bg-base-100 rounded-2xl z-[1] w-64 p-3 shadow-2xl border border-base-300 mt-2"
                    >
                      <li className="menu-title px-3 py-2">
                        <span className="text-xs font-semibold text-base-content/70">Mon compte</span>
                      </li>
                      <li>
                        <Link 
                          to="/profile" 
                          className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-base-200 transition-colors"
                        >
                          <User className="h-5 w-5 text-primary" />
                          <span className="font-medium">Mon profil</span>
                        </Link>
                      </li>
                      <li>
                        <Link 
                          to="/appointments" 
                          className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-base-200 transition-colors"
                        >
                          <Calendar className="h-5 w-5 text-success" />
                          <span className="font-medium">Mes rendez-vous</span>
                        </Link>
                      </li>
                      <li className="pt-2 mt-2 border-t border-base-300">
                        <button 
                          onClick={handleLogout} 
                          className="flex items-center space-x-3 px-3 py-3 rounded-lg hover:bg-error/10 text-error transition-colors font-medium"
                        >
                          <LogOut className="h-5 w-5" />
                          <span>Déconnexion</span>
                        </button>
                      </li>
                    </ul>
                  </div>
                </>
              ) : (
                <div className="flex items-center space-x-3">
                  <Link 
                    to="/auth" 
                    className="btn btn-ghost hover:bg-base-200 px-6"
                  >
                    Connexion
                  </Link>
                  <Link 
                    to="/auth?tab=register" 
                    className="btn btn-primary px-6 shadow-lg hover:shadow-xl transition-shadow"
                  >
                    Inscription
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile menu button */}
            <div className="lg:hidden ml-auto">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="btn btn-ghost btn-circle hover:bg-base-200"
              >
                {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="lg:hidden border-t border-base-300/50 py-4 animate-in fade-in slide-in-from-top-2 duration-300">
            <div className="space-y-1">
              {combinedNavigation.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`
                      flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors text-sm
                      ${active 
                        ? 'bg-primary/10 text-primary font-semibold' 
                        : 'text-base-content/70 hover:bg-base-200'
                      }
                    `}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="ml-2">{item.name}</span>
                  </Link>
                );
              })}
              
              {user ? (
                <>
                  <div className="pt-4 mt-4 border-t border-base-300/50 space-y-1">
                    <div className="px-4 py-2">
                      <div className="flex items-center space-x-3">
                        {/* Utiliser le même logo que l'application au lieu de l'initiale */}
                        <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
                          <Stethoscope className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <div className="text-sm font-semibold">{user.first_name || user.username}</div>
                          <div className="text-xs text-base-content/60">
                            {user.user_type === 'doctor' ? 'Médecin' : 'Patient'}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <Link
                      to="/profile"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-base-200 transition-colors"
                    >
                      <User className="h-5 w-5 text-primary" />
                      <span>Mon profil</span>
                    </Link>
                    
                    <button
                      onClick={handleLogout}
                      className="flex items-center space-x-3 px-4 py-3 rounded-lg hover:bg-error/10 text-error transition-colors w-full"
                    >
                      <LogOut className="h-5 w-5" />
                      <span>Déconnexion</span>
                    </button>
                  </div>
                </>
              ) : (
                <div className="pt-4 mt-4 border-t border-base-300/50 space-y-2 px-4">
                  <Link
                    to="/auth"
                    onClick={() => setIsMenuOpen(false)}
                    className="btn btn-ghost w-full justify-start"
                  >
                    Connexion
                  </Link>
                  <Link
                    to="/auth?tab=register"
                    onClick={() => setIsMenuOpen(false)}
                    className="btn btn-primary w-full"
                  >
                    Inscription
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;