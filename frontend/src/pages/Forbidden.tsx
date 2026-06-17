import React from 'react';
import { Link } from 'react-router-dom';

export function Forbidden() {
  return (
    <div className="flex h-screen items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-red-500 mb-4">403</h1>
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">Access Forbidden</h2>
        <p className="text-gray-500 mb-6">You don't have permission to access this page.</p>
        <Link to="/login" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors">
          Return to Login
        </Link>
      </div>
    </div>
  );
}
