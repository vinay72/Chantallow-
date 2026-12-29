const multer = require('multer');
const path = require('path');
const fs = require('fs');

const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads', 'products');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-z0-9_-]/gi, '-')
      .slice(0, 40);
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeBase}${ext}`);
  },
});

const ALLOWED = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

function fileFilter(req, file, cb) {
  if (ALLOWED.has(file.mimetype)) return cb(null, true);
  const err = new Error(`Unsupported file type: ${file.mimetype}`);
  err.status = 400;
  cb(err);
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024, files: 17 }, // 50MB/file, up to 15 media + 2 covers (4 oz, 2 oz)
});

// Product create/edit: same rules, but allows one large file for the optional
// banner video (up to 300MB). server.js still holds every other file on that
// form to the normal 50MB.
const BANNER_VIDEO_MAX = 300 * 1024 * 1024;
const uploadProduct = multer({
  storage,
  fileFilter,
  limits: { fileSize: BANNER_VIDEO_MAX, files: 18 }, // + 1 banner video
});

module.exports = { upload, uploadProduct, UPLOAD_DIR, BANNER_VIDEO_MAX };
