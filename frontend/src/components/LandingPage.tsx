import React from 'react';
import { Link } from 'react-router-dom';
import styles from './LandingPage.module.css'; // Import the CSS module

const LandingPage: React.FC = () => {
  return (
    <div className={styles.landingPageContainer}>
      <h2 className={styles.landingPageTitle}>Welcome to Calendar App!</h2>
      <div className={styles.buttonGroup}>
        <Link
          to="/login"
          className={`${styles.linkButton} ${styles.loginButton}`}
        >
          Login
        </Link>
        <Link
          to="/register"
          className={`${styles.linkButton} ${styles.registerButton}`}
        >
          Register
        </Link>
      </div>
      <p className={styles.tagline}>
        Manage your events easily and efficiently.
      </p>
    </div>
  );
};

export default LandingPage;