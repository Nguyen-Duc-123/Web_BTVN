import express from 'express';
import cors from 'cors';
import pool from './db.js';

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Root Route
app.get('/', (req, res) => {
  res.json({ status: 'OK', message: 'Math BTVN MySQL Backend Express Server is running smoothly!' });
});

// Health Check
app.get('/api/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1');
    res.json({ status: 'OK', message: 'MySQL Database Connected!', rows });
  } catch (error) {
    res.status(500).json({ status: 'ERROR', message: error.message });
  }
});

// AUTH: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const [users] = await pool.query(
      'SELECT id, username, password, full_name AS fullName, role, student_id AS studentId, student_code AS studentCode, avatar_color AS avatarColor FROM users WHERE LOWER(username) = LOWER(?)',
      [username]
    );

    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'Tên đăng nhập không tồn tại!' });
    }

    const user = users[0];
    if (user.password !== password) {
      return res.status(401).json({ success: false, message: 'Mật khẩu không chính xác!' });
    }

    delete user.password;
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// AUTH: Register New User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { fullName, username, password, role } = req.body;

    const [existing] = await pool.query('SELECT id FROM users WHERE LOWER(username) = LOWER(?)', [username]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: `Tên đăng nhập "${username}" đã tồn tại trên hệ thống!` });
    }

    const avatarColor = ['#1a73e8', '#e91e63', '#9c27b0', '#2e7d32', '#ff9800'][Math.floor(Math.random() * 5)];
    let studentId = null;
    let studentCode = null;

    if (role === 'STUDENT') {
      studentId = `st-${Date.now()}`;
      studentCode = Math.floor(100000 + Math.random() * 900000).toString();
    }

    const userId = `usr-${Date.now()}`;

    await pool.query(
      'INSERT INTO users (id, username, password, full_name, role, student_id, student_code, avatar_color) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, username, password, fullName, role, studentId, studentCode, avatarColor]
    );

    const newUser = {
      id: userId,
      username,
      fullName,
      role,
      studentId,
      studentCode,
      avatarColor,
    };

    // Auto-enroll student into first available class
    if (role === 'STUDENT') {
      const [classes] = await pool.query('SELECT id FROM classes LIMIT 1');
      if (classes.length > 0) {
        await pool.query('INSERT IGNORE INTO class_students (class_id, student_id) VALUES (?, ?)', [classes[0].id, studentId]);
      }
    }

    res.json({ success: true, user: newUser });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CLASSES: Get all classes
