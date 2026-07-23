import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  IconButton,
  Divider,
} from '@mui/material';
import {
  Close as CloseIcon,
  Download as DownloadIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
} from '@mui/icons-material';

export default function FileViewerModal({ open, onClose, fileData, title }) {
  if (!fileData) return null;

  const isPdf = fileData.fileType === 'PDF' || fileData.fileUrl?.endsWith('.pdf');

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle sx={{ m: 0, p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box display="flex" alignItems="center" gap={1}>
          {isPdf ? <PdfIcon color="error" /> : <ImageIcon color="primary" />}
          <Typography variant="h6" fontWeight="600">
            {title || fileData.studentName || 'Xem Bài Làm'}
          </Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <Divider />
      <DialogContent sx={{ p: 2, backgroundColor: '#f1f3f4', textAlign: 'center', minHeight: 450 }}>
        {isPdf ? (
          <iframe
            src={fileData.fileUrl}
            title="Viewer PDF"
            width="100%"
            height="550px"
            style={{ border: 'none', borderRadius: 8 }}
          />
        ) : (
          <Box
            component="img"
            src={fileData.fileUrl}
            alt="Homework Solution"
            sx={{
              maxWidth: '100%',
              maxHeight: '650px',
              objectFit: 'contain',
              borderRadius: 2,
              boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
              backgroundColor: '#ffffff',
            }}
          />
        )}
      </DialogContent>
      {fileData.note && (
        <Box sx={{ px: 3, py: 1.5, borderTop: '1px solid #e0e0e0', backgroundColor: '#fafafa' }}>
          <Typography variant="caption" color="text.secondary" fontWeight="bold">
            GHI CHÚ CỦA HỌC SINH:
          </Typography>
          <Typography variant="body2" color="text.primary">
            "{fileData.note}"
          </Typography>
        </Box>
      )}
      <DialogActions sx={{ p: 2 }}>
        {fileData.fileUrl && (
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            href={fileData.fileUrl}
            download="bai_lam_toan.png"
            target="_blank"
          >
            Tải về
          </Button>
        )}
        <Button variant="contained" onClick={onClose} disableElevation>
          Đóng
        </Button>
      </DialogActions>
    </Dialog>
  );
}
