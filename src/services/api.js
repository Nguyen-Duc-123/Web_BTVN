import { dbService } from './db';

// Computer LAN Wi-Fi IP address for cross-device access (Mobile phones on same Wi-Fi)
const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname;
    // If accessing via local IP directly
    if (hostname !== 'localhost' && hostname !== '127.0.0.1' && !hostname.endsWith('.github.io')) {
      return `http://${hostname}:5000/api`;
    }
  }
  // Default computer Wi-Fi IP address
  return 'http://192.168.1.11:5000/api';
};

const API_BASE_URL = getApiBaseUrl();

export const apiService = {
  // Check if MySQL Backend Server is running
  checkBackendStatus: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/health`);
      if (res.ok) {
        const data = await res.json();
        return data.status === 'OK';
      }
    } catch {}

    // Retry localhost fallback
    try {
      const res = await fetch(`http://localhost:5000/api/health`);
      if (res.ok) {
        const data = await res.json();
        return data.status === 'OK';
      }
    } catch {}

    return false;
  },

  // Auth: Login
  login: async ({ username, password }) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data.user;
        throw new Error(data.message || 'Đăng nhập thất bại!');
      }
    } catch (err) {
      if (err.message && !err.message.includes('fetch')) throw err;
    }

    // Fallback to local DB
    const users = dbService.getUsers();
    const user = users.find(
      (u) => u.username.toLowerCase() === username.toLowerCase() && u.password === password
    );
    if (!user) throw new Error('Tên đăng nhập hoặc mật khẩu không chính xác!');
    return user;
  },

  // Auth: Register
  register: async (registerData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(registerData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data.user;
        throw new Error(data.message || 'Đăng ký thất bại!');
      }
    } catch (err) {
      if (err.message && !err.message.includes('fetch')) throw err;
    }

    return dbService.addUser(registerData);
  },

  // Classes: Fetch all
  getClasses: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/classes`);
      if (res.ok) {
        return await res.json();
      }
    } catch {}
    return dbService.getClasses();
  },

  // Classes: Join class by 6-digit code
  joinClass: async ({ studentId, classCode }) => {
    try {
      const res = await fetch(`${API_BASE_URL}/classes/join`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, classCode }),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data;
      }
    } catch {}
    return null;
  },

  // Sessions: Fetch all
  getSessions: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/sessions`);
      if (res.ok) {
        return await res.json();
      }
    } catch {}
    return dbService.getSessions();
  },

  // Submissions: Submit homework
  submitHomework: async (submissionData) => {
    try {
      const res = await fetch(`${API_BASE_URL}/submissions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data.submission;
      }
    } catch {}
    return null;
  },
};