app.get('/api/classes', async (req, res) => {
  try {
    const [classes] = await pool.query('SELECT id, name, code, teacher_name AS teacherName FROM classes');
    const [classStudents] = await pool.query('SELECT class_id AS classId, student_id AS studentId FROM class_students');

    const result = classes.map((cls) => ({
      ...cls,
      studentIds: classStudents.filter((cs) => cs.classId === cls.id).map((cs) => cs.studentId),
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// CLASSES: Create Class (6-digit numeric code)
app.post('/api/classes', async (req, res) => {
  try {
    const { name, code, teacherName } = req.body;
    const newClassId = `class-${Date.now()}`;
    const newCode = code && /^\d{6}$/.test(code.trim()) ? code.trim() : Math.floor(100000 + Math.random() * 900000).toString();

    await pool.query('INSERT INTO classes (id, name, code, teacher_name) VALUES (?, ?, ?, ?)', [
      newClassId,
      name,
      newCode,
      teacherName || 'Thầy Nguyễn Đức',
    ]);

    const newClass = {
      id: newClassId,
      name,
      code: newCode,
      teacherName: teacherName || 'Thầy Nguyễn Đức',
      studentIds: [],
    };

    res.json({ success: true, class: newClass });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CLASSES: Student Join Class by 6-digit Code
app.post('/api/classes/join', async (req, res) => {
  try {
    const { studentId, classCode } = req.body;
    const [classes] = await pool.query('SELECT * FROM classes WHERE code = ? OR id = ?', [classCode.trim(), classCode.trim()]);

    if (classes.length === 0) {
      return res.status(404).json({ success: false, message: `Không tìm thấy lớp học nào có mã 6 số "${classCode}"!` });
    }

    const cls = classes[0];
    await pool.query('INSERT IGNORE INTO class_students (class_id, student_id) VALUES (?, ?)', [cls.id, studentId]);

    res.json({ success: true, classObj: cls });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CLASSES: Admin Add Student to Class
app.post('/api/classes/add-student', async (req, res) => {
  try {
    const { classId, studentCode } = req.body;
    const [students] = await pool.query('SELECT student_id AS studentId, full_name AS fullName, student_code AS studentCode FROM users WHERE student_code = ? OR student_id = ?', [studentCode.trim(), studentCode.trim()]);

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: `Không tìm thấy học sinh nào có mã ID 6 số "${studentCode}"!` });
    }

    const student = students[0];
    await pool.query('INSERT IGNORE INTO class_students (class_id, student_id) VALUES (?, ?)', [classId, student.studentId]);

    res.json({ success: true, student });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// SESSIONS: Get Sessions & Materials
app.get('/api/sessions', async (req, res) => {
  try {
    const [sessions] = await pool.query(`
      SELECT 
        id, class_id AS classId, title, date, 
        assignment_id AS assignmentId, assignment_title AS assignmentTitle, 
        due_date AS dueDate, instructions, is_answer_key_published AS isAnswerKeyPublished, 
        answer_key_url AS answerKeyUrl, attachment_url AS attachmentUrl, 
        attachment_type AS attachmentType, attachment_name AS attachmentName 
      FROM sessions ORDER BY created_at DESC
    `);

    const [materials] = await pool.query('SELECT id, session_id AS sessionId, title, file_url AS fileUrl, file_type AS fileType FROM materials');

    const result = sessions.map((sess) => ({
      id: sess.id,
      classId: sess.classId,
      title: sess.title,
      date: sess.date,
      materials: materials.filter((m) => m.sessionId === sess.id),
      assignment: sess.assignmentId ? {
        id: sess.assignmentId,
        title: sess.assignmentTitle,
        dueDate: sess.dueDate,
        instructions: sess.instructions,
        isAnswerKeyPublished: Boolean(sess.isAnswerKeyPublished),
        answerKeyUrl: sess.answerKeyUrl,
        attachmentUrl: sess.attachmentUrl,
        attachmentType: sess.attachmentType,
        attachmentName: sess.attachmentName,
      } : null,
    }));

    res.json(result);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// SESSIONS: Create Session / Assign Homework
app.post('/api/sessions', async (req, res) => {
  try {
    const { classId, title, assignmentTitle, dueDate, instructions, materialTitle, attachmentUrl, attachmentType, attachmentName } = req.body;
    const sessId = `sess-${Date.now()}`;
    const assignId = `assign-${Date.now()}`;

    await pool.query(`
      INSERT INTO sessions 
        (id, class_id, title, date, assignment_id, assignment_title, due_date, instructions, attachment_url, attachment_type, attachment_name) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      sessId, classId, title, new Date().toISOString().split('T')[0],
      assignId, assignmentTitle || `Bài tập về nhà - ${title}`,
      dueDate, instructions, attachmentUrl || null, attachmentType || 'PDF', attachmentName || null
    ]);

    const matId = `mat-${Date.now()}`;
    const matTitle = materialTitle || attachmentName || `Tài liệu bài giảng ${title}.pdf`;
    await pool.query('INSERT INTO materials (id, session_id, title, file_url, file_type) VALUES (?, ?, ?, ?, ?)', [
      matId, sessId, matTitle, attachmentUrl || '#', attachmentType || 'PDF'
    ]);

    res.json({ success: true, sessionId: sessId });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// MATERIALS: Add Material File
app.post('/api/materials', async (req, res) => {
  try {
    const { sessionId, title, fileUrl, fileType } = req.body;
    const matId = `mat-${Date.now()}`;
    await pool.query('INSERT INTO materials (id, session_id, title, file_url, file_type) VALUES (?, ?, ?, ?, ?)', [
      matId, sessionId, title, fileUrl || '#', fileType || 'PDF'
    ]);
    res.json({ success: true, material: { id: matId, sessionId, title, fileUrl, fileType } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// SUBMISSIONS: Get All Submissions
app.get('/api/submissions', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        id, assignment_id AS assignmentId, student_id AS studentId, 
        student_name AS studentName, submitted_at AS submittedAt, 
        file_type AS fileType, file_url AS fileUrl, note 
      FROM submissions ORDER BY created_at DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// SUBMISSIONS: Submit Homework
app.post('/api/submissions', async (req, res) => {
  try {
    const { assignmentId, studentId, studentName, fileType, fileUrl, note } = req.body;
    const subId = `sub-${Date.now()}`;
    const submittedAt = new Date().toISOString();

    await pool.query('DELETE FROM submissions WHERE assignment_id = ? AND student_id = ?', [assignmentId, studentId]);
    await pool.query(`
      INSERT INTO submissions (id, assignment_id, student_id, student_name, submitted_at, file_type, file_url, note)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [subId, assignmentId, studentId, studentName, submittedAt, fileType, fileUrl, note]);

    res.json({ success: true, submission: { id: subId, assignmentId, studentId, studentName, submittedAt, fileType, fileUrl, note } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 MySQL Backend Express Server running on http://localhost:${PORT}`);
});
