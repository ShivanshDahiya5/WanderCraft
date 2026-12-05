import { api } from './api.js';

export const reviewService = {
  async getByPackage(packageId) {
    const { data } = await api.get(`/reviews/package/${packageId}`);
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/reviews', payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/reviews/${id}`);
    return data;
  },
};
