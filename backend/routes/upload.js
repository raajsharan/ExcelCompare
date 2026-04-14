const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { getExcelHeaders } = require('../utils/excelParser');

const router = express.Router();

// Configure multer for file uploads
const uploadsDir = path.join(__dirname, '..', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    // Generate unique filename with original extension
    const ext = path.extname(file.originalname);
    const filename = `${uuidv4()}${ext}`;
    cb(null, filename);
  }
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    '.xls',
    '.xlsx',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  ];

  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.includes(ext) || allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Only Excel files (.xls, .xlsx) are allowed'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  }
});

// Upload endpoint for both files
router.post('/', upload.fields([
  { name: 'fileA', maxCount: 1 },
  { name: 'fileB', maxCount: 1 }
]), async (req, res) => {
  try {
    const result = {
      fileA: null,
      fileB: null
    };

    if (req.files.fileA && req.files.fileA[0]) {
      const fileA = req.files.fileA[0];
      const headers = getExcelHeaders(fileA.path);
      result.fileA = {
        id: fileA.filename,
        originalName: fileA.originalname,
        headers
      };
    }

    if (req.files.fileB && req.files.fileB[0]) {
      const fileB = req.files.fileB[0];
      const headers = getExcelHeaders(fileB.path);
      result.fileB = {
        id: fileB.filename,
        originalName: fileB.originalname,
        headers
      };
    }

    if (!result.fileA && !result.fileB) {
      return res.status(400).json({ error: 'At least one file must be uploaded' });
    }

    res.json(result);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: error.message || 'Upload failed' });
  }
});

// Middleware to handle multer errors
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File size too large (max 50MB)' });
    }
    return res.status(400).json({ error: error.message });
  }
  next(error);
});

module.exports = router;
