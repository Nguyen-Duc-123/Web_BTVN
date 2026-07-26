import { dbService } from './db';

// User's active Localtunnel HTTPS URL connecting to MySQL Express Backend
const API_BASE_URL = 'https://seven-baboons-admire.loca.lt/api';

export const apiService = {
  // Check if MySQL Backend Server is running
  checkBackendStatus: async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/health`, {
        headers: { 'Bypass-Tunnel-Remainder': 'true' }
      });
      if (res.ok) {
        const data = await res.json();
        return data.status === 'OK';
      }
    } catch {}

    // Fallback local check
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
        headers: { 
          'Content-Type': 'application/json',
          'Bypass-Tunnel-Remainder': 'true'
        },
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
        headers: { 
          'Content-Type': 'application/json',
          'Bypass-Tunnel-Remainder': 'true'
        },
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
      const res = await fetch(`${API_BASE_URL}/classes`, {
        headers: { 'Bypass-Tunnel-Remainder': 'true' }
      });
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
        headers: { 
          'Content-Type': 'application/json',
          'Bypass-Tunnel-Remainder': 'true'
        },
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
      const res = await fetch(`${API_BASE_URL}/sessions`, {
        headers: { 'Bypass-Tunnel-Remainder': 'true' }
      });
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
        headers: { 
          'Content-Type': 'application/json',
          'Bypass-Tunnel-Remainder': 'true'
        },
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
