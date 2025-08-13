// frontend/src/api/eventApi.ts

import axios from 'axios';
import type { Event, EventPayload, ShareRequest, ShareResponse } from '../types';
import { API_BASE_URL } from '../config';

const API_URL = `${API_BASE_URL}/events`;

const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const eventApi = {
  getEvents: async (startMillis?: number, endMillis?: number): Promise<Event[]> => {
    console.log('eventApi.getEvents called. Start:', startMillis, 'End:', endMillis);
    try {
      const params = new URLSearchParams();
      if (startMillis) {
        params.append('startMillis', startMillis.toString());
      }
      if (endMillis) {
        params.append('endMillis', endMillis.toString());
      }
      const response = await axios.get<Event[]>(`${API_URL}?${params.toString()}`, {
        headers: getAuthHeaders(),
      });
      console.log('eventApi.getEvents response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error fetching events:', error);
      throw error;
    }
  },

  getEventById: async (id: number): Promise<Event> => {
    console.log('eventApi.getEventById called for ID:', id);
    try {
      const response = await axios.get<Event>(`${API_URL}/${id}`, {
        headers: getAuthHeaders(),
      });
      console.log('eventApi.getEventById response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error fetching event with ID ${id}:`, error);
      throw error;
    }
  },

  createEvent: async (eventPayload: EventPayload): Promise<Event> => {
    console.log('eventApi.createEvent called with payload:', eventPayload);
    try {
      const response = await axios.post<Event>(API_URL, eventPayload, {
        headers: getAuthHeaders(),
      });
      console.log('eventApi.createEvent response:', response.data);
      return response.data;
    } catch (error) {
      console.error('Error creating event:', error);
      throw error;
    }
  },

  updateEvent: async (id: number, eventPayload: EventPayload): Promise<Event> => {
    console.log('eventApi.updateEvent called for ID:', id, 'with payload:', eventPayload);
    try {
      const response = await axios.put<Event>(`${API_URL}/${id}`, eventPayload, {
        headers: getAuthHeaders(),
      });
      console.log('eventApi.updateEvent response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error updating event with ID ${id}:`, error);
      throw error;
    }
  },

  deleteEvent: async (id: number): Promise<void> => {
    console.log('eventApi.deleteEvent called for ID:', id);
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: getAuthHeaders(),
      });
      console.log('eventApi.deleteEvent successful for ID:', id);
    } catch (error) {
      console.error(`Error deleting event with ID ${id}:`, error);
      throw error;
    }
  },

  inviteUserToEvent: async (eventId: number, shareRequest: ShareRequest): Promise<ShareResponse> => {
    console.log('eventApi.inviteUserToEvent called for event ID:', eventId, 'with request:', shareRequest);
    try {
      const response = await axios.post<ShareResponse>(`${API_URL}/${eventId}/share/invite`, shareRequest, {
        headers: getAuthHeaders(),
      });
      console.log('eventApi.inviteUserToEvent response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error inviting user to event ${eventId}:`, error);
      throw error;
    }
  },

  generateShareLink: async (eventId: number): Promise<ShareResponse> => {
    console.log('eventApi.generateShareLink called for event ID:', eventId);
    try {
      const response = await axios.post<ShareResponse>(`${API_URL}/${eventId}/share/link`, {}, {
        headers: getAuthHeaders(),
      });
      console.log('eventApi.generateShareLink response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error generating share link for event ${eventId}:`, error);
      throw error;
    }
  },

  acceptShareInvitation: async (shareCode: string): Promise<Event> => {
    console.log('eventApi.acceptShareInvitation called with share code:', shareCode);
    try {
      const response = await axios.get<Event>(`${API_URL}/accept-invite/${shareCode}`);
      console.log('eventApi.acceptShareInvitation response:', response.data);
      return response.data;
    } catch (error) {
      console.error(`Error accepting share invitation with code ${shareCode}:`, error);
      throw error;
    }
  },
};
