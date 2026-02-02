/**
 * Admin Panel Context and Utilities
 * Shared state and helpers for admin dashboard
 */

import React, { createContext, useContext, useState, useRef, useCallback } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
export const API = `${BACKEND_URL}/api`;

// Helper to safely extract error message from API responses (handles Pydantic validation errors)
export const getErrorMessage = (error, fallback = 'An error occurred') => {
  try {
    const detail = error?.response?.data?.detail;
    if (typeof detail === 'string') return String(detail);
    if (Array.isArray(detail)) {
      return detail.map(e => {
        if (typeof e === 'string') return e;
        if (e && typeof e.msg === 'string') return e.msg;
        return String(fallback);
      }).join(', ');
    }
    return String(fallback);
  } catch (e) {
    return String(fallback);
  }
};

// Safe toast wrapper to ensure we never pass objects to toast
export const safeToast = {
  error: (msg) => toast.error(typeof msg === 'string' ? msg : 'An error occurred'),
  success: (msg) => toast.success(typeof msg === 'string' ? msg : 'Success'),
  info: (msg) => toast.info(typeof msg === 'string' ? msg : 'Info'),
};

// Get admin token
export const getAdminToken = () => localStorage.getItem('admin_token');
export const getAdminEmail = () => localStorage.getItem('admin_email');

// Helper to convert filter values for API (skip 'all' values)
export const getFilterParam = (value) => value === 'all' ? '' : value;

// Admin Context for shared state
const AdminContext = createContext(null);

export const AdminProvider = ({ children }) => {
  const [adminToken] = useState(() => getAdminToken());
  const [adminEmail] = useState(() => getAdminEmail());

  const value = {
    adminToken,
    adminEmail,
  };

  return (
    <AdminContext.Provider value={value}>
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const context = useContext(AdminContext);
  if (!context) {
    throw new Error('useAdmin must be used within AdminProvider');
  }
  return context;
};

export default AdminContext;
