# config/test_settings.py
from .settings import *

# Utiliser SQLite en mémoire pour les tests
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': ':memory:',
    }
}

# Désactiver COMPLÈTEMENT le système de migrations
class DisableMigrations:
    def __contains__(self, item):
        return True

    def __getitem__(self, item):
        return None

MIGRATION_MODULES = DisableMigrations()

# ⭐⭐ GARDER les middlewares ESSENTIELS ⭐⭐
MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# Optionnel : désactiver les vérifications système spécifiques
SILENCED_SYSTEM_CHECKS = [
    'admin.E408', 
    'admin.E409', 
    'admin.E410',
    'models.E028',  # Désactiver les vérifications de modèles si nécessaire
]

# Désactiver les passwords hashers pour accélérer les tests
PASSWORD_HASHERS = [
    'django.contrib.auth.hashers.MD5PasswordHasher',
]