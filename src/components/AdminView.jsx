import React, { useState } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Avatar,
  Paper,
  Switch,
  FormControlLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
  Alert,
  IconButton,
  Tooltip,
  Tab,
  Tabs,
} from '@mui/material';
import {
  Add as AddIcon,
  CheckCircle as CheckIcon,
  Cancel as CancelIcon,
  Visibility as ViewIcon,
  CloudUpload as UploadIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
  Task as AssignmentIcon,
  PersonAdd as PersonAddIcon,
  Group as GroupIcon,
  Class as ClassIcon,
  DeleteOutline as DeleteIcon,
  CheckCircleOutline as PublishedIcon,
  Badge as BadgeIcon,
  Search as SearchIcon,
  Send as SendIcon,
  AttachFile as AttachIcon,
  MenuBook as BookIcon,
} from '@mui/icons-material';
import FileViewerModal from './FileViewerModal';

export default function AdminView({
  classes,
  activeClass,
  students,
  allStudents,
  sessions,
  submissions,
  onToggleAnswerKey,
  onUploadAnswerKey,
  onCreateSession,
  onCreateClass,
  onAddStudentToClass,
  onRemoveStudentFromClass,
  onAddStudentByStudentCode,
  onAddSessionMaterial,
  onRemoveSessionMaterial,
  openCreateClassModal,
  setOpenCreateClassModal,
}) {
  const [selectedSessionId, setSelectedSessionId] = useState(sessions[0]?.id || '');
  const [viewingFile, setViewingFile] = useState(null);

  // New Session / Homework Dialog state
  const [openCreateSessionModal, setOpenCreateSessionModal] = useState(false);
  const [newSessionTitle, setNewSessionTitle] = useState('');
  const [newAssignmentTitle, setNewAssignmentTitle] = useState('');
  const [newSessionDueDate, setNewSessionDueDate] = useState('2026-07-30T23:59');
  const [newInstructions, setNewInstructions] = useState('Trình bày chi tiết phần tự luận ra giấy, chụp ảnh rõ nét hoặc nộp file PDF duy nhất trước hạn.');
  const [newMaterialTitle, setNewMaterialTitle] = useState('');

  // Attachment state for homework
  const [attachmentFile, setAttachmentFile] = useState(null);
  const [attachmentUrl, setAttachmentUrl] = useState(null);
  const [attachmentType, setAttachmentType] = useState('PDF');
  const [attachmentName, setAttachmentName] = useState('');

  // Add Lecture Material Dialog state
  const [openAddMaterialModal, setOpenAddMaterialModal] = useState(false);
  const [materialTitleInput, setMaterialTitleInput] = useState('');
  const [materialFileUrl, setMaterialFileUrl] = useState(null);
  const [materialFileType, setMaterialFileType] = useState('PDF');
  const [materialFileName, setMaterialFileName] = useState('');

  // New Class Dialog state
  const [newClassName, setNewClassName] = useState('');
  const [newClassCode, setNewClassCode] = useState('');
  const [newClassTeacher, setNewClassTeacher] = useState('Thầy Nguyễn Đức');

  // Add Student Modal state
  const [openAddStudentModal, setOpenAddStudentModal] = useState(false);
  const [addStudentMode, setAddStudentMode] = useState('BY_CODE'); // 'BY_CODE', 'NEW', or 'EXISTING'
  
  // By Code state
  const [searchStudentCode, setSearchStudentCode] = useState('');
  const [codeAddError, setCodeAddError] = useState('');
  const [codeAddSuccess, setCodeAddSuccess] = useState('');

  // New Student state
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentUsername, setNewStudentUsername] = useState('');
  const [selectedExistingStudentId, setSelectedExistingStudentId] = useState('');

  // Class sessions
  const classSessions = sessions.filter((s) => s.classId === activeClass?.id);
  const currentSession = classSessions.find((s) => s.id === selectedSessionId) || classSessions[0];
  const assignment = currentSession?.assignment;
  const materials = currentSession?.materials || [];

  // Filter submissions for current selected assignment
  const currentSubmissions = submissions.filter((sub) => sub.assignmentId === assignment?.id);

  const getStudentSubmission = (studentId) => {
    return currentSubmissions.find((sub) => sub.studentId === studentId);
  };

  const handleAssignmentFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isPdf = file.type === 'application/pdf';
    const type = isPdf ? 'PDF' : 'IMAGE';
    setAttachmentFile(file);
    setAttachmentType(type);
    setAttachmentName(file.name);

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setAttachmentUrl(reader.result);
      reader.readAsDataURL(file);
    } else {
      setAttachmentUrl(URL.createObjectURL(file));
    }
  };

  const handleMaterialFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const isPdf = file.type === 'application/pdf';
    const type = isPdf ? 'PDF' : 'IMAGE';
    setMaterialFileType(type);
    setMaterialFileName(file.name);
    if (!materialTitleInput) {
      setMaterialTitleInput(file.name);
    }

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = () => setMaterialFileUrl(reader.result);
      reader.readAsDataURL(file);
    } else {
      setMaterialFileUrl(URL.createObjectURL(file));
    }
  };

  // Add Lecture Material Submit
  const handleAddMaterialSubmit = () => {
    if (!currentSession || !materialTitleInput) return;
    onAddSessionMaterial(currentSession.id, {
      title: materialTitleInput,
      fileUrl: materialFileUrl || '#',
      fileType: materialFileType,
    });

    setOpenAddMaterialModal(false);
    setMaterialTitleInput('');
    setMaterialFileUrl(null);
    setMaterialFileName('');
  };

  // Create Session & Assign Homework Submit
  const handleCreateSessionSubmit = () => {
    if (!newSessionTitle || !activeClass) return;
    onCreateSession({
      classId: activeClass.id,
      title: newSessionTitle,
      assignmentTitle: newAssignmentTitle || `Bài Tập Về Nhà - ${newSessionTitle}`,
      dueDate: newSessionDueDate,
      instructions: newInstructions,
      materialTitle: newMaterialTitle || attachmentName || `Bài giảng & Đề bài ${newSessionTitle}.pdf`,
      attachmentUrl: attachmentUrl,
      attachmentType: attachmentType,
      attachmentName: attachmentName,
    });

    setOpenCreateSessionModal(false);
    setNewSessionTitle('');
    setNewAssignmentTitle('');
    setNewMaterialTitle('');
    setAttachmentFile(null);
    setAttachmentUrl(null);
    setAttachmentName('');
  };

  // Create Class Submit
  const handleCreateClassSubmit = () => {
    if (!newClassName) return;
    onCreateClass({
      name: newClassName,
      code: newClassCode || `MATH-${Math.floor(1000 + Math.random() * 9000)}`,
      teacherName: newClassTeacher,
    });
    setOpenCreateClassModal(false);
    setNewClassName('');
    setNewClassCode('');
  };

  // Add Student Submit
  const handleAddStudentSubmit = () => {
    setCodeAddError('');
    setCodeAddSuccess('');

    if (addStudentMode === 'BY_CODE') {
      if (!searchStudentCode.trim()) {
        setCodeAddError('Vui lòng nhập ID 6 số của học sinh.');
        return;
      }

      const res = onAddStudentByStudentCode({
        studentCode: searchStudentCode.trim(),
        classId: activeClass.id,
      });

      if (res.success) {
        setCodeAddSuccess(`Đã mời thành công học sinh ${res.student.fullName} (ID: ${res.student.studentCode}) vào lớp!`);
        setTimeout(() => {
          setOpenAddStudentModal(false);
          setSearchStudentCode('');
          setCodeAddSuccess('');
        }, 1200);
      } else {
        setCodeAddError(res.message);
      }
    } else if (addStudentMode === 'NEW') {
      if (!newStudentName || !newStudentUsername) return;
      onAddStudentToClass({
        mode: 'NEW',
        fullName: newStudentName,
        username: newStudentUsername,
      });
      setOpenAddStudentModal(false);
      setNewStudentName('');
      setNewStudentUsername('');
    } else {
      if (!selectedExistingStudentId) return;
      onAddStudentToClass({
        mode: 'EXISTING',
        studentId: selectedExistingStudentId,
      });
      setOpenAddStudentModal(false);
      setSelectedExistingStudentId('');
    }
  };

  const handleAnswerKeyFileChange = (e) => {
    const file = e.target.files[0];
    if (file && assignment) {
      const fakeUrl = URL.createObjectURL(file);
      onUploadAnswerKey(assignment.id, fakeUrl);
    }
  };

  // Students not currently in this active class
  const unassignedStudents = allStudents.filter(
    (st) => !activeClass?.studentIds?.includes(st.id)
  );

  // Stats calculation
  const totalStudentsInClass = students.length;
  const submittedCount = currentSubmissions.length;
  const submissionRate = Math.round((submittedCount / totalStudentsInClass) * 100) || 0;

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1200, mx: 'auto' }}>
      {/* Active Class Header Card with Admin Actions */}
      <Paper
        elevation={2}
        sx={{
          p: 3,
          mb: 4,
          borderRadius: 3,
          background: 'linear-gradient(135deg, #ffffff 0%, #f4f6f9 100%)',
          borderLeft: '6px solid #1a73e8',
        }}
      >
        <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar sx={{ bgcolor: '#1a73e8', width: 50, height: 50 }}>
              <ClassIcon fontSize="large" />
            </Avatar>
            <Box>
              <Typography variant="h5" fontWeight="bold" color="#1a73e8">
                {activeClass?.name || 'Chưa chọn lớp'}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Giáo viên phụ trách: <strong>{activeClass?.teacherName}</strong> | Mã/ID Lớp (6 số): <strong>{activeClass?.code}</strong>
              </Typography>
            </Box>
          </Box>

          {/* Admin Exclusive Buttons */}
          <Box display="flex" gap={1.5} flexWrap="wrap">
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddIcon />}
              onClick={() => setOpenCreateClassModal(true)}
              disableElevation
              sx={{ borderRadius: 6, px: 2.5 }}
            >
              + Tạo Lớp Học Mới
            </Button>

            <Button
              variant="outlined"
              color="primary"
              startIcon={<PersonAddIcon />}
              onClick={() => setOpenAddStudentModal(true)}
              sx={{ borderRadius: 6, px: 2.5 }}
            >
              + Thêm Học Sinh Vào Lớp
            </Button>
          </Box>
        </Box>
      </Paper>

      {/* Top Banner Stats */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #1a73e8 0%, #1557b0 100%)', color: '#ffffff', borderRadius: 3 }}>
            <CardContent>
              <Typography variant="overline" sx={{ opacity: 0.9 }}>Sĩ Số Lớp Hiện Tại</Typography>
              <Typography variant="h3" fontWeight="bold">{totalStudentsInClass}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>Học sinh trong {activeClass?.code}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #1e8e3e 0%, #137333 100%)', color: '#ffffff', borderRadius: 3 }}>
            <CardContent>
              <Typography variant="overline" sx={{ opacity: 0.9 }}>Tỷ Lệ Nộp Bài</Typography>
              <Typography variant="h3" fontWeight="bold">{submissionRate}%</Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>{submittedCount}/{totalStudentsInClass} học sinh đã hoàn thành</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card sx={{ background: 'linear-gradient(135deg, #f9ab00 0%, #e37400 100%)', color: '#ffffff', borderRadius: 3 }}>
            <CardContent>
              <Typography variant="overline" sx={{ opacity: 0.9 }}>Số Buổi Học Của Lớp</Typography>
              <Typography variant="h3" fontWeight="bold">{classSessions.length}</Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>Buổi học & bài tập đã giao</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Session Selection & Create Session Button */}
      <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} sx={{ mb: 3 }}>
        <Box display="flex" alignItems="center" gap={2}>
          <Typography variant="subtitle1" fontWeight="bold">Chọn Buổi Học:</Typography>
          <TextField
            select
            size="small"
            value={selectedSessionId || (classSessions[0]?.id || '')}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            sx={{ minWidth: 320, backgroundColor: '#ffffff', borderRadius: 2 }}
          >
            {classSessions.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {s.title}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Button
          variant="contained"
          color="success"
          startIcon={<SendIcon />}
          onClick={() => setOpenCreateSessionModal(true)}
          disableElevation
          sx={{ borderRadius: 6, px: 3, fontWeight: 'bold' }}
        >
          Ra Bài Tập Về Nhà Cho Cả Lớp
        </Button>
      </Box>

      {/* Lecture Materials Management Section for Current Session */}
      {currentSession && (
        <Paper variant="outlined" sx={{ p: 3, mb: 4, borderRadius: 3, bgcolor: '#ffffff' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={2} sx={{ mb: 2 }}>
            <Box display="flex" alignItems="center" gap={1.5}>
              <BookIcon color="primary" />
              <Typography variant="h6" fontWeight="bold">
                Tài Liệu & Slide Bài Giảng Của {currentSession.title} ({materials.length})
              </Typography>
            </Box>

            <Button
              variant="outlined"
              color="primary"
              startIcon={<UploadIcon />}
              onClick={() => setOpenAddMaterialModal(true)}
              sx={{ borderRadius: 5 }}
            >
              + Gửi File Bài Giảng / Slide Mới
            </Button>
          </Box>

          <Grid container spacing={2}>
            {materials.length === 0 ? (
              <Grid item xs={12}>
                <Alert severity="info">Chưa gửi file bài giảng nào cho buổi học này. Bấm nút <strong>"+ Gửi File Bài Giảng / Slide Mới"</strong> để đăng tài liệu cho học sinh.</Alert>
              </Grid>
            ) : (
              materials.map((mat) => (
                <Grid item xs={12} sm={6} md={4} key={mat.id}>
                  <Card variant="outlined" sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5, borderRadius: 3 }}>
                    {mat.fileType === 'PDF' ? <PdfIcon color="error" fontSize="large" /> : <ImageIcon color="primary" fontSize="large" />}
                    <Box flexGrow={1} overflow="hidden">
                      <Typography variant="subtitle2" fontWeight="bold" noWrap>
                        {mat.title}
                      </Typography>
                      <Chip label={mat.fileType} size="small" variant="outlined" sx={{ height: 20, fontSize: '0.65rem', mt: 0.5 }} />
                    </Box>
                    <Box display="flex" flexDirection="column" gap={0.5}>
                      {mat.fileUrl && mat.fileUrl !== '#' && (
                        <Button size="small" variant="text" startIcon={<ViewIcon />} onClick={() => setViewingFile({ fileUrl: mat.fileUrl, fileType: mat.fileType, studentName: mat.title })}>
                          Xem
                        </Button>
                      )}
                      <IconButton size="small" color="error" onClick={() => onRemoveSessionMaterial(currentSession.id, mat.id)}>
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  </Card>
                </Grid>
              ))
            )}
          </Grid>
        </Paper>
      )}

      {/* Assignment Overview & Answer Key Control */}
      {assignment ? (
        <Card sx={{ mb: 4, borderLeft: '6px solid #1a73e8', borderRadius: 3 }}>
          <CardContent>
            <Box display="flex" justifyContent="space-between" alignItems="flex-start" flexWrap="wrap" gap={2}>
              <Box flexGrow={1}>
                <Chip icon={<AssignmentIcon />} label="Bài Tập Về Nhà Cho Cả Lớp" color="primary" size="small" sx={{ mb: 1 }} />
                <Typography variant="h5" fontWeight="bold" color="#202124">
                  {assignment.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Hạn nộp bài: <strong>{new Date(assignment.dueDate).toLocaleString('vi-VN')}</strong>
                </Typography>
                {assignment.instructions && (
                  <Typography variant="body2" sx={{ mt: 1.5, p: 1.5, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                    📌 <strong>Hướng dẫn yêu cầu:</strong> {assignment.instructions}
                  </Typography>
                )}
                {assignment.attachmentUrl && (
                  <Paper variant="outlined" sx={{ p: 1.5, mt: 1.5, display: 'flex', alignItems: 'center', gap: 1.5, bgcolor: '#e8f0fe', borderRadius: 2 }}>
                    {assignment.attachmentType === 'PDF' ? <PdfIcon color="error" /> : <ImageIcon color="primary" />}
                    <Typography variant="body2" fontWeight="bold" flexGrow={1}>
                      File đề bài đính kèm: {assignment.attachmentName || 'Đề bài tập'}
                    </Typography>
                    <Button size="small" variant="text" startIcon={<ViewIcon />} onClick={() => setViewingFile({ fileUrl: assignment.attachmentUrl, fileType: assignment.attachmentType, studentName: 'Đề bài tập về nhà' })}>
                      Xem đề bài
                    </Button>
                  </Paper>
                )}
              </Box>

              {/* Answer Key Management Control */}
              <Paper variant="outlined" sx={{ p: 2, backgroundColor: '#f8f9fa', borderRadius: 3 }}>
                <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
                  Quản Lý Đáp Án Chi Tiết
                </Typography>
                <Box display="flex" alignItems="center" gap={2}>
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<UploadIcon />}
                    component="label"
                  >
                    {assignment.answerKeyUrl ? 'Thay đáp án' : 'Tải lên đáp án'}
                    <input type="file" hidden accept="application/pdf,image/*" onChange={handleAnswerKeyFileChange} />
                  </Button>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={Boolean(assignment.isAnswerKeyPublished)}
                        onChange={(e) => onToggleAnswerKey(assignment.id, e.target.checked)}
                        color="success"
                      />
                    }
                    label={
                      <Typography variant="body2" fontWeight="500">
                        Công bố đáp án
                      </Typography>
                    }
                  />
                </Box>
                {assignment.isAnswerKeyPublished ? (
                  <Alert severity="success" icon={<PublishedIcon fontSize="inherit" />} sx={{ mt: 1.5, py: 0 }}>
                    Học sinh ĐÃ CÓ THỂ xem đáp án bài tập này.
                  </Alert>
                ) : (
                  <Alert severity="info" sx={{ mt: 1.5, py: 0 }}>
                    Đáp án đang ĐẨN đối với học sinh.
                  </Alert>
                )}
              </Paper>
            </Box>
          </CardContent>
        </Card>
      ) : (
        <Alert severity="info" sx={{ mb: 4 }}>Lớp này chưa có buổi học nào. Vui lòng bấm <strong>"Ra Bài Tập Về Nhà Cho Cả Lớp"</strong> để giao bài.</Alert>
      )}

      {/* Roster & Homework Submissions Table */}
      <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
        <Typography variant="h6" fontWeight="bold">
          Danh Sách Học Sinh Trong Lớp ({students.length})
        </Typography>
      </Box>

      {students.length === 0 ? (
        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
          <GroupIcon sx={{ fontSize: 48, color: '#9e9e9e', mb: 1 }} />
          <Typography variant="h6" color="text.secondary">
            Chưa có học sinh nào trong lớp này.
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Hãy nhập ID 6 số của học sinh để mời hoặc gán học sinh vào lớp.
          </Typography>
          <Button variant="contained" startIcon={<PersonAddIcon />} onClick={() => setOpenAddStudentModal(true)}>
            Thêm / Mời Học Sinh Ngay
          </Button>
        </Paper>
      ) : (
        <TableContainer component={Paper} elevation={1} sx={{ borderRadius: 3, overflow: 'hidden' }}>
          <Table>
            <TableHead sx={{ backgroundColor: '#f1f3f4' }}>
              <TableRow>
                <TableCell fontWeight="bold">Học Sinh & ID 6 Số</TableCell>
                <TableCell fontWeight="bold">Trạng Thái Nộp Bài</TableCell>
                <TableCell fontWeight="bold">Thời Gian Nộp</TableCell>
                <TableCell fontWeight="bold">Định Dạng Tệp</TableCell>
                <TableCell align="right" fontWeight="bold">Thao Tác</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {students.map((st) => {
                const submission = getStudentSubmission(st.id);
                const isSubmitted = !!submission;
                const isLate = assignment && isSubmitted && new Date(submission.submittedAt) > new Date(assignment.dueDate);

                return (
                  <TableRow key={st.id} hover>
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1.5}>
                        <Avatar sx={{ bgcolor: st.avatarColor || '#1a73e8', width: 38, height: 38, fontWeight: 'bold' }}>
                          {st.fullName.charAt(0)}
                        </Avatar>
                        <Box>
                          <Box display="flex" alignItems="center" gap={1}>
                            <Typography variant="subtitle2" fontWeight="600">
                              {st.fullName}
                            </Typography>
                            {st.studentCode && (
                              <Chip
                                icon={<BadgeIcon fontSize="small" />}
                                label={`ID: ${st.studentCode}`}
                                size="small"
                                color="secondary"
                                variant="outlined"
                                sx={{ height: 20, fontSize: '0.7rem', fontWeight: 'bold' }}
                              />
                            )}
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            @{st.username}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>
                      {isSubmitted ? (
                        <Chip
                          icon={<CheckIcon />}
                          label={isLate ? 'Nộp muộn' : 'Đã nộp'}
                          color={isLate ? 'warning' : 'success'}
                          size="small"
                          sx={{ fontWeight: 'bold' }}
                        />
                      ) : (
                        <Chip
                          icon={<CancelIcon />}
                          label="Chưa nộp"
                          color="error"
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </TableCell>
                    <TableCell>
                      {isSubmitted ? new Date(submission.submittedAt).toLocaleString('vi-VN') : '—'}
                    </TableCell>
                    <TableCell>
                      {isSubmitted ? (
                        <Box display="flex" alignItems="center" gap={0.5}>
                          {submission.fileType === 'PDF' ? (
                            <PdfIcon color="error" fontSize="small" />
                          ) : (
                            <ImageIcon color="primary" fontSize="small" />
                          )}
                          <Typography variant="body2" fontWeight="500">
                            {submission.fileType}
                          </Typography>
                        </Box>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                    <TableCell align="right">
                      <Box display="flex" justifyContent="flex-end" gap={1}>
                        <Button
                          variant="contained"
                          size="small"
                          disabled={!isSubmitted}
                          startIcon={<ViewIcon />}
                          onClick={() => setViewingFile(submission)}
                          disableElevation
                          sx={{ borderRadius: 4 }}
                        >
                          Xem bài
                        </Button>
                        <Tooltip title="Xóa học sinh khỏi lớp này">
                          <IconButton
                            color="error"
                            size="small"
                            onClick={() => onRemoveStudentFromClass(st.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      {/* Modal View Homework */}
      <FileViewerModal
        open={Boolean(viewingFile)}
        onClose={() => setViewingFile(null)}
        fileData={viewingFile}
        title={viewingFile?.studentName || 'Xem Tệp'}
      />

      {/* Dialog: Add Lecture Material File After Session */}
      <Dialog open={openAddMaterialModal} onClose={() => setOpenAddMaterialModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Gửi File Bài Giảng / Slide Mới Cho Buổi Học</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} sx={{ pt: 1 }}>
            <Alert severity="info">
              File bài giảng tải lên sẽ hiển thị lập tức trong Tab "1. Tài Liệu & Bài Giảng" của học sinh.
            </Alert>
            <TextField
              label="Tên Hiển Thị Của File Bài Giảng"
              placeholder="VD: Slide bài giảng Buổi 2 - Lý thuyết & Công thức.pdf"
              fullWidth
              value={materialTitleInput}
              onChange={(e) => setMaterialTitleInput(e.target.value)}
              autoFocus
            />

            <Button
              variant="outlined"
              color="primary"
              startIcon={<AttachIcon />}
              component="label"
              sx={{ py: 1.2, borderRadius: 3 }}
            >
              {materialFileName ? `Đã chọn: ${materialFileName}` : 'Chọn file Slide / Bài giảng (PDF hoặc Hình ảnh)...'}
              <input type="file" hidden accept="application/pdf,image/*" onChange={handleMaterialFileChange} />
            </Button>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenAddMaterialModal(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleAddMaterialSubmit} disableElevation>
            Gửi Bài Giảng
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Create New Class */}
      <Dialog open={openCreateClassModal} onClose={() => setOpenCreateClassModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Tạo Lớp Học Mới (Chỉ Admin)</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} sx={{ pt: 1 }}>
            <Alert severity="info">
              Mã Lớp Học sẽ được tạo để học sinh nhập và tự tham gia vào lớp.
            </Alert>
            <TextField
              label="Tên Lớp Học"
              placeholder="VD: Lớp Toán 12 A3 - Ôn Thi Cấp Tốc"
              fullWidth
              value={newClassName}
              onChange={(e) => setNewClassName(e.target.value)}
              autoFocus
            />
            <TextField
              label="Mã / ID Lớp Học (6 Chữ Số, VD: 839201)"
              placeholder="Để trống sẽ tự động khởi tạo mã 6 số"
              fullWidth
              value={newClassCode}
              onChange={(e) => setNewClassCode(e.target.value)}
            />
            <TextField
              label="Giáo viên phụ trách"
              fullWidth
              value={newClassTeacher}
              onChange={(e) => setNewClassTeacher(e.target.value)}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenCreateClassModal(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleCreateClassSubmit} disableElevation>
            Xác Nhận Tạo Lớp
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Add / Invite Student to Class */}
      <Dialog open={openAddStudentModal} onClose={() => setOpenAddStudentModal(false)} maxWidth="sm" fullWidth>
        <DialogTitle fontWeight="bold">Thêm / Mời Học Sinh Vào {activeClass?.name}</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} sx={{ pt: 1 }}>
            <Tabs
              value={addStudentMode}
              onChange={(e, val) => setAddStudentMode(val)}
              variant="fullWidth"
              textColor="primary"
              indicatorColor="primary"
            >
              <Tab value="BY_CODE" label="1. Nhập ID 6 Số" />
              <Tab value="EXISTING" label="2. Chọn Từ Danh Sách" />
              <Tab value="NEW" label="3. Tạo Mới" />
            </Tabs>

            {codeAddError && <Alert severity="error">{codeAddError}</Alert>}
            {codeAddSuccess && <Alert severity="success">{codeAddSuccess}</Alert>}

            {addStudentMode === 'BY_CODE' && (
              <>
                <Typography variant="body2" color="text.secondary">
                  Nhập ID 6 số duy nhất của học sinh (VD: <strong>100231</strong>, <strong>100232</strong>, <strong>100235</strong>...):
                </Typography>
                <TextField
                  label="Mã ID Học Sinh 6 Chữ Số"
                  placeholder="VD: 100231"
                  fullWidth
                  value={searchStudentCode}
                  onChange={(e) => setSearchStudentCode(e.target.value)}
                  autoFocus
                  InputProps={{
                    startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
                  }}
                />
              </>
            )}

            {addStudentMode === 'NEW' && (
              <>
                <TextField
                  label="Họ và Tên Học Sinh"
                  placeholder="VD: Nguyễn Thị Hoa"
                  fullWidth
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                />
                <TextField
                  label="Tên đăng nhập (Username)"
                  placeholder="VD: hoanguyen"
                  fullWidth
                  value={newStudentUsername}
                  onChange={(e) => setNewStudentUsername(e.target.value)}
                />
                <Alert severity="success" sx={{ py: 0.5 }}>
                  Mật khẩu mặc định khởi tạo: <strong>123</strong>. ID 6 số sẽ tự động sinh ngẫu nhiên.
                </Alert>
              </>
            )}

            {addStudentMode === 'EXISTING' && (
              <>
                {unassignedStudents.length === 0 ? (
                  <Alert severity="info">
                    Tất cả học sinh trong hệ thống đã được gán vào lớp này.
                  </Alert>
                ) : (
                  <TextField
                    select
                    label="Chọn học sinh để thêm vào lớp"
                    fullWidth
                    value={selectedExistingStudentId}
                    onChange={(e) => setSelectedExistingStudentId(e.target.value)}
                  >
                    {unassignedStudents.map((st) => (
                      <MenuItem key={st.id} value={st.id}>
                        {st.fullName} (ID: {st.studentCode}) - @{st.username}
                      </MenuItem>
                    ))}
                  </TextField>
                )}
              </>
            )}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenAddStudentModal(false)}>Hủy</Button>
          <Button
            variant="contained"
            onClick={handleAddStudentSubmit}
            disableElevation
            disabled={addStudentMode === 'EXISTING' && unassignedStudents.length === 0}
          >
            Mời / Thêm Vào Lớp
          </Button>
        </DialogActions>
      </Dialog>

      {/* Dialog: Create New Session & Assign Homework with Attachment */}
      <Dialog open={openCreateSessionModal} onClose={() => setOpenCreateSessionModal(false)} maxWidth="md" fullWidth>
        <DialogTitle fontWeight="bold">Ra Bài Tập Về Nhà Cho Tất Cả Học Sinh Trong {activeClass?.name}</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2.5} sx={{ pt: 1 }}>
            <Alert severity="info">
              Bài tập sau khi tạo sẽ được <strong>tự động giao cho toàn bộ {students.length} học sinh</strong> thuộc lớp này.
            </Alert>

            <TextField
              label="Tên Buổi Học"
              placeholder="VD: Buổi 3: Tiệm Cận & Đồ Thị Hàm Số"
              fullWidth
              value={newSessionTitle}
              onChange={(e) => setNewSessionTitle(e.target.value)}
              autoFocus
            />

            <TextField
              label="Tên Bài Tập Về Nhà"
              placeholder="VD: Bài Tập Buổi 3: Tiệm cận Đồ thị (20 trắc nghiệm + 2 tự luận)"
              fullWidth
              value={newAssignmentTitle}
              onChange={(e) => setNewAssignmentTitle(e.target.value)}
            />

            <TextField
              label="Hạn Nộp Bài Tập"
              type="datetime-local"
              fullWidth
              value={newSessionDueDate}
              onChange={(e) => setNewSessionDueDate(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />

            <TextField
              label="Hướng Dẫn & Yêu Cầu Làm Bài Cho Học Sinh"
              multiline
              rows={3}
              fullWidth
              value={newInstructions}
              onChange={(e) => setNewInstructions(e.target.value)}
            />

            {/* Attachment File Section: Image or PDF */}
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, bgcolor: '#f8f9fa' }}>
              <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 1 }}>
                📌 Đính Kèm File Đề Bài Tập (Hình Ảnh hoặc File PDF)
              </Typography>

              <Box display="flex" alignItems="center" gap={2} flexWrap="wrap">
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<AttachIcon />}
                  component="label"
                  sx={{ borderRadius: 4 }}
                >
                  {attachmentName ? 'Thay đổi file đề bài' : 'Chọn file đề bài (Hình ảnh / PDF)...'}
                  <input type="file" hidden accept="application/pdf,image/*" onChange={handleAssignmentFileChange} />
                </Button>

                {attachmentName && (
                  <Chip
                    icon={attachmentType === 'PDF' ? <PdfIcon color="error" /> : <ImageIcon color="primary" />}
                    label={`Đã đính kèm: ${attachmentName}`}
                    color="primary"
                    variant="outlined"
                    onDelete={() => {
                      setAttachmentFile(null);
                      setAttachmentUrl(null);
                      setAttachmentName('');
                    }}
                  />
                )}
              </Box>

              <TextField
                label="Tên hiển thị của Tài liệu (Không bắt buộc)"
                placeholder="VD: File đề bài tập tự luận Buổi 3.pdf"
                fullWidth
                size="small"
                value={newMaterialTitle}
                onChange={(e) => setNewMaterialTitle(e.target.value)}
                sx={{ mt: 1.5 }}
              />
            </Paper>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setOpenCreateSessionModal(false)}>Hủy</Button>
          <Button
            variant="contained"
            color="success"
            startIcon={<SendIcon />}
            onClick={handleCreateSessionSubmit}
            disableElevation
            sx={{ px: 3, fontWeight: 'bold' }}
          >
            Giao Bài Tập Cho Cả Lớp
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
