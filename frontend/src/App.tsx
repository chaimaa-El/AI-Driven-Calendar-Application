// frontend/src/App.tsx

import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginForm from './components/LoginForm';
import RegisterForm from './components/RegisterForm';
import CalendarComponent from './components/CalendarComponent';
import LandingPage from './components/LandingPage';
import ChangePasswordForm from './components/ChangePasswordForm';
import Navbar from './components/Navbar';
import './App.css';
import { eventApi } from './api/eventApi';
import axios from 'axios';


// NEW: Component to handle accepting share invitations
const AcceptInvitePage: React.FC = () => {
  const { shareCode } = useParams<{ shareCode: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuth(); // Get isLoading from useAuth
  const [message, setMessage] = useState('Processing invitation...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleAccept = async () => {
      if (!shareCode) {
        setError('Invalid share link: No share code provided.');
        return;
      }

      // Wait for authentication status to be determined
      if (isLoading) {
        return; // Still loading auth, do nothing yet
      }

      // If not authenticated after loading, prompt user to log in or register
      if (!isAuthenticated) {
        setMessage('Please log in or register to accept this invitation.');
        localStorage.setItem('pendingShareCode', shareCode);
        navigate('/login');
        return;
      }

      try {
        const event = await eventApi.acceptShareInvitation(shareCode);
        setMessage(`Successfully joined event: "${event.title}"! Redirecting to calendar...`);
        localStorage.removeItem('pendingShareCode');
        setTimeout(() => {
          navigate('/calendar');
        }, 2000);
      } catch (err: unknown) {
        console.error('Error accepting invite:', err);
        if (axios.isAxiosError(err) && err.response) {
          setError(err.response?.data?.message || 'Failed to accept invitation.');
        } else {
          setError('Failed to accept invitation. An unexpected error occurred.');
        }
        localStorage.removeItem('pendingShareCode');
      }
    };

    handleAccept();
  }, [shareCode, navigate, isAuthenticated, isLoading]); // Added isLoading to dependencies

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      <h2>Event Invitation</h2>
      {message && <p style={{ color: 'green' }}>{message}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {!isAuthenticated && !isLoading && !error && ( // Only show if not authenticated and not loading
        <p>You will be redirected to login. After logging in, the invitation will be processed automatically.</p>
      )}
      {isLoading && <p>Loading authentication status...</p>}
    </div>
  );
};


// PrivateRoute component to protect routes
interface PrivateRouteProps {
  children: React.ReactNode;
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <div style={{textAlign: 'center', marginTop: '50px'}}>Loading authentication...</div>;
  }

  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};


// This component will contain the main application logic and routes
const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Check for pending share code after authentication status is determined
    if (!isLoading && isAuthenticated) {
      const pendingShareCode = localStorage.getItem('pendingShareCode');
      if (pendingShareCode) {
        navigate(`/accept-invite/${pendingShareCode}`);
      }
    }
  }, [isAuthenticated, isLoading, navigate]);

  return (
    <div className="App">
      {/* Conditionally render Navbar if authenticated */}
      {isAuthenticated && <Navbar />}
      <main>
        <Routes>
          <Route path="/login" element={<LoginForm />} />
          <Route path="/register" element={<RegisterForm />} />

          <Route path="/accept-invite/:shareCode" element={<AcceptInvitePage />} />

          <Route
            path="/calendar"
            element={
              <PrivateRoute>
                <CalendarComponent />
              </PrivateRoute>
            }
          />
          <Route
            path="/change-password"
            element={
              <PrivateRoute>
                <ChangePasswordForm />
              </PrivateRoute>
            }
          />

          {/* Landing page for unauthenticated users.
              If isAuthenticated is true (after initial load check), redirect to /calendar.
              Otherwise, show LandingPage.
          */}
          <Route
            path="/"
            element={
              isLoading ? (
                <div style={{textAlign: 'center', marginTop: '50px'}}>Loading application...</div>
              ) : (
                isAuthenticated ? <Navigate to="/calendar" replace /> : <LandingPage />
              )
            }
          />
          
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
};

// The top-level App component that provides the Router context
const App: React.FC = () => (
  <Router>
    <AuthProvider> {/* AuthProvider is now inside Router */}
      <AppContent />
    </AuthProvider>
  </Router>
);

export default App;
