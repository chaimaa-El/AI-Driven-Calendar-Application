// frontend/src/components/ShareEventModal.tsx

import React, { useState } from 'react';
import styles from './ShareEventModal.module.css';
import { eventApi } from '../api/eventApi';
import { type Event, EventPermission } from '../types';
import axios from 'axios';

interface ShareEventModalProps {
  event: Event;
  onClose: () => void;
  onShareSuccess: () => void; // This callback is for when the parent needs to refresh events (e.g., after invite/delete)
}

const ShareEventModal: React.FC<ShareEventModalProps> = ({ event, onClose, onShareSuccess }) => {
  const [targetUsername, setTargetUsername] = useState('');
  const [permission, setPermission] = useState<EventPermission>(EventPermission.VIEWER);
  const [shareLink, setShareLink] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleInviteUser = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('handleInviteUser called');
    setError(null);
    setMessage(null);
    setIsLoading(true);

    if (!targetUsername.trim()) {
      setError('Please enter a username to invite.');
      setIsLoading(false);
      console.log('Invite User: No username entered');
      return;
    }

    try {
      console.log('Inviting user:', targetUsername, 'with permission:', permission);
      const response = await eventApi.inviteUserToEvent(event.id, {
        targetUsername: targetUsername.trim(),
        permission,
      });
      console.log('Invite User API response:', response);
      setMessage(response.message);
      setTargetUsername('');
      onShareSuccess(); // Keep this here: inviting a user means the event list might change, and the modal should close.
    } catch (err: unknown) {
      console.error('Error inviting user:', err);
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data?.message || 'Failed to invite user.');
      } else {
        setError('Failed to invite user. An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
      console.log('Invite User process finished. isLoading:', false);
    }
  };

  const handleGenerateLink = async () => {
    console.log('handleGenerateLink called');
    setError(null);
    setMessage(null);
    setIsLoading(true);
    setShareLink(null); // Clear previous link

    try {
      console.log('Generating share link for event ID:', event.id);
      const response = await eventApi.generateShareLink(event.id);
      console.log('Generate Link API response:', response);
      setShareLink(response.shareLink || null);
      setMessage(response.message);
      // CRITICAL FIX: DO NOT call onShareSuccess() here.
      // The modal should remain open to display the generated link and message.
      // The user will manually close the modal when done.
    } catch (err: unknown) {
      console.error('Error generating share link:', err);
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data?.message || 'Failed to generate share link.');
      } else {
        setError('Failed to generate share link. An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
      console.log('Generate Link process finished. isLoading:', false);
    }
  };

  const handleCopyLink = () => {
    if (shareLink) {
      const tempInput = document.createElement('textarea');
      tempInput.value = shareLink;
      document.body.appendChild(tempInput);
      tempInput.select();
      document.execCommand('copy');
      document.body.removeChild(tempInput);
      setMessage('Link copied to clipboard!');
      console.log('Link copied:', shareLink);
    }
  };

  const isOwner = event.currentUserPermission === EventPermission.OWNER;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <h3>Share Event: "{event.title}"</h3>
        {!isOwner && (
          <p className={styles.warningMessage}>
            You are not the owner of this event. You cannot share it.
          </p>
        )}

        {isOwner && (
          <>
            <div className={styles.section}>
              <h4>Invite User</h4>
              <form onSubmit={handleInviteUser} className={styles.form}>
                <div className={styles.formGroup}>
                  <label htmlFor="username">Username:</label>
                  <input
                    type="text"
                    id="username"
                    value={targetUsername}
                    onChange={(e) => setTargetUsername(e.target.value)}
                    placeholder="Enter username"
                    required
                    disabled={isLoading}
                  />
                </div>
                <div className={styles.formGroup}>
                  <label htmlFor="permission">Permission:</label>
                  <select
                    id="permission"
                    value={permission}
                    onChange={(e) => setPermission(e.target.value as EventPermission)}
                    disabled={isLoading}
                  >
                    <option value={EventPermission.VIEWER}>Viewer</option>
                    <option value={EventPermission.EDITOR}>Editor</option>
                  </select>
                </div>
                <button type="submit" disabled={isLoading}>
                  {isLoading ? 'Inviting...' : 'Invite User'}
                </button>
              </form>
            </div>

            <div className={styles.section}>
              <h4>Share via Link</h4>
              <button onClick={handleGenerateLink} disabled={isLoading}>
                {isLoading ? 'Generating...' : 'Generate Share Link'}
              </button>
              
              {/* Original rendering of share link and copy button - now visible */}
              {shareLink && (
                <div className={styles.shareLinkContainer}>
                  <p className={styles.shareLink}>
                    {shareLink}
                  </p>
                  <button onClick={handleCopyLink} className={styles.copyButton}>Copy Link</button>
                </div>
              )}
            </div>
          </>
        )}

        {/* Display messages and errors */}
        {message && <p className={styles.successMessage}>{message}</p>}
        {error && <p className={styles.errorMessage}>{error}</p>}

        <div className={styles.modalActions}>
          <button onClick={onClose} disabled={isLoading}>Close</button>
        </div>
      </div>
    </div>
  );
};

export default ShareEventModal;
