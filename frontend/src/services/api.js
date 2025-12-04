import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercepteur pour le token JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('access_token') || sessionStorage.getItem('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Intercepteur pour rafraîchir le token
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      const refreshTokenLS = localStorage.getItem('refresh_token');
      const refreshTokenSS = sessionStorage.getItem('refresh_token');
      const refreshToken = refreshTokenLS || refreshTokenSS;
      if (refreshToken) {
        try {
          const response = await axios.post(`${API_BASE_URL}/auth/token/refresh/`, {
            refresh: refreshToken
          });
          const newAccessToken = response.data.access;
          if (refreshTokenSS && !refreshTokenLS) {
            sessionStorage.setItem('access_token', newAccessToken);
          } else {
            localStorage.setItem('access_token', newAccessToken);
          }
          error.config.headers.Authorization = `Bearer ${newAccessToken}`;
          return axios(error.config);
        } catch (refreshError) {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          sessionStorage.removeItem('access_token');
          sessionStorage.removeItem('refresh_token');
          window.location.href = '/auth';
        }
      }
    }
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login/', credentials),
  register: (userData) => api.post('/auth/register/', userData),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.patch('/auth/profile/', data),
  uploadProfilePicture: (file) => {
    const formData = new FormData();
    formData.append('profile_picture', file);
    return api.post('/auth/upload-profile-picture/', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
  deleteProfilePicture: () => api.delete('/auth/delete-profile-picture/'),
};

export const doctorAPI = {
  getDoctors: (params) => api.get('/doctors/', { params }),
  getDoctor: (id) => api.get(`/doctors/${id}/`),
  getAvailability: (doctorId, date) => 
    api.get(`/appointments/doctors/${doctorId}/available-slots/?date=${date}`),
  getSpecialties: () => api.get('/doctors/specialties/'),
  getMyAvailabilities: () => api.get('/doctors/me/availability/'),
  createAvailability: (payload) => api.post('/doctors/me/availability/', payload),
  updateAvailability: (id, payload) => api.put(`/doctors/me/availability/${id}/`, payload),
  patchAvailability: (id, payload) => api.patch(`/doctors/me/availability/${id}/`, payload),
  deleteAvailability: (id) => api.delete(`/doctors/me/availability/${id}/`),
};

export const doctorsAPI = doctorAPI;

export const appointmentAPI = {
  create: (data) => api.post('/appointments/', data),
  getMyAppointments: () => api.get('/appointments/my-appointments/'),
  getAppointments: () => api.get('/appointments/my-appointments/'),
  cancel: (id) => api.post(`/appointments/${id}/cancel/`),
  cancelAppointment: (id) => api.post(`/appointments/${id}/cancel/`),
  confirmAppointment: (id) => api.post(`/appointments/${id}/confirm/`),
  doctorCancelAppointment: (id, data = {}) => api.post(`/appointments/${id}/doctor-cancel/`, data),
  monthlyCount: () => api.get('/appointments/monthly-count/'),
  deleteAppointment: (id) => api.delete(`/appointments/${id}/delete/`),
};

export const appointmentsAPI = appointmentAPI;

export const reviewsAPI = {
  createReview: (appointmentId, data) => api.post(`/appointments/${appointmentId}/review/`, data),
  canReview: (appointmentId) => api.get(`/appointments/${appointmentId}/can-review/`),
  getDoctorReviews: (doctorId) => api.get(`/appointments/doctors/${doctorId}/reviews/`),
  getMyReviews: () => api.get('/appointments/my-reviews/'),
};

export const notificationsAPI = {
  list: (params = {}) => api.get('/appointments/notifications/', { params }),
  markRead: (id) => api.post(`/appointments/notifications/${id}/mark-read/`),
  markAllRead: () => api.post('/appointments/notifications/mark-all-read/')
};

export const chatbotAPI = {
  sendMessage: (data) => api.post('/chatbot/message/', data),
  getHistory: (sessionId) => api.get(`/chatbot/history/${sessionId}/`),
};

export default api;
