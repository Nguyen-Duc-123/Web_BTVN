import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Tabs,
  Tab,
  Alert,
  Avatar,
  Paper,
  Grid,
  Chip,
  Divider,
  FormControl,
  FormLabel,
  RadioGroup,
  FormControlLabel,
  Radio,
} from '@mui/material';
import {
  School as SchoolIcon,
  SupervisorAccount as AdminIcon,
  Person as StudentIcon,
  LockOutlined as LockIcon,
  TouchApp as TouchIcon,
  PersonAdd as RegisterIcon,
} from '@mui/icons-material';

export default function LoginView({ users, onLogin, onRegister }) {
  const [tabIndex, setTabIndex] = useState(0);

  // Login State
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Register State
  const [regFullName, setRegFullName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState('STUDENT'); // 'STUDENT' or 'ADMIN'

  // Handle Credential Login
  const handleCredentialSubmit = (e) => {
    e.preventDefault();
    setSuccessMsg('');
    if (!username || !password) {
      setError('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
      return;
    }

    const foundUser = users.find(
      (u) => u.username.toLowerCase() === username.trim().toLowerCase() && u.password === password
    );

    if (foundUser) {
      setError('');
      onLogin(foundUser);
    } else {
      setError('Mật khẩu hoặc tên đăng nhập không chính xác! (Gợi ý pass demo: 123)');
    }
  };

  // Handle Account Registration Submit
  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    if (!regFullName.trim() || !regUsername.trim() || !regPassword || !regConfirmPassword) {
      setError('Vui lòng điền đầy đủ các thông tin đăng ký.');
      return;
    }

    if (regPassword !== regConfirmPassword) {
      setError('Mật khẩu xác nhận không khớp. Vui lòng kiểm tra lại!');
      return;
    }

    if (regPassword.length < 3) {
      setError('Mật khẩu phải có ít nhất 3 ký tự.');
      return;
    }

    // Check if username already exists in database
    const existingUser = users.find(
      (u) => u.username.toLowerCase() === regUsername.trim().toLowerCase()
    );

    if (existingUser) {
      setError(`Tên đăng nhập "@${regUsername.trim()}" đã tồn tại trong Database. Vui lòng chọn tên khác!`);
      return;
    }

    // Call registration handler
    const newUser = onRegister({
      fullName: regFullName.trim(),
      username: regUsername.trim(),
      password: regPassword,
      role: regRole,
    });

    setSuccessMsg(`Tài khoản "${newUser.fullName}" đã được đăng ký thành công vào Database! Đang tự động đăng nhập...`);
    
    setTimeout(() => {
      onLogin(newUser);
    }, 1200);
  };

  const handleQuickLogin = (user) => {
    setError('');
    setSuccessMsg('');
    onLogin(user);
  };

  const adminUsers = users.filter((u) => u.role === 'ADMIN');
  const studentUsers = users.filter((u) => u.role === 'STUDENT');

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #1a73e8 0%, #0d47a1 100%)',
        p: 2,
      }}
    >
      <Card
        elevation={6}
        sx={{
          maxWidth: 540,
          width: '100%',
          borderRadius: 4,
          overflow: 'hidden',
          backgroundColor: '#ffffff',
        }}
      >
        {/* Top Branding Banner */}
        <Box
          sx={{
            background: 'linear-gradient(135deg, #1a73e8 0%, #1557b0 100%)',
            color: '#ffffff',
            p: 3.5,
            textAlign: 'center',
          }}
        >
          <Avatar
            sx={{
              bgcolor: '#ffffff',
              color: '#1a73e8',
              width: 54,
              height: 54,
              mx: 'auto',
              mb: 1.5,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
            }}
          >
            <SchoolIcon fontSize="large" />
          </Avatar>
          <Typography variant="h5" fontWeight="bold">
            Hệ Thống Nộp Bài Tập Toán 12
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9, mt: 0.5 }}>
            Lưu trữ Database trực tuyến & Quản lý bài học tự luận
          </Typography>
        </Box>

        {/* Navigation Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#f8f9fa' }}>
          <Tabs
            value={tabIndex}
            onChange={(e, val) => {
              setTabIndex(val);
              setError('');
              setSuccessMsg('');
            }}
            variant="fullWidth"
            textColor="primary"
            indicatorColor="primary"
          >
            <Tab icon={<LockIcon fontSize="small" />} iconPosition="start" label="Đăng Nhập" />
            <Tab icon={<RegisterIcon fontSize="small" />} iconPosition="start" label="Đăng Ký" />
            <Tab icon={<TouchIcon fontSize="small" />} iconPosition="start" label="Demo Nhanh" />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 4 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
              {error}
            </Alert>
          )}

          {successMsg && (
            <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>
              {successMsg}
            </Alert>
          )}

          {/* TAB 0: Username / Password Login Form */}
          {tabIndex === 0 && (
            <Box component="form" onSubmit={handleCredentialSubmit} display="flex" flexDirection="column" gap={2.5}>
              <TextField
                label="Tên đăng nhập (Username)"
                placeholder="VD: admin hoặc vananh12"
                fullWidth
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                autoFocus
              />

              <TextField
                label="Mật khẩu"
                type="password"
                placeholder="Mật khẩu mặc định: 123"
                fullWidth
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />

              <Button
                type="submit"
                variant="contained"
                size="large"
                fullWidth
                disableElevation
                sx={{ py: 1.4, borderRadius: 6, fontWeight: 'bold', fontSize: '1rem', mt: 1 }}
              >
                Đăng Nhập Ngay
              </Button>
            </Box>
          )}

          {/* TAB 1: User Registration Form */}
          {tabIndex === 1 && (
            <Box component="form" onSubmit={handleRegisterSubmit} display="flex" flexDirection="column" gap={2}>
              <Typography variant="subtitle2" color="text.secondary">
                Tài khoản mới sẽ được tự động lưu bền vững vào Database của hệ thống.
              </Typography>

              <TextField
                label="Họ và Tên người dùng"
                placeholder="VD: Nguyễn Văn Nam"
                fullWidth
                value={regFullName}
                onChange={(e) => setRegFullName(e.target.value)}
                autoFocus
              />

              <TextField
                label="Tên đăng nhập (Username)"
                placeholder="VD: namnguyen12"
                fullWidth
                value={regUsername}
                onChange={(e) => setRegUsername(e.target.value)}
              />

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Mật khẩu"
                    type="password"
                    fullWidth
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    label="Xác nhận mật khẩu"
                    type="password"
                    fullWidth
                    value={regConfirmPassword}
                    onChange={(e) => setRegConfirmPassword(e.target.value)}
                  />
                </Grid>
              </Grid>

              <FormControl component="fieldset" sx={{ mt: 1 }}>
                <FormLabel component="legend" sx={{ fontSize: '0.85rem', fontWeight: 'bold' }}>
                  Đăng ký với vai trò:
                </FormLabel>
                <RadioGroup
                  row
                  value={regRole}
                  onChange={(e) => setRegRole(e.target.value)}
                >
                  <FormControlLabel value="STUDENT" control={<Radio color="primary" />} label="Học Sinh" />
                  <FormControlLabel value="ADMIN" control={<Radio color="primary" />} label="Giáo Viên (Admin)" />
                </RadioGroup>
              </FormControl>

              <Button
                type="submit"
                variant="contained"
                color="success"
                size="large"
                fullWidth
                disableElevation
                startIcon={<RegisterIcon />}
                sx={{ py: 1.4, borderRadius: 6, fontWeight: 'bold', fontSize: '1rem', mt: 1 }}
              >
                Xác Nhận Đăng Ký Tài Khoản
              </Button>
            </Box>
          )}

          {/* TAB 2: Quick Demo Selection */}
          {tabIndex === 2 && (
            <Box display="flex" flexDirection="column" gap={2}>
              <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                ĐĂNG NHẬP NHANH VỚI VAI TRÒ GIÁO VIÊN (ADMIN):
              </Typography>

              {adminUsers.map((admin) => (
                <Paper
                  key={admin.id}
                  variant="outlined"
                  onClick={() => handleQuickLogin(admin)}
                  sx={{
                    p: 2,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    borderColor: '#1a73e8',
                    backgroundColor: '#e8f0fe',
                    borderRadius: 3,
                    transition: '0.2s',
                    '&:hover': { backgroundColor: '#d2e3fc', transform: 'translateY(-2px)' },
                  }}
                >
                  <Box display="flex" alignItems="center" gap={2}>
                    <Avatar sx={{ bgcolor: admin.avatarColor }}>
                      <AdminIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle2" fontWeight="bold">
                        {admin.fullName}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Username: <strong>{admin.username}</strong>
                      </Typography>
                    </Box>
                  </Box>
                  <Chip label="Admin / Giáo viên" color="primary" size="small" fontWeight="bold" />
                </Paper>
              ))}

              <Divider sx={{ my: 1 }} />

              <Typography variant="subtitle2" fontWeight="bold" color="text.secondary">
                ĐĂNG NHẬP NHANH VỚI VAI TRÒ HỌC SINH:
              </Typography>

              <Grid container spacing={1.5}>
                {studentUsers.map((st) => (
                  <Grid item xs={12} sm={6} key={st.id}>
                    <Paper
                      variant="outlined"
                      onClick={() => handleQuickLogin(st)}
                      sx={{
                        p: 1.5,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1.5,
                        cursor: 'pointer',
                        borderRadius: 3,
                        transition: '0.2s',
                        '&:hover': { backgroundColor: '#f1f3f4', transform: 'translateY(-2px)' },
                      }}
                    >
                      <Avatar sx={{ bgcolor: st.avatarColor, width: 34, height: 34, fontSize: '0.9rem' }}>
                        {st.fullName.charAt(0)}
                      </Avatar>
                      <Box flexGrow={1} overflow="hidden">
                        <Typography variant="body2" fontWeight="bold" noWrap>
                          {st.fullName}
                        </Typography>
                        <Typography variant="caption" color="text.secondary" display="block" noWrap>
                          @{st.username}
                        </Typography>
                      </Box>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Box>
          )}
        </CardContent>
      </Card>
    </Box>
  );
}
