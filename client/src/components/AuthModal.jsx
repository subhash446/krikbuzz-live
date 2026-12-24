import React, { useState } from 'react';
import { X } from 'lucide-react';
import { apiRequest } from '../api.js';

export function AuthModal({ onClose, onAuthenticated }) {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const path = mode === 'signup' ? '/api/auth/signup' : '/api/auth/login';
      const payload =
        mode === 'signup' ? { name, email, password } : { email, password };
      const data = await apiRequest(path, { method: 'POST', body: payload });
      onAuthenticated(data.token, data.user);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
    >
      <div className="modal-dialog">
        <div className="modal-header">
          <h2 id="auth-modal-title" className="modal-title">
            {mode === 'signup' ? 'Create account' : 'Sign in'}
          </h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close sign in dialog"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mode-switch" role="group" aria-label="Account action">
          <button
            type="button"
            className="mode-btn"
            aria-pressed={mode === 'login'}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            className="mode-btn"
            aria-pressed={mode === 'signup'}
            onClick={() => {
              setMode('signup');
              setError('');
            }}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          {mode === 'signup' && (
            <div className="form-field">
              <label htmlFor="auth-name" className="form-label">
                Name
              </label>
              <input
                id="auth-name"
                className="form-input"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-field">
            <label htmlFor="auth-email" className="form-label">
              Email
            </label>
            <input
              id="auth-email"
              className="form-input"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="auth-password" className="form-label">
              Password
            </label>
            <input
              id="auth-password"
              className="form-input"
              type="password"
              autoComplete={
                mode === 'signup' ? 'new-password' : 'current-password'
              }
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <p className="inline-error" role="alert">
              {error}
            </p>
          )}

          <div style={{ marginTop: '16px' }}>
            <button
              type="submit"
              className="btn-primary"
              disabled={submitting}
            >
              {submitting
                ? 'Please wait...'
                : mode === 'signup'
                  ? 'Create fan account'
                  : 'Sign in'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
