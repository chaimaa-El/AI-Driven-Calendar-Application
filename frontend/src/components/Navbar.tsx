import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import styles from './Navbar.module.css'; // We'll create this CSS file next

const Navbar: React.FC = () => {
    const navigate = useNavigate();
    const username = localStorage.getItem('username'); // Get the logged-in username

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        localStorage.removeItem('username');
        navigate('/login'); // Redirect to login page
        window.dispatchEvent(new Event('storage')); // Notify App.tsx of auth change
    };

    return (
        <nav className={styles.navbar}>
            <div className={styles.navbarBrand}>
                <Link to="/calendar">Calendar App</Link>
            </div>
            <ul className={styles.navbarNav}>
                {username && <li className={styles.navItem}>Welcome, {username}!</li>}
                <li className={styles.navItem}>
                    <Link to="/calendar" className={styles.navLink}>My Calendar</Link>
                </li>
                <li className={styles.navItem}>
                    <Link to="/change-password" className={styles.navLink}>Change Password</Link>
                </li>
                <li className={styles.navItem}>
                    <button onClick={handleLogout} className={styles.navLinkButton}>Logout</button>
                </li>
            </ul>
        </nav>
    );
};

export default Navbar;