# 🏥 Clinia - Plateforme Médicale Intelligente

[![Django](https://img.shields.io/badge/Django-5.2.7-green.svg)](https://www.djangoproject.com/)
[![React](https://img.shields.io/badge/React-19.1.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue.svg)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

**Clinia** est une plateforme web moderne de gestion de rendez-vous médicaux avec intelligence artificielle, développée avec Django REST Framework et React.

## ✨ Fonctionnalités Principales

### 👨‍⚕️ Gestion Médecins
- ✅ Profils médecins détaillés avec spécialités
- ✅ Système d'avis et notations (1-5 étoiles)
- ✅ Gestion des disponibilités récurrentes
- ✅ Tarification flexible par type de consultation
- ✅ Calcul automatique de l'expérience

### 📅 Rendez-vous
- ✅ Prise de rendez-vous en ligne
- ✅ Vérification de disponibilité en temps réel
- ✅ 5 statuts de suivi (programmé, confirmé, complété, annulé, non-honoré)
- ✅ Notifications automatiques (email)
- ✅ Modification et annulation

### 🤖 Assistant IA (Chatbot)
- ✅ Propulsé par **Google Gemini AI**
- ✅ Détection d'intention intelligente
- ✅ Recherche de médecins par spécialité
- ✅ Recommandations personnalisées
- ✅ Interface conversationnelle moderne

### 🔐 Authentification & Sécurité
- ✅ JWT (JSON Web Tokens) avec refresh automatique
- ✅ 3 types d'utilisateurs (patient, médecin, admin)
- ✅ Routes protégées par rôle
- ✅ Gestion de profil complète

### 📊 Dashboard Médecin
- ✅ Statistiques en temps réel
- ✅ Vue d'ensemble de l'activité
- ✅ Gestion des rendez-vous
- ✅ Notifications prioritaires

## 🛠️ Stack Technique

### Backend
- **Framework** : Django 5.2.7 + Django REST Framework
- **Base de données** : MySQL
- **Authentification** : SimpleJWT (JWT Tokens)
- **IA** : Google Gemini 2.0 Flash API
- **Tâches asynchrones** : Celery + Redis
- **Tests** : Django TestCase

### Frontend
- **Framework** : React 19.1.1
- **Langage** : TypeScript 5.x
- **Build Tool** : Vite 7.1.7
- **Styling** : TailwindCSS 4.1.16 + DaisyUI 5.3.9
- **Routing** : React Router v7.9.4
- **HTTP Client** : Axios 1.12.2
- **Date/Time** : Luxon
- **Notifications** : React Hot Toast

## � Documentation API

L'API REST est entièrement documentée avec **Swagger/OpenAPI 3.0** via drf-spectacular.

### Interfaces disponibles

Après avoir lancé le serveur backend :

- **📖 Swagger UI** : [http://localhost:8000/api/docs/](http://localhost:8000/api/docs/)
  - Interface interactive pour tester les endpoints
  - Schémas de requêtes et réponses détaillés
  
- **📄 ReDoc** : [http://localhost:8000/api/redoc/](http://localhost:8000/api/redoc/)
  - Documentation élégante et lisible
  - Vue d'ensemble de l'architecture API

- **🔧 Schéma OpenAPI** : [http://localhost:8000/api/schema/](http://localhost:8000/api/schema/)
  - Schéma JSON brut pour intégrations

### Groupes d'endpoints

- **Authentification** : Inscription, connexion, profils
- **Médecins** : Liste, recherche, disponibilités, avis
- **Rendez-vous** : Création, gestion, créneaux disponibles
- **Chatbot** : Conversations IA avec Gemini
- **Dashboard Médecin** : Statistiques et gestion d'activité

## �📦 Installation

### Prérequis
- Python 3.11+
- Node.js 18+
- MySQL 8.0+
- Redis (pour Celery)

### 1. Cloner le projet
```bash
git clone https://github.com/GOLITI/medicine.git
cd medicine
```

### 2. Backend (Django)

```bash
cd backend

# Créer un environnement virtuel
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Installer les dépendances
pip install -r requirements.txt

# Configurer la base de données MySQL
# Créer une base de données 'medicine_db'

# Variables d'environnement (.env)
# Créer un fichier .env avec:
# SECRET_KEY=votre_secret_key_django
# GEMINI_API_KEY=votre_cle_google_gemini
# EMAIL_HOST_PASSWORD=votre_mot_de_passe_email

# Migrations
python manage.py migrate

# Créer un superutilisateur
python manage.py createsuperuser

# Lancer le serveur
python manage.py runserver
```

### 3. Frontend (React + Vite)

```bash
cd frontend

# Installer les dépendances
npm install

# Variables d'environnement (.env)
# Créer un fichier .env avec:
# VITE_API_URL=http://localhost:8000/api

# Lancer le serveur de développement
npm run dev
```

### 4. Celery (Optionnel - pour les notifications)

```bash
# Dans un terminal séparé
cd backend
celery -A config worker -l info
```

## 🚀 Démarrage Rapide

1. **Backend** → `http://localhost:8000`
2. **Frontend** → `http://localhost:5173`
3. **Admin Django** → `http://localhost:8000/admin`

## 📖 Documentation

Documentation complète disponible dans le dossier `docs/` :

### Backend
- [`MODULE_CHATBOT_SERVICES.md`](docs/MODULE_CHATBOT_SERVICES.md) - Services IA du chatbot
- [`MODULE_AUTHENTIFICATION.md`](docs/MODULE_AUTHENTIFICATION.md) - Système d'authentification
- [`MODULE_RENDEZ_VOUS.md`](docs/MODULE_RENDEZ_VOUS.md) - Gestion des rendez-vous
- [`MODULE_MEDECINS.md`](docs/MODULE_MEDECINS.md) - Profils médecins et disponibilités

### Frontend
- [`FRONTEND_ARCHITECTURE.md`](docs/FRONTEND_ARCHITECTURE.md) - Architecture React/TypeScript
- [`FRONTEND_AUTHENTIFICATION.md`](docs/FRONTEND_AUTHENTIFICATION.md) - AuthContext et routes
- [`FRONTEND_PAGES_MEDECINS.md`](docs/FRONTEND_PAGES_MEDECINS.md) - Recherche médecins
- [`FRONTEND_PAGES_RENDEZ_VOUS.md`](docs/FRONTEND_PAGES_RENDEZ_VOUS.md) - Prise de RDV
- [`FRONTEND_PAGE_CHATBOT.md`](docs/FRONTEND_PAGE_CHATBOT.md) - Assistant IA
- [`FRONTEND_PAGE_PROFIL.md`](docs/FRONTEND_PAGE_PROFIL.md) - Profil utilisateur
- [`FRONTEND_DASHBOARD_MEDECIN.md`](docs/FRONTEND_DASHBOARD_MEDECIN.md) - Dashboard médecin

## 🗂️ Structure du Projet

```
medicine/
├── backend/                    # Backend Django
│   ├── appointment_app/        # App rendez-vous
│   ├── chatbot_app/           # App chatbot IA
│   ├── doctor_app/            # App médecins
│   ├── user_app/              # App utilisateurs
│   ├── config/                # Configuration Django
│   └── requirements.txt       # Dépendances Python
├── frontend/                  # Frontend React
│   ├── src/
│   │   ├── components/        # Composants réutilisables
│   │   ├── contexts/          # Context API (AuthContext)
│   │   ├── pages/             # Pages de l'application
│   │   └── services/          # API services (Axios)
│   ├── package.json           # Dépendances Node.js
│   └── vite.config.ts         # Configuration Vite
├── docs/                      # Documentation détaillée
└── README.md                  # Ce fichier
```

## 🔑 Variables d'Environnement

### Backend (.env)
```env
SECRET_KEY=your_django_secret_key
DEBUG=True
GEMINI_API_KEY=your_google_gemini_api_key
EMAIL_HOST_USER=your_email@gmail.com
EMAIL_HOST_PASSWORD=your_app_password
DATABASE_NAME=medicine_db
DATABASE_USER=root
DATABASE_PASSWORD=your_mysql_password
```

### Frontend (.env)
```env
VITE_API_URL=http://localhost:8000/api
```

## 🧪 Tests

### Backend
```bash
cd backend
python manage.py test
```

### Frontend
```bash
cd frontend
npm run test
```

## 📊 Endpoints API Principaux

### Authentification
- `POST /api/token/` - Obtenir JWT token
- `POST /api/token/refresh/` - Rafraîchir token
- `POST /api/users/register/` - Inscription
- `GET /api/users/profile/` - Profil utilisateur

### Médecins
- `GET /api/doctors/` - Liste des médecins (avec filtres)
- `GET /api/doctors/{id}/` - Détails médecin
- `GET /api/doctors/{id}/availability/?date=YYYY-MM-DD` - Créneaux disponibles

### Rendez-vous
- `POST /api/appointments/` - Créer un rendez-vous
- `GET /api/appointments/` - Liste rendez-vous utilisateur
- `PATCH /api/appointments/{id}/` - Modifier rendez-vous
- `POST /api/appointments/{id}/cancel/` - Annuler rendez-vous

### Chatbot
- `POST /api/chatbot/ask/` - Poser une question à l'IA

### Avis
- `POST /api/reviews/` - Laisser un avis
- `GET /api/reviews/?doctor={id}` - Avis d'un médecin

## 🤝 Contribution

Les contributions sont les bienvenues ! Pour contribuer :

1. Fork le projet
2. Créer une branche (`git checkout -b feature/AmazingFeature`)
3. Commit les changements (`git commit -m 'Add some AmazingFeature'`)
4. Push vers la branche (`git push origin feature/AmazingFeature`)
5. Ouvrir une Pull Request



## 👨‍💻 Auteur

**Marc GOLITI**
- GitHub: [@GOLITI](https://github.com/GOLITI)

## 🙏 Remerciements

- Google Gemini AI pour l'intelligence artificielle
- Django & React communities
- DaisyUI pour les composants UI
- Tous les contributeurs

## 📞 Support

Pour toute question ou problème :
- Ouvrir une [issue](https://github.com/GOLITI/medicine/issues)
- Email: [marcgoliti429@gmail.com]

---

⭐ **Si ce projet vous plaît, n'hésitez pas à lui donner une étoile !** ⭐
