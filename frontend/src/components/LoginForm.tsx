// frontend/src/components/LoginForm.tsx

import React, { useState, type FormEvent, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext'; // Import useAuth
import { authApi } from '../api/authApi'; // Import authApi
import styles from './AuthForm.module.css'; // Assuming you have a shared AuthForm.module.css
import axios from 'axios'; // Import axios for type guarding

const LoginForm: React.FC = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null); // For success messages like registration
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { login, setAuthError } = useAuth(); // Get the login function from AuthContext

  // Effect to handle registration success message passed via navigate state
  useEffect(() => {
    if (location.state?.registrationSuccess) {
      setMessage(`Registration successful for ${location.state.username}! Please log in.`);
      setError(null); // Clear any previous errors
      // Clear the state so the message doesn't reappear on refresh/re-visit
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.state, location.pathname, navigate]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null); // Clear messages on new submission
    setIsLoading(true);
    setAuthError(null); // Clear global auth error

    try {
      const response = await authApi.login({ username, password });
      login(response.token); // This updates AuthContext and sets localStorage.setItem('token', ...)

      // Check for pending share code after successful login
      const pendingShareCode = localStorage.getItem('pendingShareCode');
      if (pendingShareCode) {
        localStorage.removeItem('pendingShareCode');
        navigate(`/accept-invite/${pendingShareCode}`); // Redirect to accept invite
      } else {
        navigate('/calendar'); // Redirect to calendar on successful login
      }
    } catch (err: unknown) { // Use 'unknown' for better type safety
      console.error('Login failed:', err);
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data?.message || 'Login failed. Please check your credentials.');
        setAuthError(err.response.data?.message || 'Login failed.'); // Set global auth error
      } else if (err instanceof Error && err.message === 'Network Error') { // Specific check for Network Error
        setError('Network error. Please check your backend server and internet connection.');
        setAuthError('Network error.');
      } else {
        setError('An unexpected error occurred during login.');
        setAuthError('An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.authContainer}>
      <form onSubmit={handleSubmit} className={styles.authForm}>
        <h2>Login</h2>
        {error && <p className={styles.error}>{error}</p>}
        {message && <p className={styles.message}>{message}</p>} {/* Display success messages */}
        <div className={styles.formGroup}>
          <label htmlFor="username">Username:</label>
          <input
            type="text"
            id="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
        <div className={styles.formGroup}>
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={isLoading}
          />
        </div>
        <button type="submit" disabled={isLoading}>
          {isLoading ? 'Logging In...' : 'Login'}
        </button>
        <p className={styles.switchForm}>
          Don't have an account? <Link to="/register">Register here</Link>
        </p>
        <p className={styles.switchForm}>
          <Link to="/change-password">Forgot/Change Password?</Link>
        </p>
      </form>
    </div>
  );
};

export default LoginForm;
