import { api } from './api.js';

export const tripService = {
  async getMine() {
    const { data } = await api.get('/trips');
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/trips', payload);
    return data;
  },
  async getById(id) {
    const { data } = await api.get(`/trips/${id}`);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/trips/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/trips/${id}`);
    return data;
  },
  async addItineraryItem(tripId, payload) {
    const { data } = await api.post(`/trips/${tripId}/itinerary`, payload);
    return data;
  },
  async updateItineraryItem(tripId, itemId, payload) {
    const { data } = await api.put(`/trips/${tripId}/itinerary/${itemId}`, payload);
    return data;
  },
  async deleteItineraryItem(tripId, itemId) {
    const { data } = await api.delete(`/trips/${tripId}/itinerary/${itemId}`);
    return data;
  },
  async reorderItinerary(tripId, items) {
    const { data } = await api.put(`/trips/${tripId}/itinerary/reorder`, { items });
    return data;
  },
};
