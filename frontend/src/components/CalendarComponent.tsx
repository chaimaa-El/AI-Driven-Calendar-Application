// frontend/src/components/CalendarComponent.tsx

import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Calendar, momentLocalizer } from 'react-big-calendar';
import moment from 'moment';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import axios from 'axios';
import { useNavigate } from 'react-router-dom'; // ADDED THIS IMPORT

import type { View } from 'react-big-calendar';
import EventModal from './EventModal';
import type { Event } from '../types'; // Ensure Event type is imported
import { eventApi } from '../api/eventApi';
import CustomCalendarEvent from './CustomCalendarEvent';
import { useAuth } from '../context/AuthContext';
import styles from './CalendarComponent.module.css';

// Define a type for events as React Big Calendar expects them
interface CalendarEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  resource?: Event; // Store the full Event object here for easy access in CustomCalendarEvent
}

const localizer = momentLocalizer(moment);

const CalendarComponent: React.FC = () => {
    const { logout } = useAuth();
    const navigate = useNavigate(); // ADDED THIS LINE: Initialize useNavigate
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [showModal, setShowModal] = useState<boolean>(false);
    const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
    const [selectedSlotInfo, setSelectedSlotInfo] = useState<{ start: Date; end: Date } | null>(null);
    const [currentView, setCurrentView] = useState<View>('month');
    const [currentDate, setCurrentDate] = useState(new Date());

    const fetchEvents = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            const fetchedEvents = await eventApi.getEvents(); // Fetch ALL events
            const formattedEvents: CalendarEvent[] = fetchedEvents.map(event => ({
                // Spread existing properties from 'event' (which is of type Event)
                // This will now correctly include userId and ownerUsername due to types.ts fix
                ...event,
                id: event.id, // Explicitly ensure id is mapped
                start: new Date(event.startDateTime),
                end: new Date(event.endDateTime),
                allDay: false, // Default, adjust if your events can be all-day
                resource: event, // Store the full backend event object here
            }));
            setEvents(formattedEvents);
        } catch (err: unknown) {
            console.error("Failed to fetch events:", err);
            if (axios.isAxiosError(err) && err.response) {
                setError(err.response.data.message || 'Failed to load events. Please try again.');
            } else {
                setError("An unexpected error occurred while loading events.");
            }
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchEvents();
    }, [fetchEvents]);

    const handleEventChange = () => {
        fetchEvents();
        setShowModal(false); // This closes the modal after an event is saved/deleted/invited
    };

    const handleSelectEvent = useCallback((event: CalendarEvent) => {
        setSelectedEvent(event.resource || null);
        setSelectedSlotInfo(null);
        setShowModal(true);
    }, []);

    const handleSelectSlot = useCallback((slotInfo: { start: Date; end: Date }) => {
        setSelectedEvent(null);
        setSelectedSlotInfo(slotInfo);
        setShowModal(true);
    }, []);

    const handleCloseModal = useCallback(() => {
        setShowModal(false);
        setSelectedEvent(null);
        setSelectedSlotInfo(null);
        setError(null);
    }, []);

    const handleNavigate = useCallback((newDate: Date) => {
        setCurrentDate(newDate);
    }, []);

    const handleView = useCallback((newView: View) => {
        setCurrentView(newView);
    }, []);

    const onRangeChange = useCallback((range: Date[] | { start: Date; end: Date }, view?: View) => {
        console.log("Range changed (not used for fetching all events):", range, "View:", view);
    }, []);

    const memoizedEvents = useMemo(() => events, [events]);

    const handleLogout = () => {
        logout();
        navigate('/login'); // ADDED THIS LINE: Redirect to login after logout
    };

    if (isLoading) return <div className={styles['loading-message']}>Loading events...</div>;
    if (error) return <div className={styles['error-message']}>{error}</div>;

    return (
        <div className={styles['calendar-container']}>
            <header className={styles['calendar-header-section']}>
                <h2 className={styles['calendar-header']}>My Calendar</h2>
                <button onClick={handleLogout} className={styles['logout-button']}>Logout</button>
            </header>

            <div className={styles['calendar-wrapper']}>
                <Calendar
                    localizer={localizer}
                    events={memoizedEvents}
                    startAccessor={(event: CalendarEvent) => event.start}
                    endAccessor={(event: CalendarEvent) => event.end}
                    titleAccessor="title"
                    style={{ height: 'calc(100vh - 120px)' }}
                    defaultView="month"
                    views={['month', 'week', 'day', 'agenda']}
                    view={currentView}
                    date={currentDate}
                    onNavigate={handleNavigate}
                    onView={handleView}
                    onSelectEvent={handleSelectEvent}
                    onSelectSlot={handleSelectSlot}
                    selectable
                    onRangeChange={onRangeChange}
                    components={{
                        event: CustomCalendarEvent,
                    }}
                />
            </div>
            {showModal && (
                <EventModal
                    event={selectedEvent}
                    slotInfo={selectedSlotInfo}
                    onClose={handleCloseModal}
                    onSave={handleEventChange}
                    onDelete={handleEventChange}
                />
            )}
        </div>
    );
};

export default CalendarComponent;
