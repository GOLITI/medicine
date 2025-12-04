import React from 'react';
import { useAuth } from '../../contexts/AuthContext';

const DebugUser = () => {
  const { user, loading } = useAuth();

  if (loading) return <div className="p-6">Loading auth...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-xl font-bold mb-4">Debug Auth</h2>
      <div className="mb-4">
        <strong>User object:</strong>
        <pre className="bg-base-100 p-4 rounded mt-2 overflow-auto">{JSON.stringify(user, null, 2)}</pre>
      </div>
      <div>
        <strong>Tokens (localStorage):</strong>
        <pre className="bg-base-100 p-4 rounded mt-2">access_token: {localStorage.getItem('access_token') ? 'present' : 'missing'}\nrefresh_token: {localStorage.getItem('refresh_token') ? 'present' : 'missing'}</pre>
      </div>
    </div>
  );
};

export default DebugUser;
