import axios from 'axios';

const API_URL = 'http://localhost:3000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' }
});

export const getSpareParts = async () => {
  const res = await api.get('/spare-parts');
  return res.data;
};

export const addSparePart = async (data) => {
  const res = await api.post('/spare-parts', data);
  return res.data;
};

export const updateSparePart = async (id, data) => {
  const res = await api.put(`/spare-parts/${id}`, data);
  return res.data;
};

export const deleteSparePart = async (id) => {
  const res = await api.delete(`/spare-parts/${id}`);
  return res.data;
};

export const addStockIn = async (data) => {
  const res = await api.post('/stock-in', data);
  return res.data;
};

export const addStockOut = async (data) => {
  const res = await api.post('/stock-out', data);
  return res.data;
};

export const getStockIn = async () => {
  const res = await api.get('/stock-in');
  return res.data;
};

export const getStockOut = async () => {
  const res = await api.get('/stock-out');
  return res.data;
};

export const updateStockOut = async (id, data) => {
  const res = await api.put(`/stock-out/${id}`, data);
  return res.data;
};

export const deleteStockOut = async (id) => {
  const res = await api.delete(`/stock-out/${id}`);
  return res.data;
};

export const getDailyStockStatus = async () => {
  const res = await api.get('/daily-stock-status');
  return res.data;
};

export const getDailyStockOutReport = async () => {
  const res = await api.get('/daily-stockout-report');
  return res.data;
};

export const register = async (data) => {
  const res = await api.post('/register', data);
  return res.data;
};

export const login = async (data) => {
  const res = await api.post('/login', data);
  return res.data;
};

export const logout = async () => {
  const res = await api.post('/logout');
  return res.data;
};

export const checkSession = async () => {
  const res = await api.get('/session');
  return res.data;
};