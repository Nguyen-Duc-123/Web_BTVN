import React, { useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Button,
  Chip,
  Avatar,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Alert,
} from '@mui/material';
import {
  Class as ClassIcon,
  SupervisorAccount as AdminIcon,
  School as StudentIcon,
  Logout as LogoutIcon,
  Add as AddIcon,
  GroupAdd as JoinClassIcon,
  Badge as BadgeIcon,
} from '@mui/icons-material';

export default function Navbar({
  currentUser,
  onLogout,
  classes,
  activeClassId,
  setActiveClassId,
  onOpenCreateClassModal,
  onJoinClassByCode,
}) {
  const [openJoinModal, setOpenJoinModal] = useState(false);
  const [joinClassCodeInput, setJoinClassCodeInput] = useState('');
  const [joinError, setJoinError] = useState('');
  const [joinSuccess, setJoinSuccess] = useState('');

  const currentClass = classes.find((c) => c.id === activeClassId) || classes[0];
  const isAdmin = currentUser?.role === 'ADMIN';

  const handleJoinSubmit = () => {
    setJoinError('');
    setJoinSuccess('');
    if (!joinClassCodeInput.trim()) {
      setJoinError('Vui lòng nhập Mã Lớp 6 chữ số.');
      return;
    }

    const res = onJoinClassByCode(joinClassCodeInput.trim());
    if (res.success) {
      setJoinSuccess(`Đã tham gia thành công vào ${res.classObj.name}!`);
      setTimeout(() => {
        setOpenJoinModal(false);
        setJoinClassCodeInput('');
        setJoinSuccess('');
      }, 1000);
    } else {
      setJoinError(res.message);
    }
  };

  return (
    <AppBar position="sticky" elevation={1} sx={{ backgroundColor: '#ffffff', color: '#202124', borderBottom: '1px solid #e0e0e0' }}>
      <Toolbar sx={{ justifyContent: 'space-between', flexWrap: 'wrap', py: 0.5, gap: 2 }}>
        {/* Left side: Brand and Class Name */}
        <Box display="flex" alignItems="center" gap={2}>
          <Avatar sx={{ bgcolor: '#1a73e8', width: 40, height: 40 }}>
            <ClassIcon />
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight="600" sx={{ lineHeight: 1.2, color: '#1a73e8' }}>
              Toán 12 Online
            </Typography>
            <Typography variant="caption" color="text.secondary" fontWeight="500">
              {currentClass?.name}
            </Typography>
          </Box>
          {currentClass?.code && (
            <Chip
              label={`Mã Lớp (6 số): ${currentClass.code}`}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 'bold' }}
            />
          )}
        </Box>

        {/* Middle / Class Selection & Join/Create Class Buttons */}
        <Box display="flex" alignItems="center" gap={1.5}>
          <FormControl size="small" sx={{ minWidth: 240 }}>
            <InputLabel id="class-select-label">Lớp Học Đang Xem</InputLabel>
            <Select
              labelId="class-select-label"
              value={activeClassId || ''}
              label="Lớp Học Đang Xem"
              onChange={(e) => setActiveClassId(e.target.value)}
              sx={{ borderRadius: 4, backgroundColor: '#f8f9fa' }}
            >
              {classes.map((cls) => (
                <MenuItem key={cls.id} value={cls.id}>
                  {cls.name} (Mã 6 số: {cls.code})
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Admin-only Button: Create Class */}
          {isAdmin && (
            <Tooltip title="Chỉ Admin/Giáo viên mới có quyền tạo lớp mới">
              <Button
                variant="contained"
                size="small"
                startIcon={<AddIcon />}
                onClick={onOpenCreateClassModal}
                disableElevation
                sx={{ borderRadius: 5, px: 2, whiteSpace: 'nowrap' }}
              >
                Tạo Lớp Học Mới
              </Button>
            </Tooltip>
          )}

          {/* Student Button: Join Class with 6-digit Code */}
          {!isAdmin && (
            <Button
              variant="contained"
              color="primary"
              size="small"
              startIcon={<JoinClassIcon />}
              onClick={() => setOpenJoinModal(true)}
              disableElevation
              sx={{ borderRadius: 5, px: 2, whiteSpace: 'nowrap' }}
            >
              + Tham Gia Lớp Bằng Mã 6 Số
            </Button>
          )}
        </Box>

        {/* Right side: User Profile with Student 6-digit ID Badge */}
        <Box display="flex" alignItems="center" gap={1.5}>
          <Box display="flex" alignItems="center" gap={1}>
            <Avatar sx={{ bgcolor: currentUser?.avatarColor || '#1a73e8', width: 38, height: 38, fontWeight: 'bold' }}>
              {currentUser?.fullName?.charAt(0) || 'U'}
            </Avatar>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <Typography variant="subtitle2" fontWeight="600" sx={{ lineHeight: 1.1 }}>
                {currentUser?.fullName}
              </Typography>
              
              <Box display="flex" alignItems="center" gap={0.5} sx={{ mt: 0.2 }}>
                <Chip
                  icon={isAdmin ? <AdminIcon fontSize="small" /> : <StudentIcon fontSize="small" />}
                  label={isAdmin ? 'Giáo Viên' : 'Học Sinh'}
                  size="small"
                  color={isAdmin ? 'primary' : 'default'}
                  sx={{ height: 20, fontSize: '0.7rem' }}
                />
                {/* Display 6-digit Student ID */}
                {currentUser?.studentCode && (
                  <Chip
                    icon={<BadgeIcon fontSize="small" />}
                    label={`ID: ${currentUser.studentCode}`}
                    size="small"
                    color="secondary"
                    sx={{ height: 20, fontSize: '0.7rem', fontWeight: 'bold' }}
                  />
                )}
              </Box>
            </Box>
          </Box>

          <Button
            variant="outlined"
            color="error"
            size="small"
            startIcon={<LogoutIcon />}
            onClick={onLogout}
            sx={{ borderRadius: 5, px: 2 }}
          >
            Đăng Xuất
          </Button>
        </Box>
      </Toolbar>

      {/* Student Join Class Modal */}
      <Dialog open={openJoinModal} onClose={() => setOpenJoinModal(false)} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight="bold">Tham Gia Lớp Học Bằng Mã Lớp (6 Số)</DialogTitle>
        <DialogContent>
          <Box display="flex" flexDirection="column" gap={2} sx={{ pt: 1 }}>
            {joinError && <Alert severity="error">{joinError}</Alert>}
            {joinSuccess && <Alert severity="success">{joinSuccess}</Alert>}

            <Typography variant="body2" color="text.secondary">
              Nhập Mã Lớp Học gồm 6 chữ số do Thầy giáo cung cấp (VD: <strong>839201</strong> hoặc <strong>572910</strong>):
            </Typography>

            <TextField
              label="Mã Lớp Học (6 Chữ Số)"
              placeholder="VD: 839201"
              fullWidth
              value={joinClassCodeInput}
              onChange={(e) => setJoinClassCodeInput(e.target.value)}
              autoFocus
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setOpenJoinModal(false)}>Hủy</Button>
          <Button variant="contained" onClick={handleJoinSubmit} disableElevation>
            Xác Nhận Tham Gia Lớp
          </Button>
        </DialogActions>
      </Dialog>
    </AppBar>
  );
}
