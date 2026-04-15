const XLSX = require('xlsx');

function getFirstWorksheet(workbook) {
  if (!workbook || !Array.isArray(workbook.SheetNames) || workbook.SheetNames.length === 0) {
    throw new Error('The uploaded Excel file has no worksheets');
  }

  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];

  if (!worksheet) {
    throw new Error('Unable to read the first worksheet in the uploaded file');
  }

  return worksheet;
}

/**
 * Parse an Excel file and return headers and row data
 * @param {string} filePath - Path to the Excel file
 * @returns {Object} - { headers: string[], data: Object[] }
 */
function parseExcelFile(filePath) {
  // Read the Excel file
  const workbook = XLSX.readFile(filePath);

  // Get the first sheet
  const worksheet = getFirstWorksheet(workbook);

  // Convert to JSON with header row
  const jsonData = XLSX.utils.sheet_to_json(worksheet);

  // Extract headers from the first row
  const headers = jsonData.length > 0
    ? Object.keys(jsonData[0])
    : [];

  return { headers, data: jsonData };
}

/**
 * Get headers from an Excel file without loading all data
 * @param {string} filePath - Path to the Excel file
 * @returns {string[]} - Array of column headers
 */
function getExcelHeaders(filePath) {
  const workbook = XLSX.readFile(filePath, { sheetRows: 1 });
  const worksheet = getFirstWorksheet(workbook);
  const jsonData = XLSX.utils.sheet_to_json(worksheet);

  return jsonData.length > 0 ? Object.keys(jsonData[0]) : [];
}

/**
 * Write data to an Excel file
 * @param {string} filePath - Output path
 * @param {Object[]} data - Array of row objects
 */
function writeExcelFile(filePath, data) {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Comparison Results');
  XLSX.writeFile(workbook, filePath);
}

module.exports = {
  parseExcelFile,
  getExcelHeaders,
  writeExcelFile
};
