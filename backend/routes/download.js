const express = require('express');
const path = require('path');
const fs = require('fs');

const router = express.Router();

const resultsDir = path.join(__dirname, '..', 'results');

router.get('/:filename', (req, res) => {
  try {
    const { filename } = req.params;

    // Validate filename to prevent directory traversal
    if (!/^[a-zA-Z0-9_-]+\.xlsx$/.test(filename)) {
      return res.status(400).json({ error: 'Invalid filename' });
    }

    const filePath = path.join(resultsDir, filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'File not found' });
    }

    res.download(filePath, filename);
  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({ error: error.message || 'Download failed' });
  }
});

module.exports = router;
