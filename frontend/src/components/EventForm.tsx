// frontend/src/components/EventForm.tsx

import React, { useState, useEffect, type FormEvent } from 'react';
import styles from './EventForm.module.css';
import { type EventPayload, DayOfWeek, RecurrenceType } from '../types';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

interface EventFormProps {
  initialEvent?: EventPayload | null;
  onSubmit: (eventPayload: EventPayload) => void;
  onCancel: () => void;
  readOnly?: boolean; // Prop to make form read-only for shared events
}

const allDaysOfWeek = Object.values(DayOfWeek);

const EventForm: React.FC<EventFormProps> = ({ initialEvent, onSubmit, onCancel, readOnly = false }) => {
  const [formData, setFormData] = useState<EventPayload>({
    title: '',
    description: '',
    startDateTime: '',
    endDateTime: '',
    tags: [],
    recurrenceType: RecurrenceType.NONE,
    recurrenceFrequency: undefined,
    recurrenceEndDate: undefined,
    recurrenceDaysOfWeek: [],
    recurrenceDayOfMonth: undefined,
  });

  const [startDatePicker, setStartDatePicker] = useState<Date | null>(null);
  const [endDatePicker, setEndDatePicker] = useState<Date | null>(null);
  const [recurrenceEndDatePicker, setRecurrenceEndDatePicker] = useState<Date | null>(null);

  const [currentTagInput, setCurrentTagInput] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  useEffect(() => {
    if (initialEvent) {
      setFormData({
        id: initialEvent.id, // Include id if present
        title: initialEvent.title,
        description: initialEvent.description,
        startDateTime: initialEvent.startDateTime,
        endDateTime: initialEvent.endDateTime,
        tags: initialEvent.tags || [],
        recurrenceType: initialEvent.recurrenceType || RecurrenceType.NONE,
        recurrenceFrequency: initialEvent.recurrenceFrequency || undefined,
        recurrenceDaysOfWeek: initialEvent.recurrenceDaysOfWeek || [],
        recurrenceDayOfMonth: initialEvent.recurrenceDayOfMonth || undefined,
        recurrenceEndDate: initialEvent.recurrenceEndDate || undefined,
      });

      setStartDatePicker(initialEvent.startDateTime ? new Date(initialEvent.startDateTime) : null);
      setEndDatePicker(initialEvent.endDateTime ? new Date(initialEvent.endDateTime) : null);
      setRecurrenceEndDatePicker(initialEvent.recurrenceEndDate ? new Date(initialEvent.recurrenceEndDate) : null);

      setCurrentTagInput('');
    } else {
      const now = new Date();
      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);

      setFormData({
        title: '',
        description: '',
        startDateTime: now.toISOString(),
        endDateTime: oneHourLater.toISOString(),
        tags: [],
        recurrenceType: RecurrenceType.NONE,
        recurrenceFrequency: undefined,
        recurrenceEndDate: undefined,
        recurrenceDaysOfWeek: [],
        recurrenceDayOfMonth: undefined,
      });
      setStartDatePicker(now);
      setEndDatePicker(oneHourLater);
      setRecurrenceEndDatePicker(null);
      setCurrentTagInput('');
    }
    setFormError('');
  }, [initialEvent]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    if (readOnly) return;
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? undefined : parseInt(value, 10)) : value,
    }));
  };

  const handleDatePickerChange = (date: Date | null, field: 'startDateTime' | 'endDateTime' | 'recurrenceEndDate') => {
    if (readOnly) return;
    if (field === 'startDateTime') setStartDatePicker(date);
    else if (field === 'endDateTime') setEndDatePicker(date);
    else if (field === 'recurrenceEndDate') setRecurrenceEndDatePicker(date);

    let isoString: string | undefined;
    if (date) {
      if (field === 'recurrenceEndDate') {
        isoString = new Date(date.getFullYear(), date.getMonth(), date.getDate()).toISOString();
      } else {
        isoString = date.toISOString();
      }
    } else {
      isoString = undefined;
    }

    setFormData(prev => ({
      ...prev,
      [field]: isoString,
    }));
  };

  const handleRecurrenceTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (readOnly) return;
    const type = e.target.value as RecurrenceType;
    setFormData(prev => ({
      ...prev,
      recurrenceType: type,
      recurrenceFrequency: undefined,
      recurrenceEndDate: undefined,
      recurrenceDaysOfWeek: [],
      recurrenceDayOfMonth: undefined,
    }));
    setRecurrenceEndDatePicker(null);
  };

  const handleTagInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (readOnly) return;
    setCurrentTagInput(e.target.value);
  };

  const handleAddTag = () => {
    if (readOnly) return;
    if (currentTagInput.trim() !== '') {
      const newTag = currentTagInput.trim();
      if (!formData.tags.includes(newTag)) {
        setFormData(prev => ({
          ...prev,
          tags: [...prev.tags, newTag],
        }));
      }
      setCurrentTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    if (readOnly) return;
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove),
    }));
  };

  const handleDayOfWeekChange = (day: DayOfWeek) => {
    if (readOnly) return;
    setFormData(prev => {
      const currentDays = new Set(prev.recurrenceDaysOfWeek);
      if (currentDays.has(day)) {
        currentDays.delete(day);
      } else {
        currentDays.add(day);
      }
      return { ...prev, recurrenceDaysOfWeek: Array.from(currentDays) };
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (readOnly) return;

    setFormError('');

    if (!formData.title.trim() || !formData.startDateTime || !formData.endDateTime) {
      setFormError('Title, start, and end times are required.');
      return;
    }

    const startDate = new Date(formData.startDateTime);
    const endDate = new Date(formData.endDateTime);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      setFormError('Invalid start or end date/time.');
      return;
    }

    if (endDate <= startDate) {
      setFormError('End time must be after start time.');
      return;
    }

    if (formData.recurrenceType !== RecurrenceType.NONE) {
      if (!formData.recurrenceFrequency || formData.recurrenceFrequency < 1) {
        setFormError('Recurrence frequency must be a positive number.');
        return;
      }
      if (formData.recurrenceType === RecurrenceType.WEEKLY && formData.recurrenceDaysOfWeek?.length === 0) {
        setFormError('Please select at least one day for weekly recurrence.');
        return;
      }
      if (formData.recurrenceType === RecurrenceType.MONTHLY) {
        if (!formData.recurrenceDayOfMonth || formData.recurrenceDayOfMonth < 1 || formData.recurrenceDayOfMonth > 31) {
          setFormError('Day of month for monthly recurrence must be between 1 and 31.');
          return;
        }
      }
      if (formData.recurrenceEndDate) {
        const recurrenceEnd = new Date(formData.recurrenceEndDate);
        if (recurrenceEnd < startDate) {
          setFormError('Recurrence end date cannot be before the event start date.');
          return;
        }
      }
    }

    const finalPayload: EventPayload = { ...formData };
    if (finalPayload.recurrenceType === RecurrenceType.NONE) {
        delete finalPayload.recurrenceFrequency;
        delete finalPayload.recurrenceDaysOfWeek;
        delete finalPayload.recurrenceDayOfMonth;
        delete finalPayload.recurrenceEndDate;
    } else {
        if (finalPayload.recurrenceType === RecurrenceType.WEEKLY && !finalPayload.recurrenceDaysOfWeek) {
            finalPayload.recurrenceDaysOfWeek = [];
        }
    }

    onSubmit(finalPayload);
  };

  return (
    <form onSubmit={handleSubmit} className={styles.formContainer}>
      <h2>{initialEvent ? 'Edit Event' : 'Create New Event'}</h2>

      <div className={styles.formGroup}>
        <label htmlFor="title">Title:</label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleChange}
          required
          readOnly={readOnly}
          disabled={readOnly} // Added disabled prop for readOnly fields
        />
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="description">Description:</label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleChange}
          readOnly={readOnly}
          disabled={readOnly} // Added disabled prop for readOnly fields
        />
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="startDateTime">Start Date & Time:</label>
        <DatePicker
          selected={startDatePicker}
          onChange={(date: Date | null) => handleDatePickerChange(date, 'startDateTime')}
          showTimeSelect
          dateFormat="Pp"
          timeFormat="p"
          timeIntervals={15}
          className={styles.datePickerInput}
          required
          readOnly={readOnly}
          disabled={readOnly}
        />
      </div>

      <div className={styles.formGroup}>
        <label htmlFor="endDateTime">End Date & Time:</label>
        <DatePicker
          selected={endDatePicker}
          onChange={(date: Date | null) => handleDatePickerChange(date, 'endDateTime')}
          showTimeSelect
          dateFormat="Pp"
          timeFormat="p"
          timeIntervals={15}
          className={styles.datePickerInput}
          required
          readOnly={readOnly}
          disabled={readOnly}
        />
      </div>

      {/* Tags Input Field */}
      <div className={styles.formGroup}>
        <label htmlFor="tags">Tags:</label>
        <div className={styles.tagsInputContainer}>
          <input
            type="text"
            id="tagInput"
            value={currentTagInput}
            onChange={handleTagInputChange}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleAddTag();
              }
            }}
            placeholder="Add tags (e.g., 'Work', 'Meeting')"
            className={styles.tagInput}
            readOnly={readOnly}
            disabled={readOnly}
          />
          <button type="button" onClick={handleAddTag} className={styles.addTagButton} disabled={readOnly}>Add</button>
        </div>
        <div className={styles.tagsDisplay}>
          {formData.tags.map((tag, index) => (
            <span key={index} className={styles.tagItem}>
              {tag}
              {!readOnly && (
                <button type="button" onClick={() => handleRemoveTag(tag)} className={styles.removeTagButton}>x</button>
              )}
            </span>
          ))}
        </div>
      </div>

      {/* --- RECURRENCE FIELDS --- */}
      <div className={styles.formGroup}>
        <label htmlFor="recurrenceType">Recurrence:</label>
        <select
          id="recurrenceType"
          name="recurrenceType"
          value={formData.recurrenceType}
          onChange={handleRecurrenceTypeChange}
          className={styles.selectInput}
          disabled={readOnly}
        >
          {Object.values(RecurrenceType).map(type => (
            <option key={type} value={type}>{type.charAt(0).toUpperCase() + type.slice(1).toLowerCase()}</option>
          ))}
        </select>
      </div>

      {formData.recurrenceType !== RecurrenceType.NONE && (
        <>
          <div className={styles.formGroup}>
            <label htmlFor="recurrenceFrequency">Repeat Every:</label>
            <input
              type="number"
              id="recurrenceFrequency"
              name="recurrenceFrequency"
              value={formData.recurrenceFrequency || ''}
              onChange={handleChange}
              min="1"
              placeholder="e.g., 1 (for every day/week)"
              className={styles.numberInput}
              readOnly={readOnly}
              disabled={readOnly}
            />
            <span className={styles.frequencyUnit}>
              {formData.recurrenceType === RecurrenceType.DAILY && 'day(s)'}
              {formData.recurrenceType === RecurrenceType.WEEKLY && 'week(s)'}
              {formData.recurrenceType === RecurrenceType.MONTHLY && 'month(s)'}
              {formData.recurrenceType === RecurrenceType.YEARLY && 'year(s)'}
            </span>
          </div>

          {formData.recurrenceType === RecurrenceType.WEEKLY && (
            <div className={styles.formGroup}>
              <label>Repeat On:</label>
              <div className={styles.checkboxGroup}>
                {allDaysOfWeek.map(day => (
                  <label key={day} className={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      value={day}
                      checked={formData.recurrenceDaysOfWeek?.includes(day) || false}
                      onChange={() => handleDayOfWeekChange(day)}
                      disabled={readOnly}
                    />
                    {day.substring(0, 3)}
                  </label>
                ))}
              </div>
            </div>
          )}

          {formData.recurrenceType === RecurrenceType.MONTHLY && (
            <div className={styles.formGroup}>
              <label htmlFor="recurrenceDayOfMonth">Day of Month:</label>
              <input
                type="number"
                id="recurrenceDayOfMonth"
                name="recurrenceDayOfMonth"
                value={formData.recurrenceDayOfMonth || ''}
                onChange={handleChange}
                min="1"
                max="31"
                placeholder="e.g., 15"
                className={styles.numberInput}
                readOnly={readOnly}
                disabled={readOnly}
              />
            </div>
          )}

          <div className={styles.formGroup}>
            <label htmlFor="recurrenceEndDate">Recurrence End Date (Optional):</label>
            <DatePicker
              selected={recurrenceEndDatePicker}
              onChange={(date: Date | null) => handleDatePickerChange(date, 'recurrenceEndDate')}
              showTimeSelect={false}
              dateFormat="P"
              className={styles.datePickerInput}
              placeholderText="Never"
              readOnly={readOnly}
              disabled={readOnly}
            />
          </div>
        </>
      )}
      {/* --- END RECURRENCE FIELDS --- */}

      {formError && <p className={styles.formError}>{formError}</p>}
      {!readOnly && (
        <div className={styles.formButtons}>
          <button type="submit" className={styles.submitButton}>
            {initialEvent ? 'Update Event' : 'Create Event'}
          </button>
          <button type="button" onClick={onCancel} className={styles.cancelButton}>
            Cancel
          </button>
        </div>
      )}
      {readOnly && (
        <div className={styles.formButtons}>
          <button type="button" onClick={onCancel} className={styles.cancelButton}>
            Close
          </button>
        </div>
      )}
    </form>
  );
};

export default EventForm;
