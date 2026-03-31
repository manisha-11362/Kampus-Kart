import api from './api';

const getItems = (params) => api.get('/items', { params });

const getItemById = (id) => api.get(`/items/${id}`);

const getMyItems = () => api.get('/items/my');

const createItem = (formData) =>
  api.post('/items', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

const updateItem = (id, data) => api.put(`/items/${id}`, data);

const deleteItem = (id) => api.delete(`/items/${id}`);

const reportItem = (id, data) => api.post(`/items/${id}/report`, data);

const getCategories = () => api.get('/items/categories');

const searchAutocomplete = (q) =>
  api.get('/items/search/autocomplete', { params: { q } });

export default {
  getItems,
  getItemById,
  getMyItems,
  createItem,
  updateItem,
  deleteItem,
  reportItem,
  getCategories,
  searchAutocomplete,
};