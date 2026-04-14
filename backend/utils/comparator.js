/**
 * Compare two datasets based on specified columns and fetch matched data
 * @param {Object[]} fileAData - Rows from File A
 * @param {Object[]} fileBData - Rows from File B
 * @param {string} fileACompareColumn - Column to compare in File A
 * @param {string} fileBCompareColumn - Column to compare in File B
 * @param {string[]} fileAIncludeColumns - Additional columns to include from File A
 * @param {string[]} fileBIncludeColumns - Additional columns to include from File B
 * @param {string} fileBFetchColumn - Column to fetch from File B when match found
 * @param {string} [fileAFetchColumn] - Optional column to fetch from File A
 * @returns {Object[]} - Comparison results
 */
function compareFiles({
  fileAData,
  fileBData,
  fileACompareColumn,
  fileBCompareColumn,
  fileAIncludeColumns = [],
  fileBIncludeColumns = [],
  fileBFetchColumn,
  fileAFetchColumn
}) {
  // Build a lookup map from File B: compareColumnValue -> row data
  const fileBMap = new Map();

  for (const row of fileBData) {
    const compareValue = row[fileBCompareColumn];
    if (compareValue !== undefined && compareValue !== null) {
      // Store the entire row for fetching additional data
      fileBMap.set(String(compareValue).trim().toLowerCase(), row);
    }
  }

  const results = [];

  // Process each row in File A
  for (const rowA of fileAData) {
    const compareValue = rowA[fileACompareColumn];
    const lookupKey = String(compareValue).trim().toLowerCase();
    const matchedRowB = fileBMap.get(lookupKey);
    const isMatched = matchedRowB !== undefined;

    // Build the result row
    const resultRow = {
      // Include the compare column value from File A
      [`${fileACompareColumn} (File A)`]: compareValue,

      // Include selected additional columns from File A
      ...Object.fromEntries(
        fileAIncludeColumns
          .filter(col => col !== fileACompareColumn)
          .map(col => [col, rowA[col]])
      ),

      // Match status
      'Match Status': isMatched ? 'Matched' : 'Not Matched',

      // Include selected columns from File B (only if matched)
      ...Object.fromEntries(
        fileBIncludeColumns.map(col => [
          `${col} (File B)`,
          isMatched ? matchedRowB[col] : 'N/A'
        ])
      ),

      // Fetch the specified column from File B
      ...(fileBFetchColumn && {
        [`${fileBFetchColumn} (Fetched)`]: isMatched ? matchedRowB[fileBFetchColumn] : 'N/A'
      }),

      // Optional: Fetch column from File A
      ...(fileAFetchColumn && {
        [`${fileAFetchColumn} (File A)`]: rowA[fileAFetchColumn]
      })
    };

    results.push(resultRow);
  }

  return results;
}

module.exports = {
  compareFiles
};
