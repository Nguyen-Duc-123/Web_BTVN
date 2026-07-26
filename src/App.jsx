import React, { useState, useEffect } from 'react';
import { ThemeProvider, CssBaseline, Box } from '@mui/material';
import { googleTheme } from './theme/googleTheme';
import { dbService } from './services/db';
import { apiService } from './services/api';
import Navbar from './components/Navbar';
import AdminView from './components/AdminView';
import StudentView from './components/StudentView';
import LoginView from './components/LoginView';

// Helper to generate unique 6-digit numeric Student ID & Class Code
const generate6DigitCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export default function App() {
  // Load initial data from Database Service (localStorage / API)
  const [users, setUsers] = useState(() => dbService.getUsers());
  const [classes, setClasses] = useState(() => dbService.getClasses());
  const [students, setStudents] = useState(() => dbService.getStudents());
  const [sessions, setSessions] = useState(() => dbService.getSessions());
  const [submissions, setSubmissions] = useState(() => dbService.getSubmissions());

  // Sync with MySQL Backend Server when connected
  useEffect(() => {
    const loadBackendData = async () => {
      try {
        const isOnline = await apiService.checkBackendStatus();
        if (isOnline) {
          const remoteClasses = await apiService.getClasses();
          if (remoteClasses && remoteClasses.length > 0) {
            setClasses(remoteClasses);
          }
          const remoteSessions = await apiService.getSessions();
          if (remoteSessions && remoteSessions.length > 0) {
            setSessions(remoteSessions);
          }
        }
      } catch (err) {}
    };
    loadBackendData();
  }, []);

  // Authentication State: persist in Database to survive F5 refresh
  const [currentUser, setCurrentUser] = useState(() => dbService.getAuthUser());

  // Selected Class State: persist in Database
  const [activeClassId, setActiveClassIdState] = useState(() => {
    const savedId = dbService.getActiveClassId();
    return savedId || (classes[0]?.id || 'class-12a1');
  });

  const setActiveClassId = (classId) => {
    setActiveClassIdState(classId);
    dbService.saveActiveClassId(classId);
  };

  // Admin Modal trigger state from Navbar
  const [openCreateClassModal, setOpenCreateClassModal] = useState(false);

  // Active class object
  const activeClass = classes.find((c) => c.id === activeClassId) || classes[0];

  // Students belonging to active class
  const activeClassStudents = students.filter((s) => activeClass?.studentIds?.includes(s.id));

  // Current logged in active student object (if student role)
  const currentStudentObj = students.find((s) => s.id === currentUser?.studentId) || students[0];

  // Handle Login
  const handleLogin = (user) => {
    setCurrentUser(user);
    dbService.saveAuthUser(user);

    if (user.role === 'STUDENT') {
      const enrolledClass = classes.find((c) => c.studentIds.includes(user.studentId));
      if (enrolledClass) {
        setActiveClassId(enrolledClass.id);
      }
    }
  };

  // Handle Logout
  const handleLogout = () => {
    setCurrentUser(null);
    dbService.removeAuthUser();
  };

  // Handle New Account Registration with permanent Database persistence
  const handleRegister = ({ fullName, username, password, role }) => {
    const avatarColor = ['#1a73e8', '#e91e63', '#9c27b0', '#2e7d32', '#ff9800'][Math.floor(Math.random() * 5)];
    let studentId = null;
    let studentCode = null;

    let updatedStudents = [...students];
    let updatedClasses = [...classes];

    if (role === 'STUDENT') {
      studentId = `st-${Date.now()}`;
      studentCode = generate6DigitCode();
      const newStudentObj = {
        id: studentId,
        fullName,
        username,
        studentCode,
        avatarColor,
      };
      updatedStudents = [...updatedStudents, newStudentObj];

      // Auto-enroll new student in first available class
      if (updatedClasses.length > 0) {
        updatedClasses = updatedClasses.map((cls, idx) => {
          if (idx === 0) {
            return {
              ...cls,
              studentIds: [...cls.studentIds, studentId],
            };
          }
          return cls;
        });
      }
    }

    const newUserObj = {
      id: `usr-${Date.now()}`,
      username,
      password,
      fullName,
      role,
      studentId,
      studentCode,
      avatarColor,
    };

    const updatedUsers = [newUserObj, ...users];

    // Save permanently to Database (localStorage)
    setUsers(updatedUsers);
    dbService.saveUsers(updatedUsers);

    if (role === 'STUDENT') {
      setStudents(updatedStudents);
      dbService.saveStudents(updatedStudents);

      setClasses(updatedClasses);
      dbService.saveClasses(updatedClasses);
    }

    return newUserObj;
  };

  // Student Handler: Join Class by 6-digit Class Code / ID
  const handleJoinClassByCode = (classCodeInput) => {
    if (!currentUser || currentUser.role !== 'STUDENT') return { success: false, message: 'Bạn không có quyền học sinh!' };

    const targetClass = classes.find(
      (c) => c.code.toString().trim() === classCodeInput.trim() || c.id.toLowerCase() === classCodeInput.trim().toLowerCase()
    );

    if (!targetClass) {
      return { success: false, message: `Không tìm thấy Lớp Học nào có Mã 6 số "${classCodeInput}"!` };
    }

    const studentId = currentUser.studentId;
    if (targetClass.studentIds.includes(studentId)) {
      setActiveClassId(targetClass.id);
      return { success: true, classObj: targetClass };
    }

    // Add student to class
    const updatedClasses = classes.map((cls) => {
      if (cls.id === targetClass.id) {
        return {
          ...cls,
          studentIds: [...cls.studentIds, studentId],
        };
      }
      return cls;
    });

    setClasses(updatedClasses);
    dbService.saveClasses(updatedClasses);
    setActiveClassId(targetClass.id);

    return { success: true, classObj: targetClass };
  };

  // Admin Handler: Invite / Add Student by 6-digit Student ID
  const handleAddStudentByStudentCode = ({ studentCode, classId }) => {
    const targetStudent = students.find(
      (s) => s.studentCode === studentCode.trim() || s.id === studentCode.trim()
    );

    if (!targetStudent) {
      return { success: false, message: `Không tìm thấy học sinh nào có Mã ID 6 số "${studentCode}"!` };
    }

    const targetClass = classes.find((c) => c.id === classId);
    if (!targetClass) {
      return { success: false, message: 'Lớp học không tồn tại!' };
    }

    if (targetClass.studentIds.includes(targetStudent.id)) {
      return { success: false, message: `Học sinh ${targetStudent.fullName} (ID: ${targetStudent.studentCode}) đã có trong lớp rồi!` };
    }

    const updatedClasses = classes.map((cls) => {
      if (cls.id === classId) {
        return {
          ...cls,
          studentIds: [...cls.studentIds, targetStudent.id],
        };
      }
      return cls;
    });

    setClasses(updatedClasses);
    dbService.saveClasses(updatedClasses);

    return { success: true, student: targetStudent };
  };

  // Admin Handler: Create Class with 6-digit numeric Code
  const handleCreateClass = ({ name, code, teacherName }) => {
    const newClassId = `class-${Date.now()}`;
    const newClassCode = code && /^\d{6}$/.test(code.trim()) ? code.trim() : generate6DigitCode();
    const newClass = {
      id: newClassId,
      name,
      code: newClassCode,
      teacherName: teacherName || currentUser?.fullName || 'Thầy Nguyễn Đức',
      studentIds: [],
    };

    const updated = [...classes, newClass];
    setClasses(updated);
    dbService.saveClasses(updated);
    setActiveClassId(newClassId);
  };

  // Admin Handler: Add Student to Active Class
  const handleAddStudentToClass = ({ mode, fullName, username, studentId }) => {
    let targetStudentId = studentId;

    let updatedStudents = [...students];
    let updatedUsers = [...users];

    if (mode === 'NEW') {
      targetStudentId = `st-${Date.now()}`;
      const newStudentCode = generate6DigitCode();
      const newStudent = {
        id: targetStudentId,
        fullName,
        username,
        studentCode: newStudentCode,
        avatarColor: ['#1a73e8', '#e91e63', '#9c27b0', '#2e7d32', '#ff9800'][Math.floor(Math.random() * 5)],
      };
      const newUser = {
        id: `usr-${targetStudentId}`,
        username,
        password: '123',
        fullName,
        role: 'STUDENT',
        studentId: targetStudentId,
        studentCode: newStudentCode,
        avatarColor: newStudent.avatarColor,
      };

      updatedStudents = [...updatedStudents, newStudent];
      updatedUsers = [...updatedUsers, newUser];

      setStudents(updatedStudents);
      dbService.saveStudents(updatedStudents);

      setUsers(updatedUsers);
      dbService.saveUsers(updatedUsers);
    }

    if (targetStudentId && activeClass) {
      const updatedClasses = classes.map((cls) => {
        if (cls.id === activeClass.id) {
          return {
            ...cls,
            studentIds: Array.from(new Set([...cls.studentIds, targetStudentId])),
          };
        }
        return cls;
      });

      setClasses(updatedClasses);
      dbService.saveClasses(updatedClasses);
    }
  };

  // Admin Handler: Remove Student from Active Class
  const handleRemoveStudentFromClass = (studentId) => {
    if (!activeClass) return;
    const updatedClasses = classes.map((cls) => {
      if (cls.id === activeClass.id) {
        return {
          ...cls,
          studentIds: cls.studentIds.filter((id) => id !== studentId),
        };
      }
      return cls;
    });

    setClasses(updatedClasses);
    dbService.saveClasses(updatedClasses);
  };

  // Admin Handler: Add Lecture Material File After Session
  const handleAddSessionMaterial = (sessionId, { title, fileUrl, fileType }) => {
    const newMatObj = {
      id: `mat-${Date.now()}`,
      title: title || `Slide bài giảng ${new Date().toLocaleDateString('vi-VN')}.pdf`,
      fileUrl: fileUrl || '#',
      fileType: fileType || 'PDF',
    };

    const updatedSessions = sessions.map((sess) => {
      if (sess.id === sessionId) {
        return {
          ...sess,
          materials: [newMatObj, ...(sess.materials || [])],
        };
      }
      return sess;
    });

    setSessions(updatedSessions);
    dbService.saveSessions(updatedSessions);
  };

  // Admin Handler: Remove Lecture Material File
  const handleRemoveSessionMaterial = (sessionId, materialId) => {
    const updatedSessions = sessions.map((sess) => {
      if (sess.id === sessionId) {
        return {
          ...sess,
          materials: (sess.materials || []).filter((m) => m.id !== materialId),
        };
      }
      return sess;
    });

    setSessions(updatedSessions);
    dbService.saveSessions(updatedSessions);
  };

  // Admin Handler: Toggle Answer Key Publish
  const handleToggleAnswerKey = (assignmentId, isPublished) => {
    const updatedSessions = sessions.map((session) => {
      if (session.assignment?.id === assignmentId) {
        return {
          ...session,
          assignment: {
            ...session.assignment,
            isAnswerKeyPublished: isPublished,
          },
        };
      }
      return session;
    });

    setSessions(updatedSessions);
    dbService.saveSessions(updatedSessions);
  };

  // Admin Handler: Upload Answer Key File
  const handleUploadAnswerKey = (assignmentId, url) => {
    const updatedSessions = sessions.map((session) => {
      if (session.assignment?.id === assignmentId) {
        return {
          ...session,
          assignment: {
            ...session.assignment,
            answerKeyUrl: url,
          },
        };
      }
      return session;
    });

    setSessions(updatedSessions);
    dbService.saveSessions(updatedSessions);
  };

  // Admin Handler: Assign Homework to Entire Class with Image/PDF attachment
  const handleCreateSession = ({
    classId,
    title,
    assignmentTitle,
    dueDate,
    instructions,
    materialTitle,
    attachmentUrl,
    attachmentType,
    attachmentName,
  }) => {
    const newSessId = `sess-${Date.now()}`;
    const newAssignId = `assign-${Date.now()}`;

    const materials = [];
    if (attachmentUrl) {
      materials.push({
        id: `mat-${Date.now()}`,
        title: materialTitle || attachmentName || `File đề bài ${title}.pdf`,
        fileUrl: attachmentUrl,
        fileType: attachmentType || 'PDF',
      });
    } else {
      materials.push({
        id: `mat-${Date.now()}`,
        title: materialTitle || `Tài liệu bài giảng ${title}.pdf`,
        fileUrl: '#',
        fileType: 'PDF',
      });
    }

    const newSession = {
      id: newSessId,
      classId: classId,
      title: title,
      date: new Date().toISOString().split('T')[0],
      materials: materials,
      assignment: {
        id: newAssignId,
        title: assignmentTitle || `Bài tập về nhà - ${title}`,
        dueDate: new Date(dueDate).toISOString(),
        instructions: instructions || 'Nộp file hình ảnh bài làm tự luận hoặc PDF trước hạn.',
        isAnswerKeyPublished: false,
        answerKeyUrl: null,
        attachmentUrl: attachmentUrl || null,
        attachmentType: attachmentType || 'PDF',
        attachmentName: attachmentName || null,
      },
    };

    const updated = [newSession, ...sessions];
    setSessions(updated);
    dbService.saveSessions(updated);
  };

  // Student Handler: Submit Homework
  const handleSubmitHomework = (newSubData) => {
    const filtered = submissions.filter(
      (sub) =>
        !(sub.assignmentId === newSubData.assignmentId && sub.studentId === newSubData.studentId)
    );

    const newSubmissionObj = {
      id: `sub-${Date.now()}`,
      assignmentId: newSubData.assignmentId,
      studentId: newSubData.studentId,
      studentName: newSubData.studentName,
      submittedAt: new Date().toISOString(),
      fileType: newSubData.fileType,
      fileUrl: newSubData.fileUrl,
      note: newSubData.note,
    };

    const updated = [newSubmissionObj, ...filtered];
    setSubmissions(updated);
    dbService.saveSubmissions(updated);
  };

  return (
    <ThemeProvider theme={googleTheme}>
      <CssBaseline />
      {!currentUser ? (
        <LoginView users={users} onLogin={handleLogin} onRegister={handleRegister} />
      ) : (
        <Box sx={{ minHeight: '100vh', backgroundColor: '#f8f9fa' }}>
          {/* Top App Bar Navigation */}
          <Navbar
            currentUser={currentUser}
            onLogout={handleLogout}
            classes={classes}
            activeClassId={activeClassId}
            setActiveClassId={setActiveClassId}
            onOpenCreateClassModal={() => setOpenCreateClassModal(true)}
            onJoinClassByCode={handleJoinClassByCode}
          />

          {/* Dynamic Role Views */}
          {currentUser.role === 'ADMIN' ? (
            <AdminView
              classes={classes}
              activeClass={activeClass}
              students={activeClassStudents}
              allStudents={students}
              sessions={sessions}
              submissions={submissions}
              onToggleAnswerKey={handleToggleAnswerKey}
              onUploadAnswerKey={handleUploadAnswerKey}
              onCreateSession={handleCreateSession}
              onCreateClass={handleCreateClass}
              onAddStudentToClass={handleAddStudentToClass}
              onRemoveStudentFromClass={handleRemoveStudentFromClass}
              onAddStudentByStudentCode={handleAddStudentByStudentCode}
              onAddSessionMaterial={handleAddSessionMaterial}
              onRemoveSessionMaterial={handleRemoveSessionMaterial}
              openCreateClassModal={openCreateClassModal}
              setOpenCreateClassModal={setOpenCreateClassModal}
            />
          ) : (
            <StudentView
              activeClass={activeClass}
              sessions={sessions}
              activeStudent={currentStudentObj}
              submissions={submissions}
              onSubmitHomework={handleSubmitHomework}
            />
          )}
        </Box>
      )}
    </ThemeProvider>
  );
}
