const express = require('express');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { parseExcelFile, writeExcelFile } = require('../utils/excelParser');
const { compareFiles } = require('../utils/comparator');

const router = express.Router();

const resultsDir = path.join(__dirname, '..', 'results');
const uploadsDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(resultsDir)) {
  fs.mkdirSync(resultsDir, { recursive: true });
}

router.post('/', async (req, res) => {
  try {
    const {
      fileAId,
      fileBId,
      fileACompareColumn,
      fileBCompareColumn,
      fileAIncludeColumns = [],
      fileBIncludeColumns = [],
      fileBFetchColumn,
      fileAFetchColumn
    } = req.body;

    // Validate required fields
    if (!fileAId || !fileBId) {
      return res.status(400).json({ error: 'Both file IDs are required' });
    }

    if (!fileACompareColumn || !fileBCompareColumn) {
      return res.status(400).json({ error: 'Compare columns are required' });
    }

    if (!fileBFetchColumn) {
      return res.status(400).json({ error: 'Column to fetch from File B is required' });
    }

    // Parse both Excel files
    const fileAPath = path.join(uploadsDir, fileAId);
    const fileBPath = path.join(uploadsDir, fileBId);

    if (!fs.existsSync(fileAPath) || !fs.existsSync(fileBPath)) {
      return res.status(404).json({ error: 'One or both files not found' });
    }

    const fileAData = parseExcelFile(fileAPath);
    const fileBData = parseExcelFile(fileBPath);

    // Perform comparison
    const results = compareFiles({
      fileAData: fileAData.data,
      fileBData: fileBData.data,
      fileACompareColumn,
      fileBCompareColumn,
      fileAIncludeColumns,
      fileBIncludeColumns,
      fileBFetchColumn,
      fileAFetchColumn
    });

    // Generate output file
    const outputFilename = `comparison_${uuidv4()}.xlsx`;
    const outputPath = path.join(resultsDir, outputFilename);

    writeExcelFile(outputPath, results);

    res.json({
      success: true,
      downloadId: outputFilename,
      rowCount: results.length,
      matchedCount: results.filter(r => r['Match Status'] === 'Matched').length,
      unmatchedCount: results.filter(r => r['Match Status'] === 'Not Matched').length
    });
  } catch (error) {
    console.error('Comparison error:', error);
    res.status(500).json({ error: error.message || 'Comparison failed' });
  }
});

module.exports = router;
