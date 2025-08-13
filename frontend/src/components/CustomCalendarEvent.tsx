// frontend/src/components/CustomCalendarEvent.tsx

import React from 'react';
import moment from 'moment';
import { type Event, RecurrenceType, EventPermission } from '../types';
import styles from './CalendarComponent.module.css';

interface CustomCalendarEventProps {
  event: {
    id: number;
    title: string;
    start: Date;
    end: Date;
    allDay?: boolean;
    resource?: Event;
  };
}

const CustomCalendarEvent: React.FC<CustomCalendarEventProps> = ({ event }) => {
  const fullEvent = event.resource;

  if (!fullEvent) {
    return <div className={styles.calendarEvent}><strong>{event.title}</strong></div>;
  }

  const isOwner = fullEvent.currentUserPermission === EventPermission.OWNER;
  const isEditor = fullEvent.currentUserPermission === EventPermission.EDITOR;
  const isViewer = fullEvent.currentUserPermission === EventPermission.VIEWER;

  let permissionIndicator = '';
  let eventStyle = {};

  if (fullEvent.isShared) {
    if (isOwner) {
      permissionIndicator = ' (Owner)';
      eventStyle = { backgroundColor: '#d4edda', color: '#155724' };
    } else if (isEditor) {
      permissionIndicator = ' (Editor)';
      eventStyle = { backgroundColor: '#cce5ff', color: '#004085' };
    } else if (isViewer) {
      permissionIndicator = ' (Viewer)';
      eventStyle = { backgroundColor: '#f8d7da', color: '#721c24' };
    }
  }

  return (
    <div style={eventStyle} className={styles.calendarEvent}>
      <strong>{event.title}{permissionIndicator}</strong>
      {fullEvent.isShared && fullEvent.ownerUsername && !isOwner && (
        <span className={styles.ownerInfo}> by {fullEvent.ownerUsername}</span>
      )}
      {fullEvent.tags && fullEvent.tags.length > 0 && (
        <div className={styles.eventTags}>
          {fullEvent.tags.map((tag, idx) => (
            <span key={idx} className={styles.eventTagBadge}>{tag}</span>
          ))}
        </div>
      )}
      {/* FIX: Add a check for fullEvent.recurrenceType before accessing it */}
      {fullEvent.recurrenceType && fullEvent.recurrenceType !== RecurrenceType.NONE && (
        <div className={styles.recurrenceInfo}>
          <small>
            Repeats {fullEvent.recurrenceType.toLowerCase()}
            {fullEvent.recurrenceFrequency && fullEvent.recurrenceFrequency > 1 && ` every ${fullEvent.recurrenceFrequency}`}
            {fullEvent.recurrenceType === RecurrenceType.WEEKLY && fullEvent.recurrenceDaysOfWeek && fullEvent.recurrenceDaysOfWeek.length > 0 && ` on ${fullEvent.recurrenceDaysOfWeek.map(d => d.substring(0,3)).join(', ')}`}
            {fullEvent.recurrenceType === RecurrenceType.MONTHLY && fullEvent.recurrenceDayOfMonth && ` on day ${fullEvent.recurrenceDayOfMonth}`}
            {fullEvent.recurrenceEndDate && ` until ${moment(fullEvent.recurrenceEndDate).format('MMM D, YYYY')}`}
          </small>
        </div>
      )}
    </div>
  );
};

export default CustomCalendarEvent;
