import { INITIAL_DATA } from '../mockData';

const KEYS = {
  USERS: 'math_lms_users_v1',
  CLASSES: 'math_lms_classes_v1',
  STUDENTS: 'math_lms_students_v1',
  SESSIONS: 'math_lms_sessions_v1',
  SUBMISSIONS: 'math_lms_submissions_v1',
  AUTH_USER: 'math_lms_auth_user_v1',
  ACTIVE_CLASS_ID: 'math_lms_active_class_id_v1',
};

// Initialize Database with INITIAL_DATA if first time or upgrade old class codes to 6-digit numeric codes
export const initDB = () => {
  if (!localStorage.getItem(KEYS.USERS)) {
    localStorage.setItem(KEYS.USERS, JSON.stringify(INITIAL_DATA.users));
  }
  
  if (!localStorage.getItem(KEYS.CLASSES)) {
    localStorage.setItem(KEYS.CLASSES, JSON.stringify(INITIAL_DATA.classes));
  } else {
    // Migration: ensure class codes are converted to 6-digit numeric strings
    try {
      const existingClasses = JSON.parse(localStorage.getItem(KEYS.CLASSES)) || [];
      let updated = false;
      const migrated = existingClasses.map((cls) => {
        if (cls.code === 'MATH12-A1') {
          updated = true;
          return { ...cls, code: '839201' };
        }
        if (cls.code === 'MATH12-A2') {
          updated = true;
          return { ...cls, code: '572910' };
        }
        // If code is not 6 digits, generate a 6-digit numeric code
        if (!/^\d{6}$/.test(cls.code)) {
          updated = true;
          return { ...cls, code: Math.floor(100000 + Math.random() * 900000).toString() };
        }
        return cls;
      });

      if (updated) {
        localStorage.setItem(KEYS.CLASSES, JSON.stringify(migrated));
      }
    } catch {
      localStorage.setItem(KEYS.CLASSES, JSON.stringify(INITIAL_DATA.classes));
    }
  }

  if (!localStorage.getItem(KEYS.STUDENTS)) {
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(INITIAL_DATA.students));
  }
  if (!localStorage.getItem(KEYS.SESSIONS)) {
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(INITIAL_DATA.sessions));
  }
  if (!localStorage.getItem(KEYS.SUBMISSIONS)) {
    localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(INITIAL_DATA.submissions));
  }
};

export const dbService = {
  // Session / Auth Persistence
  getAuthUser: () => {
    try {
      const data = localStorage.getItem(KEYS.AUTH_USER);
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  },
  saveAuthUser: (user) => {
    if (user) {
      localStorage.setItem(KEYS.AUTH_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.AUTH_USER);
    }
  },
  removeAuthUser: () => {
    localStorage.removeItem(KEYS.AUTH_USER);
  },

  // Active Class Persistence
  getActiveClassId: () => {
    return localStorage.getItem(KEYS.ACTIVE_CLASS_ID) || null;
  },
  saveActiveClassId: (classId) => {
    if (classId) {
      localStorage.setItem(KEYS.ACTIVE_CLASS_ID, classId);
    }
  },

  // Users
  getUsers: () => {
    initDB();
    try {
      return JSON.parse(localStorage.getItem(KEYS.USERS)) || [];
    } catch {
      return INITIAL_DATA.users;
    }
  },
  saveUsers: (users) => {
    localStorage.setItem(KEYS.USERS, JSON.stringify(users));
  },
  addUser: (user) => {
    const users = dbService.getUsers();
    const updated = [user, ...users];
    dbService.saveUsers(updated);
    return updated;
  },

  // Classes
  getClasses: () => {
    initDB();
    try {
      return JSON.parse(localStorage.getItem(KEYS.CLASSES)) || [];
    } catch {
      return INITIAL_DATA.classes;
    }
  },
  saveClasses: (classes) => {
    localStorage.setItem(KEYS.CLASSES, JSON.stringify(classes));
  },

  // Students
  getStudents: () => {
    initDB();
    try {
      return JSON.parse(localStorage.getItem(KEYS.STUDENTS)) || [];
    } catch {
      return INITIAL_DATA.students;
    }
  },
  saveStudents: (students) => {
    localStorage.setItem(KEYS.STUDENTS, JSON.stringify(students));
  },

  // Sessions
  getSessions: () => {
    initDB();
    try {
      return JSON.parse(localStorage.getItem(KEYS.SESSIONS)) || [];
    } catch {
      return INITIAL_DATA.sessions;
    }
  },
  saveSessions: (sessions) => {
    localStorage.setItem(KEYS.SESSIONS, JSON.stringify(sessions));
  },

  // Submissions
  getSubmissions: () => {
    initDB();
    try {
      return JSON.parse(localStorage.getItem(KEYS.SUBMISSIONS)) || [];
    } catch {
      return INITIAL_DATA.submissions;
    }
  },
  saveSubmissions: (submissions) => {
    localStorage.setItem(KEYS.SUBMISSIONS, JSON.stringify(submissions));
  },

  // Helper to reset database
  resetDatabase: () => {
    localStorage.removeItem(KEYS.USERS);
    localStorage.removeItem(KEYS.CLASSES);
    localStorage.removeItem(KEYS.STUDENTS);
    localStorage.removeItem(KEYS.SESSIONS);
    localStorage.removeItem(KEYS.SUBMISSIONS);
    localStorage.removeItem(KEYS.AUTH_USER);
    localStorage.removeItem(KEYS.ACTIVE_CLASS_ID);
    initDB();
  },
};
