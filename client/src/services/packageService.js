import { api } from './api.js';

export const packageService = {
  async getAll(params = {}) {
    const { data } = await api.get('/packages', { params });
    return data;
  },
  async getMine() {
    const { data } = await api.get('/packages/mine');
    return data;
  },
  async getById(id, params = {}) {
    const { data } = await api.get(`/packages/${id}`, { params });
    return data;
  },
  async create(payload) {
    const { data } = await api.post('/packages', payload);
    return data;
  },
  async update(id, payload) {
    const { data } = await api.put(`/packages/${id}`, payload);
    return data;
  },
  async remove(id) {
    const { data } = await api.delete(`/packages/${id}`);
    return data;
  },
};
