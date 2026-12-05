import { api } from './api.js';

export const adminService = {
  async getReports() {
    const { data } = await api.get('/admin/reports');
    return data;
  },
  async getUsers(params = {}) {
    const { data } = await api.get('/admin/users', { params });
    return data;
  },
  async updateUser(id, payload) {
    const { data } = await api.put(`/admin/users/${id}`, payload);
    return data;
  },
  async getPackages(params = {}) {
    const { data } = await api.get('/admin/packages', { params });
    return data;
  },
  async updatePackageStatus(id, status) {
    const { data } = await api.put(`/admin/packages/${id}/status`, { status });
    return data;
  },
  async getBookings(params = {}) {
    const { data } = await api.get('/admin/bookings', { params });
    return data;
  },
  async overrideBooking(id, payload) {
    const { data } = await api.put(`/admin/bookings/${id}/override`, payload);
    return data;
  },
};
