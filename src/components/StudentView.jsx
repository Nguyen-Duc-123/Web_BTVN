import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Tabs,
  Tab,
  Button,
  Grid,
  Chip,
  Paper,
  TextField,
  Divider,
  Alert,
  Avatar,
  MenuItem,
} from '@mui/material';
import {
  CloudUpload as UploadIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
  Download as DownloadIcon,
  Visibility as ViewIcon,
  CheckCircle as SuccessIcon,
  Lock as LockIcon,
  AssignmentTurnedIn as SubmittedIcon,
  Class as ClassIcon,
  AttachFile as AttachIcon,
} from '@mui/icons-material';
import FileViewerModal from './FileViewerModal';

function CustomTabPanel(props) {
  const { children, value, index, ...other } = props;
  return (
    <div role="tabpanel" hidden={value !== index} {...other}>
      {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
    </div>
  );
}

export default function StudentView({
  activeClass,
  sessions,
  activeStudent,
  submissions,
  onSubmitHomework,
}) {
  // Filter sessions for active class
  const classSessions = sessions.filter((s) => s.classId === activeClass?.id);

  const [selectedSessionId, setSelectedSessionId] = useState(classSessions[0]?.id || '');
  const [tabIndex, setTabIndex] = useState(1); // Default to Tab 2: "Bài nộp của tôi"

  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [fileType, setFileType] = useState('IMAGE');
  const [note, setNote] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const [viewingFile, setViewingFile] = useState(null);

  // Sync selected session if class changes
  useEffect(() => {
    if (classSessions.length > 0 && !classSessions.some((s) => s.id === selectedSessionId)) {
      setSelectedSessionId(classSessions[0].id);
    }
  }, [activeClass, classSessions, selectedSessionId]);

  const currentSession = classSessions.find((s) => s.id === selectedSessionId) || classSessions[0];
  const assignment = currentSession?.assignment;
  const materials = currentSession?.materials || [];

  // Find my submission for this assignment
  const mySubmission = submissions.find(
    (sub) => sub.assignmentId === assignment?.id && sub.studentId === activeStudent?.id
  );

  // Peer submissions (excluding my own)
  const peerSubmissions = submissions.filter(
    (sub) => sub.assignmentId === assignment?.id && sub.studentId !== activeStudent?.id
  );

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validPdf = file.type === 'application/pdf';
    const validImage = file.type.startsWith('image/');

    if (!validPdf && !validImage) {
      setErrorMsg('Vui lòng chỉ nộp tệp định dạng PDF hoặc Hình ảnh (PNG, JPG, WEBP).');
      return;
    }

    setErrorMsg('');
    setSelectedFile(file);
    const type = validPdf ? 'PDF' : 'IMAGE';
    setFileType(type);

    if (validImage) {
      const reader = new FileReader();
      reader.onload = () => setFilePreviewUrl(reader.result);
      reader.readAsDataURL(file);
    } else {
      setFilePreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleFormSubmit = () => {
    if (!assignment) return;
    if (!selectedFile && !mySubmission) {
      setErrorMsg('Vui lòng chọn file bài làm trước khi nộp.');
      return;
    }

    onSubmitHomework({
      assignmentId: assignment.id,
      studentId: activeStudent.id,
      studentName: activeStudent.fullName,
      fileUrl: filePreviewUrl || mySubmission?.fileUrl,
      fileType: fileType,
      note: note,
    });

    setSelectedFile(null);
    setErrorMsg('');
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 1100, mx: 'auto' }}>
      {/* Banner info */}
      <Paper variant="outlined" sx={{ p: 2, mb: 3, borderRadius: 3, bgcolor: '#ffffff', display: 'flex', alignItems: 'center', gap: 2 }}>
        <Avatar sx={{ bgcolor: '#1a73e8' }}>
          <ClassIcon />
        </Avatar>
        <Box>
          <Typography variant="subtitle1" fontWeight="bold">
            {activeClass?.name}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Mã lớp: <strong>{activeClass?.code}</strong> | Giáo viên: <strong>{activeClass?.teacherName}</strong> | Học sinh: <strong>{activeStudent?.fullName}</strong>
          </Typography>
        </Box>
      </Paper>

      {/* Session Selection Dropdown */}
      {classSessions.length > 0 ? (
        <Box display="flex" alignItems="center" gap={2} sx={{ mb: 3 }}>
          <Typography variant="subtitle1" fontWeight="bold">Chọn Buổi Học:</Typography>
          <TextField
            select
            size="small"
            value={selectedSessionId || classSessions[0]?.id || ''}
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
      ) : (
        <Alert severity="info" sx={{ mb: 3 }}>Lớp học này hiện chưa có bài học nào được đăng.</Alert>
      )}

      {/* Assignment Header Card */}
      {assignment && (
        <Card sx={{ mb: 3, borderLeft: '6px solid #1a73e8', borderRadius: 3 }}>
          <CardContent>
            <Typography variant="overline" color="primary" fontWeight="bold">
              {currentSession?.title}
            </Typography>
            <Typography variant="h5" fontWeight="bold" color="#202124" sx={{ mt: 0.5 }}>
              {assignment.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              Hạn nộp bài: <strong>{new Date(assignment.dueDate).toLocaleString('vi-VN')}</strong>
            </Typography>
            {assignment.instructions && (
              <Typography variant="body2" sx={{ mt: 1.5, p: 1.5, bgcolor: '#f8f9fa', borderRadius: 2 }}>
                📌 <strong>Hướng dẫn yêu cầu:</strong> {assignment.instructions}
              </Typography>
            )}

            {/* Attached Homework File (Image or PDF) */}
            {assignment.attachmentUrl && (
              <Paper variant="outlined" sx={{ p: 2, mt: 2, display: 'flex', alignItems: 'center', gap: 2, bgcolor: '#e8f0fe', borderRadius: 3 }}>
                {assignment.attachmentType === 'PDF' ? (
                  <PdfIcon color="error" sx={{ fontSize: 40 }} />
                ) : (
                  <ImageIcon color="primary" sx={{ fontSize: 40 }} />
                )}
                <Box flexGrow={1}>
                  <Typography variant="subtitle2" fontWeight="bold" color="#1a73e8">
                    Đề Bài Tập Về Nhà Đính Kèm ({assignment.attachmentType})
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {assignment.attachmentName || 'Tệp đề bài do Thầy giáo giao'}
                  </Typography>
                </Box>
                <Button
                  variant="contained"
                  color="primary"
                  size="small"
                  startIcon={<ViewIcon />}
                  onClick={() => setViewingFile({ fileUrl: assignment.attachmentUrl, fileType: assignment.attachmentType, studentName: 'Đề bài tập về nhà' })}
                  disableElevation
                  sx={{ borderRadius: 4 }}
                >
                  Xem Đề Bài
                </Button>
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<DownloadIcon />}
                  href={assignment.attachmentUrl}
                  download={assignment.attachmentName || 'De_bai_tap.pdf'}
                  sx={{ borderRadius: 4 }}
                >
                  Tải Về
                </Button>
              </Paper>
            )}
          </CardContent>
        </Card>
      )}

      {/* Tabs Layout */}
      <Paper elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', background: 'transparent' }}>
        <Tabs
          value={tabIndex}
          onChange={(e, newIdx) => setTabIndex(newIdx)}
          textColor="primary"
          indicatorColor="primary"
          variant="scrollable"
        >
          <Tab label="1. Tài Liệu & Đề Bài" />
          <Tab label="2. Bài Nộp Của Tôi" />
          <Tab label={`3. Xem Bài Các Bạn Khác (${peerSubmissions.length})`} />
        </Tabs>
      </Paper>

      {/* TAB 1: Lesson Materials & Assignment Attachments */}
      <CustomTabPanel value={tabIndex} index={0}>
        <Grid container spacing={2}>
          {materials.length === 0 ? (
            <Grid item xs={12}>
              <Alert severity="info">Chưa có tài liệu đính kèm cho buổi học này.</Alert>
            </Grid>
          ) : (
            materials.map((mat) => (
              <Grid item xs={12} sm={6} key={mat.id}>
                <Card variant="outlined" sx={{ display: 'flex', alignItems: 'center', p: 2, borderRadius: 3 }}>
                  {mat.fileType === 'PDF' ? (
                    <PdfIcon color="error" sx={{ fontSize: 42, mr: 2 }} />
                  ) : (
                    <ImageIcon color="primary" sx={{ fontSize: 42, mr: 2 }} />
                  )}
                  <Box flexGrow={1}>
                    <Typography variant="subtitle2" fontWeight="bold">{mat.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{mat.fileType}</Typography>
                  </Box>
                  {mat.fileUrl && mat.fileUrl !== '#' && (
                    <Button
                      variant="outlined"
                      size="small"
                      startIcon={<ViewIcon />}
                      onClick={() => setViewingFile({ fileUrl: mat.fileUrl, fileType: mat.fileType, studentName: mat.title })}
                      sx={{ mr: 1, borderRadius: 4 }}
                    >
                      Xem
                    </Button>
                  )}
                  <Button variant="outlined" size="small" startIcon={<DownloadIcon />} href={mat.fileUrl} download>
                    Tải về
                  </Button>
                </Card>
              </Grid>
            ))
          )}
        </Grid>
      </CustomTabPanel>

      {/* TAB 2: My Homework Submission */}
      <CustomTabPanel value={tabIndex} index={1}>
        {assignment ? (
          <Grid container spacing={3}>
            {/* Main Upload Box */}
            <Grid item xs={12} md={7}>
              <Card variant="outlined" sx={{ p: 3, borderRadius: 3 }}>
                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                  <Typography variant="h6" fontWeight="bold">
                    Nộp bài tập của bạn
                  </Typography>
                  {mySubmission && (
                    <Chip
                      icon={<SubmittedIcon />}
                      label="Đã nộp bài"
                      color="success"
                      size="small"
                      sx={{ fontWeight: 'bold' }}
                    />
                  )}
                </Box>

                {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

                {/* Upload Dropzone */}
                <Box
                  sx={{
                    border: '2px dashed #1a73e8',
                    borderRadius: 3,
                    p: 4,
                    textAlign: 'center',
                    backgroundColor: '#e8f0fe',
                    cursor: 'pointer',
                    transition: '0.2s',
                    '&:hover': { backgroundColor: '#d2e3fc' },
                  }}
                  component="label"
                >
                  <UploadIcon color="primary" sx={{ fontSize: 48, mb: 1 }} />
                  <Typography variant="subtitle1" fontWeight="bold">
                    Nhấp chọn tệp hoặc kéo thả file bài làm
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Chỉ nhận định dạng file: <strong>PDF</strong> hoặc <strong>Hình ảnh (JPG, PNG)</strong>
                  </Typography>
                  <input type="file" hidden accept="application/pdf,image/*" onChange={handleFileChange} />
                </Box>

                {/* File Preview Container */}
                {(selectedFile || mySubmission) && (
                  <Paper variant="outlined" sx={{ p: 2, mt: 2, display: 'flex', alignItems: 'center', gap: 2, borderRadius: 2 }}>
                    {fileType === 'PDF' || mySubmission?.fileType === 'PDF' ? (
                      <PdfIcon color="error" sx={{ fontSize: 36 }} />
                    ) : (
                      <ImageIcon color="primary" sx={{ fontSize: 36 }} />
                    )}
                    <Box flexGrow={1}>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {selectedFile ? selectedFile.name : 'Tệp bài tập đã nộp'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {selectedFile ? `${(selectedFile.size / 1024 / 1024).toFixed(2)} MB` : `Đã tải lên vào ${new Date(mySubmission.submittedAt).toLocaleString('vi-VN')}`}
                      </Typography>
                    </Box>
                    <Button
                      size="small"
                      variant="text"
                      startIcon={<ViewIcon />}
                      onClick={() => setViewingFile(selectedFile ? { fileUrl: filePreviewUrl, fileType, studentName: activeStudent.fullName } : mySubmission)}
                    >
                      Xem
                    </Button>
                  </Paper>
                )}

                <TextField
                  fullWidth
                  multiline
                  rows={3}
                  label="Ghi chú cho thầy giáo (không bắt buộc)"
                  placeholder="VD: Thầy xem giúp em câu 2 bài tự luận ạ..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  sx={{ mt: 2 }}
                />

                <Button
                  variant="contained"
                  fullWidth
                  size="large"
                  startIcon={<UploadIcon />}
                  onClick={handleFormSubmit}
                  sx={{ mt: 3, py: 1.2, borderRadius: 6 }}
                  disableElevation
                >
                  {mySubmission ? 'Nộp lại / Cập nhật bài làm' : 'Xác nhận nộp bài'}
                </Button>
              </Card>
            </Grid>

            {/* Answer Key Side Column */}
            <Grid item xs={12} md={5}>
              <Card
                variant="outlined"
                sx={{
                  p: 3,
                  borderRadius: 3,
                  backgroundColor: assignment?.isAnswerKeyPublished ? '#e6f4ea' : '#f8f9fa',
                  borderColor: assignment?.isAnswerKeyPublished ? '#34a853' : '#dadce0',
                }}
              >
                <Box display="flex" alignItems="center" gap={1} sx={{ mb: 1.5 }}>
                  {assignment?.isAnswerKeyPublished ? (
                    <SuccessIcon color="success" />
                  ) : (
                    <LockIcon color="disabled" />
                  )}
                  <Typography variant="h6" fontWeight="bold" color="#202124">
                    Đáp Án Chi Tiết
                  </Typography>
                </Box>
                <Divider sx={{ mb: 2 }} />

                {assignment?.isAnswerKeyPublished ? (
                  <Box>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Thầy giáo đã công bố đáp án chính thức cho bài tập này. Bạn có thể mở xem hoặc tải về.
                    </Typography>
                    <Button
                      variant="contained"
                      color="success"
                      startIcon={<ViewIcon />}
                      fullWidth
                      onClick={() => setViewingFile({ fileUrl: assignment.answerKeyUrl, fileType: 'PDF', studentName: 'Đáp Án Chi Tiết' })}
                      disableElevation
                      sx={{ borderRadius: 6 }}
                    >
                      Xem Đáp Án Ngay
                    </Button>
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    Đáp án đang tạm thời khóa. Thầy giáo sẽ mở công bố đáp án sau khi cả lớp hoàn thành nộp bài.
                  </Typography>
                )}
              </Card>
            </Grid>
          </Grid>
        ) : (
          <Alert severity="info">Chưa có bài tập cho buổi học này.</Alert>
        )}
      </CustomTabPanel>

      {/* TAB 3: Peer Submissions (Read-only) */}
      <CustomTabPanel value={tabIndex} index={2}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          Danh sách bài làm của các bạn khác trong lớp (Chế độ chỉ xem để tham khảo cách giải).
        </Typography>

        {peerSubmissions.length === 0 ? (
          <Alert severity="info">Chưa có bạn nào khác nộp bài cho buổi học này.</Alert>
        ) : (
          <Grid container spacing={2}>
            {peerSubmissions.map((peer) => (
              <Grid item xs={12} sm={6} md={4} key={peer.id}>
                <Card variant="outlined" sx={{ borderRadius: 3 }}>
                  <CardContent>
                    <Box display="flex" alignItems="center" gap={1.5} sx={{ mb: 1.5 }}>
                      <Avatar sx={{ bgcolor: '#1a73e8', width: 36, height: 36, fontWeight: 'bold' }}>
                        {peer.studentName.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="subtitle2" fontWeight="bold">
                          {peer.studentName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Nộp lúc: {new Date(peer.submittedAt).toLocaleTimeString('vi-VN')}
                        </Typography>
                      </Box>
                    </Box>
                    <Chip
                      icon={peer.fileType === 'PDF' ? <PdfIcon color="error" /> : <ImageIcon color="primary" />}
                      label={peer.fileType}
                      size="small"
                      variant="outlined"
                      sx={{ mb: 2 }}
                    />
                    <Button
                      variant="outlined"
                      size="small"
                      fullWidth
                      startIcon={<ViewIcon />}
                      onClick={() => setViewingFile(peer)}
                      sx={{ borderRadius: 4 }}
                    >
                      Xem Bài Làm
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        )}
      </CustomTabPanel>

      {/* Modal View Homework */}
      <FileViewerModal
        open={Boolean(viewingFile)}
        onClose={() => setViewingFile(null)}
        fileData={viewingFile}
        title={viewingFile?.studentName}
      />
    </Box>
  );
}
