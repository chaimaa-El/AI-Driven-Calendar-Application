// frontend/src/components/EventModal.tsx

import React, { useState, useEffect } from 'react';
import styles from './EventModal.module.css';
import { eventApi } from '../api/eventApi';
import { type Event, type EventPayload, RecurrenceType, DayOfWeek, EventPermission } from '../types';
import axios from 'axios';
import ShareEventModal from './ShareEventModal';
import moment from 'moment';

interface EventModalProps {
  event: Event | null;
  slotInfo: { start: Date; end: Date } | null;
  onClose: () => void;
  onSave: () => void;
  onDelete: () => void;
}

const EventModal: React.FC<EventModalProps> = ({ event, slotInfo, onClose, onSave, onDelete }) => {
  const [title, setTitle] = useState(event?.title || '');
  const [description, setDescription] = useState(event?.description || '');
  const [location, setLocation] = useState(event?.location || ''); // Location state
  const [startDateTime, setStartDateTime] = useState<string>(
    event?.startDateTime || (slotInfo ? slotInfo.start.toISOString() : '')
  );
  const [endDateTime, setEndDateTime] = useState<string>(
    event?.endDateTime || (slotInfo ? slotInfo.end.toISOString() : '')
  );
  // Tags are now managed as an array of strings
  const [tags, setTags] = useState<string[]>(event?.tags || []);
  const [newTag, setNewTag] = useState(''); // State for the new tag input

  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>(event?.recurrenceType || RecurrenceType.NONE);
  const [recurrenceFrequency, setRecurrenceFrequency] = useState<number | undefined>(event?.recurrenceFrequency);
  const [recurrenceDaysOfWeek, setRecurrenceDaysOfWeek] = useState<DayOfWeek[]>(
    event?.recurrenceDaysOfWeek || []
  );
  const [recurrenceDayOfMonth, setRecurrenceDayOfMonth] = useState<number | undefined>(event?.recurrenceDayOfMonth);
  const [recurrenceEndDate, setRecurrenceEndDate] = useState<string | undefined>(event?.recurrenceEndDate);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showShareModal, setShowShareModal] = useState(false);

  const isEditing = !!event;
  const isOwner = event?.currentUserPermission === EventPermission.OWNER;
  const isEditor = event?.currentUserPermission === EventPermission.EDITOR;
  const isViewer = event?.currentUserPermission === EventPermission.VIEWER;

  useEffect(() => {
    if (event) {
      setTitle(event.title);
      setDescription(event.description);
      setLocation(event.location || ''); // Set location from event
      setStartDateTime(event.startDateTime);
      setEndDateTime(event.endDateTime);
      setTags(event.tags || []); // Set tags from event
      setRecurrenceType(event.recurrenceType || RecurrenceType.NONE);
      setRecurrenceFrequency(event.recurrenceFrequency);
      setRecurrenceDaysOfWeek(event.recurrenceDaysOfWeek || []);
      setRecurrenceDayOfMonth(event.recurrenceDayOfMonth);
      setRecurrenceEndDate(event.recurrenceEndDate);
    } else if (slotInfo) {
      setStartDateTime(slotInfo.start.toISOString());
      setEndDateTime(slotInfo.end.toISOString());
      setTitle('');
      setDescription('');
      setLocation(''); // Clear location for new event
      setTags([]); // Clear tags for new event
      setNewTag(''); // Clear newTag input
      setRecurrenceType(RecurrenceType.NONE);
      setRecurrenceFrequency(undefined);
      setRecurrenceDaysOfWeek([]);
      setRecurrenceDayOfMonth(undefined);
      setRecurrenceEndDate(undefined);
    }
  }, [event, slotInfo]);

  const handleAddTag = () => {
    const trimmedTag = newTag.trim();
    if (trimmedTag && !tags.includes(trimmedTag)) {
      setTags([...tags, trimmedTag]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    const eventPayload: EventPayload = {
      title,
      description,
      location, // Include location in payload
      startDateTime,
      endDateTime,
      tags, // Tags are already an array
      recurrenceType,
      recurrenceFrequency,
      recurrenceDaysOfWeek,
      recurrenceDayOfMonth,
      recurrenceEndDate,
    };

    try {
      if (isEditing) {
        if (!event || (!isOwner && !isEditor)) {
          setError('You do not have permission to edit this event.');
          return;
        }
        await eventApi.updateEvent(event.id, eventPayload);
      } else {
        await eventApi.createEvent(eventPayload);
      }
      onSave();
    } catch (err: unknown) {
      console.error('Error saving event:', err);
      if (axios.isAxiosError(err) && err.response) {
        setError(err.response.data.message || 'Failed to save event.');
      } else {
        setError('Failed to save event. An unexpected error occurred.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!event || !isOwner) {
      setError('You do not have permission to delete this event.');
      return;
    }
    if (window.confirm('Are you sure you want to delete this event?')) {
      setIsLoading(true);
      setError(null);
      try {
        await eventApi.deleteEvent(event.id);
        onDelete();
      } catch (err: unknown) {
        console.error('Error deleting event:', err);
        if (axios.isAxiosError(err) && err.response) {
          setError(err.response.data.message || 'Failed to delete event.');
        } else {
          setError('An unexpected error occurred while deleting event.');
        }
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleShareClick = () => {
    setShowShareModal(true);
  };

  const handleCloseShareModal = () => {
    setShowShareModal(false);
    onSave();
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <h3>{isEditing ? 'Edit Event' : 'Create New Event'}</h3>
        {error && <p className={styles.errorMessage}>{error}</p>}
        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.formGroup}>
            <label htmlFor="title">Title:</label>
            <input
              type="text"
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              disabled={isLoading || isViewer}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="description">Description:</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isLoading || isViewer}
            />
          </div>
          {/* Location Input Field */}
          <div className={styles.formGroup}>
            <label htmlFor="location">Location:</label>
            <input
              type="text"
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="e.g., Conference Room A, Online"
              disabled={isLoading || isViewer}
            />
          </div>
          {/* Tags Input Field with Add Button */}
          <div className={styles.formGroup}>
            <label htmlFor="newTag">Tags:</label>
            <div className={styles.tagInputContainer}>
              <input
                type="text"
                id="newTag"
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyDown={(e) => { // Allow adding with Enter key
                  if (e.key === 'Enter') {
                    e.preventDefault(); // Prevent form submission
                    handleAddTag();
                  }
                }}
                placeholder="Add a tag"
                disabled={isLoading || isViewer}
              />
              <button type="button" onClick={handleAddTag} disabled={isLoading || isViewer}>Add</button>
            </div>
            <div className={styles.tagsDisplay}>
              {tags.map((tag, index) => (
                <span key={index} className={styles.tagItem}>
                  {tag}
                  {!isViewer && ( // Allow removing only if not a viewer
                    <button type="button" onClick={() => handleRemoveTag(tag)} className={styles.removeTagButton}>
                      &times;
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>
          {/* End Tags Input Field */}
          <div className={styles.formGroup}>
            <label htmlFor="startDateTime">Start Time:</label>
            <input
              type="datetime-local"
              id="startDateTime"
              value={moment(startDateTime).format('YYYY-MM-DDTHH:mm')}
              onChange={(e) => setStartDateTime(new Date(e.target.value).toISOString())}
              required
              disabled={isLoading || isViewer}
            />
          </div>
          <div className={styles.formGroup}>
            <label htmlFor="endDateTime">End Time:</label>
            <input
              type="datetime-local"
              id="endDateTime"
              value={moment(endDateTime).format('YYYY-MM-DDTHH:mm')}
              onChange={(e) => setEndDateTime(new Date(e.target.value).toISOString())}
              required
              disabled={isLoading || isViewer}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="recurrenceType">Recurrence:</label>
            <select
              id="recurrenceType"
              value={recurrenceType}
              onChange={(e) => setRecurrenceType(e.target.value as RecurrenceType)}
              disabled={isLoading || isViewer}
            >
              {Object.values(RecurrenceType).map((type) => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          </div>

          {recurrenceType !== RecurrenceType.NONE && (
            <>
              <div className={styles.formGroup}>
                <label htmlFor="recurrenceFrequency">Frequency (e.g., every X days/weeks):</label>
                <input
                  type="number"
                  id="recurrenceFrequency"
                  value={recurrenceFrequency || ''}
                  onChange={(e) => setRecurrenceFrequency(e.target.value ? parseInt(e.target.value) : undefined)}
                  min="1"
                  disabled={isLoading || isViewer}
                />
              </div>

              {recurrenceType === RecurrenceType.WEEKLY && (
                <div className={styles.formGroup}>
                  <label>Days of Week:</label>
                  <div className={styles.checkboxGroup}>
                    {Object.values(DayOfWeek).map((day) => (
                      <label key={day}>
                        <input
                          type="checkbox"
                          value={day}
                          checked={recurrenceDaysOfWeek.includes(day)}
                          onChange={(e) => {
                            const newDays = e.target.checked
                              ? [...recurrenceDaysOfWeek, day]
                              : recurrenceDaysOfWeek.filter((d) => d !== day);
                            setRecurrenceDaysOfWeek(newDays);
                          }}
                          disabled={isLoading || isViewer}
                        />
                        {day.charAt(0) + day.slice(1).toLowerCase()}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {recurrenceType === RecurrenceType.MONTHLY && (
                <div className={styles.formGroup}>
                  <label htmlFor="recurrenceDayOfMonth">Day of Month:</label>
                  <input
                    type="number"
                    id="recurrenceDayOfMonth"
                    value={recurrenceDayOfMonth || ''}
                    onChange={(e) => setRecurrenceDayOfMonth(e.target.value ? parseInt(e.target.value) : undefined)}
                    min="1"
                    max="31"
                    disabled={isLoading || isViewer}
                  />
                </div>
              )}

              <div className={styles.formGroup}>
                <label htmlFor="recurrenceEndDate">Recurrence End Date (Optional):</label>
                <input
                  type="date"
                  id="recurrenceEndDate"
                  value={recurrenceEndDate ? moment(recurrenceEndDate).format('YYYY-MM-DD') : ''}
                  onChange={(e) => setRecurrenceEndDate(e.target.value ? new Date(e.target.value).toISOString() : undefined)}
                  disabled={isLoading || isViewer}
                />
              </div>
            </>
          )}

          {!isViewer && (
            <button type="submit" disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Event'}
            </button>
          )}
        </form>

        <div className={styles.modalActions}>
          {isEditing && isOwner && (
            <>
              <button onClick={handleDelete} disabled={isLoading} className={styles.deleteButton}>
                {isLoading ? 'Deleting...' : 'Delete Event'}
              </button>
              <button onClick={handleShareClick} disabled={isLoading} className={styles.shareButton}>
                Share Event
              </button>
            </>
          )}
          <button onClick={onClose} disabled={isLoading}>Close</button>
        </div>
      </div>

      {showShareModal && event && (
        <ShareEventModal
          event={event}
          onClose={handleCloseShareModal}
          onShareSuccess={onSave}
        />
      )}
    </div>
  );
};

export default EventModal;
