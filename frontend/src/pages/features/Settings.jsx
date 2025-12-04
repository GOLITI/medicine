import React from 'react';

const Settings = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-base-100 rounded-lg shadow p-6">
        <h1 className="text-2xl font-bold mb-4">Paramètres</h1>
        <p className="text-base-content/70">Gérez vos informations personnelles, notifications et préférences.</p>

        <div className="mt-6 space-y-4">
          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold">Profil</h3>
            <p className="text-sm text-base-content/70">Modifier votre nom, email et informations de contact.</p>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold">Notifications</h3>
            <p className="text-sm text-base-content/70">Gérez vos préférences de notification par email/SMS.</p>
          </div>

          <div className="p-4 border rounded-lg">
            <h3 className="font-semibold">Sécurité</h3>
            <p className="text-sm text-base-content/70">Changer le mot de passe et configurer l'authentification.</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
