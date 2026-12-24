import { api } from './api.js';

// Public
export const fetchTableMenu = (tableToken) =>
  api.get(`/public/tables/${encodeURIComponent(tableToken)}/menu`).then((r) => r.data.data);

export const submitOrder = (payload, idempotencyKey) =>
  api
    .post('/public/orders', payload, {
      headers: idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : undefined,
    })
    .then((r) => r.data.data);

export const fetchOrderTracking = (trackingToken) =>
  api.get(`/public/orders/track/${encodeURIComponent(trackingToken)}`).then((r) => r.data.data);

// Auth
export const loginApi = (credentials) =>
  api.post('/auth/login', credentials).then((r) => r.data.data);
export const logoutApi = () => api.post('/auth/logout').then((r) => r.data);
export const fetchMe = () => api.get('/auth/me').then((r) => r.data.data);

// Dashboard
export const fetchDashboard = () => api.get('/admin/dashboard').then((r) => r.data.data);

// Categories
export const fetchCategories = () => api.get('/admin/categories').then((r) => r.data.data);
export const createCategory = (body) => api.post('/admin/categories', body).then((r) => r.data.data);
export const updateCategory = (id, body) =>
  api.patch(`/admin/categories/${id}`, body).then((r) => r.data.data);
export const deleteCategory = (id) => api.delete(`/admin/categories/${id}`).then((r) => r.data);

// Menu
export const fetchAdminMenu = (params) =>
  api.get('/admin/menu', { params }).then((r) => r.data.data);
export const createMenuItem = (body) => api.post('/admin/menu', body).then((r) => r.data.data);
export const updateMenuItem = (id, body) =>
  api.patch(`/admin/menu/${id}`, body).then((r) => r.data.data);
export const toggleMenuAvailability = (id, isAvailable) =>
  api.patch(`/admin/menu/${id}/availability`, { isAvailable }).then((r) => r.data.data);
export const archiveMenuItem = (id) => api.delete(`/admin/menu/${id}`).then((r) => r.data.data);

// Tables
export const fetchTables = () => api.get('/admin/tables').then((r) => r.data.data);
export const createTable = (body) => api.post('/admin/tables', body).then((r) => r.data.data);
export const updateTable = (id, body) =>
  api.patch(`/admin/tables/${id}`, body).then((r) => r.data.data);
export const setTableActive = (id, isActive) =>
  api.patch(`/admin/tables/${id}/active`, { isActive }).then((r) => r.data.data);
export const regenerateTableQr = (id) =>
  api.post(`/admin/tables/${id}/regenerate-qr`).then((r) => r.data.data);

// Orders
export const fetchOrders = (params) =>
  api.get('/admin/orders', { params }).then((r) => r.data.data);
export const fetchOrderById = (id) => api.get(`/admin/orders/${id}`).then((r) => r.data.data);
export const patchOrderStatus = (id, status) =>
  api.patch(`/admin/orders/${id}/status`, { status }).then((r) => r.data.data);
export const patchPaymentStatus = (id, paymentStatus) =>
  api.patch(`/admin/orders/${id}/payment-status`, { paymentStatus }).then((r) => r.data.data);

// Staff
export const fetchStaff = () => api.get('/admin/staff').then((r) => r.data.data);
export const createStaff = (body) => api.post('/admin/staff', body).then((r) => r.data.data);
export const updateStaff = (id, body) =>
  api.patch(`/admin/staff/${id}`, body).then((r) => r.data.data);
