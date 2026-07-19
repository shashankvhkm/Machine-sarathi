const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create directories on startup if they don't exist
const uploadBase = path.join(__dirname, '../../uploads');
['images', 'videos', 'misc'].forEach(dir => {
  const p = path.join(uploadBase, dir);
  if (!fs.existsSync(p)) fs.mkdirSync(p, { recursive: true });
});

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const isVideo = file.mimetype.startsWith('video/');
    cb(null, path.join(uploadBase, isVideo ? 'videos' : 'images'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).substr(2, 9)}${ext}`);
  }
});

const fileFilter = (req, file, cb) => {
  const allowed = [
    'image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif',
    'video/mp4', 'video/mpeg', 'video/quicktime', 'video/webm', 'video/x-msvideo'
  ];
  if (allowed.includes(file.mimetype)) cb(null, true);
  else cb(new Error(`File type ${file.mimetype} not allowed`), false);
};

module.exports = multer({
  storage,
  fileFilter,
   limits: { fileSize: 2 * 1024 * 1024 * 1024 } 
});