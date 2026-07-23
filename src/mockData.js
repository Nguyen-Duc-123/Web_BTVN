// Helper to generate sample canvas image data URLs for realistic math homework submissions
const createMathCanvasImage = (studentName, title) => {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 1000;
  const ctx = canvas.getContext('2d');

  // Background grid (graph paper style)
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 800, 1000);
  ctx.strokeStyle = '#e0e7ff';
  ctx.lineWidth = 1;
  for (let x = 0; x < 800; x += 25) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 1000);
    ctx.stroke();
  }
  for (let y = 0; y < 1000; y += 25) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(800, y);
    ctx.stroke();
  }

  // Header line
  ctx.fillStyle = '#1a73e8';
  ctx.font = 'bold 22px Roboto, sans-serif';
  ctx.fillText(`BÀI LÀM: ${title.toUpperCase()}`, 40, 50);

  ctx.fillStyle = '#3c4043';
  ctx.font = '16px Roboto, sans-serif';
  ctx.fillText(`Học sinh: ${studentName}`, 40, 80);
  ctx.fillText(`Thời gian nộp bài: ${new Date().toLocaleDateString('vi-VN')}`, 40, 105);

  ctx.strokeStyle = '#1a73e8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(40, 120);
  ctx.lineTo(760, 120);
  ctx.stroke();

  // Math equations simulation
  ctx.fillStyle = '#1e293b';
  ctx.font = '18px monospace';
  const lines = [
    "Câu 1: Cho hàm số y = f(x) = x^3 - 3x^2 + 2",
    "  Tập xác định D = R.",
    "  Ta có f'(x) = 3x^2 - 6x",
    "  Cho f'(x) = 0 <=> 3x(x - 2) = 0 <=> x = 0 hoặc x = 2.",
    "  Bảng biến thiên:",
    "   x   | -∞       0       2       +∞",
    "  f'(x)|     +    0   -   0   +",
    "  f(x) |   -∞ →  2 ↓ -2 →  +∞",
    "  => Hàm số đồng biến trên (-∞; 0) và (2; +∞).",
    "  => Hàm số nghịch biến trên (0; 2).",
    "",
    "Câu 2: Tim m de ham so y = (x + m)/(x - 1) dong bien tren (1; +oo)",
    "  Ta co y' = (-1 - m) / (x - 1)^2",
    "  De ham so dong bien tren (1; +oo) thi y' > 0, ∀x > 1",
    "  <=> -1 - m > 0 <=> m < -1.",
    "  Vay gia tri can tim la m < -1."
  ];

  let yPos = 160;
  lines.forEach(line => {
    ctx.fillText(line, 40, yPos);
    yPos += 30;
  });

  return canvas.toDataURL('image/png');
};

