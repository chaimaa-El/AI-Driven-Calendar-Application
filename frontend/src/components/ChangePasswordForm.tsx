import React, { useState } from 'react';
import axios from 'axios'; // Keep axios for axios.isAxiosError
// Remove AxiosError import as it's not directly used for type annotation here
// import { useNavigate } from 'react-router-dom'; // Keep useNavigate if you plan to use it
import styles from './AuthForm.module.css';
import axiosInstance from '../api/axiosConfig'; // <--- THIS IS THE MISSING IMPORT!


const ChangePasswordForm: React.FC = () => {
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmNewPassword, setConfirmNewPassword] = useState('');
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    // If you don't plan to use navigate for redirection, you can remove this line:
    // const navigate = useNavigate();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage('');
        setIsError(false);

        if (newPassword !== confirmNewPassword) {
            setMessage('New password and confirmation do not match.');
            setIsError(true);
            return;
        }

        if (newPassword.length < 6) { // Example: enforce minimum password length
            setMessage('New password must be at least 6 characters long.');
            setIsError(true);
            return;
        }

        try {
            const response = await axiosInstance.post('/auth/change-password', { // Use axiosInstance
                currentPassword,
                newPassword,
            });
            
            setMessage(response.data); // Backend sends a success message
            setIsError(false);
            setCurrentPassword('');
            setNewPassword('');
            setConfirmNewPassword('');
            // If you want to redirect after success, UNCOMMENT this line:
            // navigate('/login', { state: { passwordChanged: true } });
            // If you uncomment the above line, then keep 'import { useNavigate } from 'react-router-dom';'
            // and 'const navigate = useNavigate();'
        } catch (error) {
            console.error('Change password failed:', error);
            if (axios.isAxiosError(error) && error.response) {
                setMessage(error.response.data || 'Failed to change password.');
            } else {
                setMessage('An unexpected error occurred.');
            }
            setIsError(true);
        }
    };

    return (
        <div className={styles.authContainer}>
            <h2 className={styles.authTitle}>Change Password</h2>
            <form onSubmit={handleSubmit}>
                <div className={styles.formGroup}>
                    <label htmlFor="currentPassword">Current Password:</label>
                    <input
                        type="password"
                        id="currentPassword"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        required
                    />
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="newPassword">New Password:</label>
                    <input
                        type="password"
                        id="newPassword"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                    />
                </div>
                <div className={styles.formGroup}>
                    <label htmlFor="confirmNewPassword">Confirm New Password:</label>
                    <input
                        type="password"
                        id="confirmNewPassword"
                        value={confirmNewPassword}
                        onChange={(e) => setConfirmNewPassword(e.target.value)}
                        required
                    />
                </div>
                <button type="submit" className={styles.authButton}>Change Password</button>
            </form>
            {message && (
                <p className={`${styles.message} ${isError ? styles.error : styles.success}`}>
                    {message}
                </p>
            )}
        </div>
    );
};

export default ChangePasswordForm;