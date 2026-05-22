import React, { useState } from 'react';
import { Activity, ShieldAlert } from 'lucide-react';

export default function LoginPage({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (username === 'admin' && password === '1234') {
      setError('');
      onLogin(true);
    } else {
      setError('Invalid username or password. Please use admin / 1234.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-6 bg-white p-8 rounded-lg shadow-sm border border-gray-200">
        
        {/* Hospital Branding */}
        <div className="flex flex-col items-center">
          <div className="bg-emerald-50 p-3 rounded-full text-emerald-600 mb-3 border border-emerald-100">
            <Activity className="h-8 w-8" />
          </div>
          <h2 className="text-2xl font-semibold text-gray-800">CityCare Portal</h2>
          <p className="text-sm text-gray-500 mt-1">Hospital Emergency & Management System</p>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 text-red-700 p-3 rounded border border-red-200 text-sm">
            <ShieldAlert className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Login Form */}
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label htmlFor="username-input" className="block text-sm font-medium text-gray-700 mb-1">
              Username
            </label>
            <input
              id="username-input"
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
              placeholder="Enter username"
            />
          </div>

          <div>
            <label htmlFor="password-input" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password-input"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 text-sm"
              placeholder="Enter password"
            />
          </div>

          <button
            type="submit"
            id="login-btn"
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2 px-4 rounded text-sm transition-colors duration-150"
          >
            Login
          </button>
        </form>

        <div className="text-center pt-2">
          <p className="text-xs text-gray-400">
            For testing: <span className="font-mono text-gray-500 bg-gray-100 px-1 py-0.5 rounded">admin</span> / <span className="font-mono text-gray-500 bg-gray-100 px-1 py-0.5 rounded">1234</span>
          </p>
        </div>

      </div>
    </div>
  );
}