export const INITIAL_DATA = {
  users: [
    { id: 'usr-admin', username: 'admin', password: '123', fullName: 'Thầy Nguyễn Đức (Giáo Viên)', role: 'ADMIN', avatarColor: '#1a73e8' },
    { id: 'usr-st-1', username: 'vananh12', password: '123', fullName: 'Nguyễn Văn Anh', role: 'STUDENT', studentId: 'st-1', studentCode: '100231', avatarColor: '#1a73e8' },
    { id: 'usr-st-2', username: 'baotran', password: '123', fullName: 'Trần Thị Bảo', role: 'STUDENT', studentId: 'st-2', studentCode: '100232', avatarColor: '#e91e63' },
    { id: 'usr-st-3', username: 'cuongle', password: '123', fullName: 'Lê Hoàng Cường', role: 'STUDENT', studentId: 'st-3', studentCode: '100233', avatarColor: '#9c27b0' },
    { id: 'usr-st-4', username: 'dungpham', password: '123', fullName: 'Phạm Minh Dũng', role: 'STUDENT', studentId: 'st-4', studentCode: '100234', avatarColor: '#2e7d32' },
    { id: 'usr-st-5', username: 'emvu', password: '123', fullName: 'Vũ Thị Em', role: 'STUDENT', studentId: 'st-5', studentCode: '100235', avatarColor: '#ff9800' },
  ],
  classes: [
    {
      id: 'class-12a1',
      name: 'Lớp Toán 12 A1 - Chuyên Đề Thi THPTQG 2026',
      code: 'MATH12-A1',
      teacherName: 'Thầy Nguyễn Đức',
      studentIds: ['st-1', 'st-2', 'st-3', 'st-4', 'st-5'],
    },
    {
      id: 'class-12a2',
      name: 'Lớp Toán 12 A2 - Nâng Cao Hình Học OXYZ',
      code: 'MATH12-A2',
      teacherName: 'Thầy Nguyễn Đức',
      studentIds: ['st-1', 'st-4'],
    },
  ],
  students: [
    { id: 'st-1', fullName: 'Nguyễn Văn Anh', username: 'vananh12', studentCode: '100231', avatarColor: '#1a73e8' },
    { id: 'st-2', fullName: 'Trần Thị Bảo', username: 'baotran', studentCode: '100232', avatarColor: '#e91e63' },
    { id: 'st-3', fullName: 'Lê Hoàng Cường', username: 'cuongle', studentCode: '100233', avatarColor: '#9c27b0' },
    { id: 'st-4', fullName: 'Phạm Minh Dũng', username: 'dungpham', studentCode: '100234', avatarColor: '#2e7d32' },
    { id: 'st-5', fullName: 'Vũ Thị Em', username: 'emvu', studentCode: '100235', avatarColor: '#ff9800' },
  ],
  sessions: [
    {
      id: 'sess-1',
      classId: 'class-12a1',
      title: 'Buổi 1: Tính Đơn Điệu Của Hàm Số',
      date: '2026-07-15',
      materials: [
        { id: 'mat-1', title: 'Bài giảng slide Buổi 1 - Hàm số.pdf', fileUrl: '#', fileType: 'PDF' },
        { id: 'mat-2', title: 'Tóm tắt lý thuyết & Công thức tính nhanh.pdf', fileUrl: '#', fileType: 'PDF' },
      ],
      assignment: {
        id: 'assign-1',
        title: 'Bài Tập Về Nhà Buổi 1: Tính Đơn Điệu Hàm Số (20 câu trắc nghiệm + 2 tự luận)',
        dueDate: '2026-07-24T23:59:00',
        instructions: 'Trình bày chi tiết bài giải tự luận và nộp hình ảnh bài làm rõ nét hoặc file PDF duy nhất.',
        isAnswerKeyPublished: true,
        answerKeyUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
      },
    },
    {
      id: 'sess-2',
      classId: 'class-12a1',
      title: 'Buổi 2: Cực Trị & Giá Trị Lớn Nhất - Nhỏ Nhất',
      date: '2026-07-22',
      materials: [
        { id: 'mat-3', title: 'Phương pháp giải các bài toán cực trị chứa tham số m.pdf', fileUrl: '#', fileType: 'PDF' },
      ],
      assignment: {
        id: 'assign-2',
        title: 'Bài Tập Về Nhà Buổi 2: Cực Trị Hàm Số Chứa Tham Số M',
        dueDate: '2026-07-28T23:59:00',
        instructions: 'Chụp hình vở ghi bài làm tự luận hoặc nộp file PDF bài tập.',
        isAnswerKeyPublished: false,
        answerKeyUrl: null,
      },
    },
    {
      id: 'sess-3',
      classId: 'class-12a2',
      title: 'Buổi 1 OXYZ: Véctơ và Phương Trình Mặt Phẳng',
      date: '2026-07-21',
      materials: [
        { id: 'mat-4', title: 'Chuyên đề Hình học Tọa độ OXYZ 12.pdf', fileUrl: '#', fileType: 'PDF' },
      ],
      assignment: {
        id: 'assign-3',
        title: 'Bài Tập Về Nhà Buổi 1 (Lớp A2): Tọa Độ Trong Không Gian & Viết PT Mặt Phẳng',
        dueDate: '2026-07-29T23:59:00',
        instructions: 'Nộp file ảnh giải các câu tự luận OXYZ.',
        isAnswerKeyPublished: false,
        answerKeyUrl: null,
      },
    },
  ],
  // Pre-populated submissions
  submissions: [
    {
      id: 'sub-1',
      assignmentId: 'assign-1',
      studentId: 'st-1',
      studentName: 'Nguyễn Văn Anh',
      submittedAt: '2026-07-20T14:30:00',
      fileType: 'IMAGE',
      fileUrl: createMathCanvasImage('Nguyễn Văn Anh', 'Tính Đơn Điệu Của Hàm Số'),
      note: 'Thầy ơi em làm xong phần tự luận rồi ạ, nhờ Thầy xem giúp em câu 2!',
    },
    {
      id: 'sub-2',
      assignmentId: 'assign-1',
      studentId: 'st-2',
      studentName: 'Trần Thị Bảo',
      submittedAt: '2026-07-21T09:15:00',
      fileType: 'IMAGE',
      fileUrl: createMathCanvasImage('Trần Thị Bảo', 'Bài tập Buổi 1'),
      note: 'Em nộp bài đúng hạn ạ.',
    },
    {
      id: 'sub-3',
      assignmentId: 'assign-1',
      studentId: 'st-3',
      studentName: 'Lê Hoàng Cường',
      submittedAt: '2026-07-25T10:00:00', // Late submission simulation
      fileType: 'PDF',
      fileUrl: 'https://raw.githubusercontent.com/mozilla/pdf.js/ba2edeae/web/compressed.tracemonkey-pldi-09.pdf',
      note: 'Em xin lỗi thầy vì nộp muộn 1 chút do nhà mất điện.',
    },
  ],
};

