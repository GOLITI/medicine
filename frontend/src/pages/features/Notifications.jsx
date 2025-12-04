import React, { useEffect, useState } from 'react';
import { notificationsAPI } from '../../services/api';
import LoadingSpinner from '../../components/Common/LoadingSpinner';
import { toast } from 'react-hot-toast';
import { Calendar, Bell, Info, ExternalLink, Search, Filter, CheckCircle, Clock, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const Notifications = () => {
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      try {
        const params = { page, page_size: pageSize };
        if (unreadOnly) params.unread = true;
        if (dateFrom) params.date_from = dateFrom;
        if (dateTo) params.date_to = dateTo;
        if (query) params.q = query;
        if (categoryFilter) params.category = categoryFilter;
        const res = await notificationsAPI.list(params);
        const data = res.data || {};
        setNotifications(data.results || []);
        setTotal(data.count || 0);
      } catch (err) {
        console.error('Failed to load notifications', err);
      } finally {
        setLoading(false);
      }
    };
    fetch();
  }, [page, pageSize, unreadOnly, dateFrom, dateTo, query, categoryFilter]);

  const markRead = async (id) => {
    try {
      await notificationsAPI.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: true } : n));
      try { window.dispatchEvent(new Event('notifications:updated')); } catch (e) { }
    } catch (err) { console.error(err); }
  };

  const markAllRead = async () => {
    const unread = notifications.filter(n => !n.is_read);
    if (unread.length === 0) {
      toast('Aucune notification non lue');
      return;
    }
    if (!window.confirm(`Marquer ${unread.length} notification(s) comme lues ?`)) return;

    try {
      await notificationsAPI.markAllRead();
      setPage(1);
      const res = await notificationsAPI.list({ page: 1, page_size: pageSize });
      const data = res.data || {};
      setNotifications(data.results || []);
      setTotal(data.count || 0);
      toast.success('Toutes les notifications marquées comme lues');
      try { window.dispatchEvent(new Event('notifications:updated')); } catch (e) { }
    } catch (err) {
      console.error('Failed to mark all read', err);
      toast.error('Échec lors du marquage');
    }
  };

  useEffect(() => {
    const t = setTimeout(() => {
      setQuery(searchTerm);
    }, 400);
    return () => clearTimeout(t);
  }, [searchTerm]);

  const getCategoryIcon = (category) => {
    switch(category) {
      case 'appointment': return Calendar;
      case 'system': return Info;
      default: return Bell;
    }
  };

  const getCategoryColor = (category) => {
    switch(category) {
      case 'appointment': return { bg: 'bg-primary/10', text: 'text-primary', border: 'border-primary/30' };
      case 'system': return { bg: 'bg-secondary/10', text: 'text-secondary', border: 'border-secondary/30' };
      default: return { bg: 'bg-base-200', text: 'text-base-content', border: 'border-base-300' };
    }
  };

  const unreadCount = notifications.filter(n => !n.is_read).length;
  const readCount = notifications.filter(n => n.is_read).length;

  const filteredNotifications = notifications.filter(n => {
    if (activeTab === 'unread') return !n.is_read;
    if (activeTab === 'read') return n.is_read;
    return true;
  });

  const tabs = [
    { id: 'all', name: 'Toutes', count: notifications.length, icon: Bell },
    { id: 'unread', name: 'Non lues', count: unreadCount, icon: AlertCircle },
    { id: 'read', name: 'Lues', count: readCount, icon: CheckCircle }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-base-content mb-2">Notifications</h1>
            <p className="text-lg text-base-content/70">Consultez vos alertes et messages</p>
          </div>
          <button onClick={markAllRead} className="btn btn-primary shadow-lg hover:shadow-xl mt-4 sm:mt-0">
            <CheckCircle className="h-5 w-5" />
            Tout marquer comme lu
          </button>
        </div>

        {/* Stats cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-5 border-2 border-primary/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Non lues</p>
                <p className="text-3xl font-bold text-primary">{unreadCount}</p>
              </div>
              <div className="w-12 h-12 bg-primary/20 rounded-xl flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-primary" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-success/10 to-success/5 rounded-2xl p-5 border-2 border-success/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Lues</p>
                <p className="text-3xl font-bold text-success">{readCount}</p>
              </div>
              <div className="w-12 h-12 bg-success/20 rounded-xl flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-success" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 rounded-2xl p-5 border-2 border-secondary/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-base-content/70 font-medium mb-1">Total</p>
                <p className="text-3xl font-bold text-secondary">{total}</p>
              </div>
              <div className="w-12 h-12 bg-secondary/20 rounded-xl flex items-center justify-center">
                <Bell className="h-6 w-6 text-secondary" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs and Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const TabIcon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold
                  transition-all duration-300 border-2
                  ${activeTab === tab.id
                    ? 'bg-primary text-primary-content border-primary shadow-lg'
                    : 'bg-base-100 text-base-content border-base-300 hover:border-primary/50 hover:bg-base-200'
                  }
                `}
              >
                <TabIcon className="h-5 w-5" />
                <span>{tab.name}</span>
                <span className={`
                  badge badge-sm
                  ${activeTab === tab.id ? 'badge-secondary' : 'badge-neutral'}
                `}>
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
        
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center bg-base-200 rounded-xl px-3 py-2 border-2 border-base-300">
            <Search className="h-4 w-4 text-base-content/50 mr-2" />
            <input
              placeholder="Rechercher..."
              value={searchTerm}
              onChange={e => { setSearchTerm(e.target.value); setPage(1); }}
              className="input input-ghost input-sm w-48 bg-transparent border-0 focus:outline-none"
            />
          </div>

          <select value={categoryFilter} onChange={e => { setCategoryFilter(e.target.value); setPage(1); }} className="select select-bordered select-sm rounded-xl">
            <option value="">Toutes catégories</option>
            <option value="appointment">Rendez-vous</option>
            <option value="system">Système</option>
            <option value="other">Autre</option>
          </select>

          <select value={pageSize} onChange={e => { setPageSize(parseInt(e.target.value)); setPage(1); }} className="select select-bordered select-sm rounded-xl">
            <option value={5}>5 par page</option>
            <option value={10}>10 par page</option>
            <option value={20}>20 par page</option>
          </select>
        </div>
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : (
        <div className="space-y-4">
          {filteredNotifications.length === 0 ? (
            <div className="text-center py-20">
              <div className="w-32 h-32 bg-gradient-to-br from-base-200 to-base-300 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                <Bell className="h-16 w-16 text-base-content/40" />
              </div>
              <h3 className="text-2xl font-bold text-base-content mb-3">Aucune notification</h3>
              <p className="text-base-content/70 mb-6 max-w-md mx-auto">
                {activeTab === 'unread' 
                  ? 'Vous n\'avez pas de notifications non lues'
                  : activeTab === 'read'
                  ? 'Vous n\'avez pas de notifications lues'
                  : 'Vous n\'avez pas encore de notifications'}
              </p>
            </div>
          ) : (
            filteredNotifications.map(n => {
              const CategoryIcon = getCategoryIcon(n.category);
              const colors = getCategoryColor(n.category);
              
              return (
                <div 
                  key={n.id} 
                  role="button" 
                  onClick={() => { if (n.appointment_id) navigate(`/appointments/${n.appointment_id}`); }} 
                  className={`card bg-base-100 shadow-xl hover:shadow-2xl transition-all duration-300 border-2 overflow-hidden ${n.is_read ? 'border-base-300' : 'border-primary/30'}`}
                >
                  <div className={`${n.is_read ? 'bg-base-100' : colors.bg} p-6 border-b-2 ${n.is_read ? 'border-base-300' : colors.border}`}>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4">
                        <div className={`w-14 h-14 ${colors.bg} rounded-2xl flex items-center justify-center border-2 ${colors.border}`}>
                          <CategoryIcon className={`h-6 w-6 ${colors.text}`} />
                        </div>
                        <div>
                          <div className="font-bold text-lg text-base-content mb-1">{n.title}</div>
                          <div className="text-xs text-base-content/60 font-medium">
                            {new Date(n.created_at).toLocaleString('fr-FR', { 
                              dateStyle: 'full', 
                              timeStyle: 'short' 
                            })}
                          </div>
                          {!n.is_read && (
                            <div className="inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-semibold bg-primary/10 text-primary border border-primary/30 mt-2">
                              <AlertCircle className="h-3 w-3" />
                              <span>Non lue</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6">
                    <div className="text-sm text-base-content/80 leading-relaxed mb-4">{n.message}</div>
                    <div className="flex items-center justify-end gap-2 pt-4 border-t-2 border-base-300">
                      {!n.is_read && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); markRead(n.id); }} 
                          className="btn btn-sm btn-outline btn-primary"
                        >
                          <CheckCircle className="h-4 w-4" />
                          Marquer lu
                        </button>
                      )}
                      {n.appointment_id && (
                        <button 
                          onClick={(e) => { e.stopPropagation(); navigate(`/appointments/${n.appointment_id}`); }} 
                          className="btn btn-sm btn-primary"
                        >
                          Voir le rendez-vous
                          <ExternalLink className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}

          {/* Pagination */}
          {filteredNotifications.length > 0 && (
            <div className="mt-8 flex items-center justify-between bg-base-100 rounded-2xl p-6 border-2 border-base-300 shadow-lg">
              <div className="text-sm text-base-content/70 font-medium">
                Affichage {Math.min((page - 1) * pageSize + 1, total)} - {Math.min(page * pageSize, total)} sur {total}
              </div>
              <div className="flex items-center gap-2">
                <button 
                  className="btn btn-outline btn-sm rounded-xl" 
                  disabled={page <= 1} 
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                >
                  Précédent
                </button>
                <div className="px-4 py-2 bg-primary/10 rounded-xl font-semibold text-primary">
                  Page {page}
                </div>
                <button 
                  className="btn btn-outline btn-sm rounded-xl" 
                  disabled={page * pageSize >= total} 
                  onClick={() => setPage(p => p + 1)}
                >
                  Suivant
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Notifications;