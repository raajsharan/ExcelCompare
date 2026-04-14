import React from 'react';

function ColumnSelector({
  fileAHeaders,
  fileBHeaders,
  compareColumnA,
  setCompareColumnA,
  compareColumnB,
  setCompareColumnB,
  includeColumnsA,
  setIncludeColumnsA,
  includeColumnsB,
  setIncludeColumnsB,
  fetchColumnB,
  setFetchColumnB,
  fetchColumnA,
  setFetchColumnA
}) {
  const handleMultiSelectA = (column) => {
    if (includeColumnsA.includes(column)) {
      setIncludeColumnsA(includeColumnsA.filter(c => c !== column));
    } else {
      setIncludeColumnsA([...includeColumnsA, column]);
    }
  };

  const handleMultiSelectB = (column) => {
    if (includeColumnsB.includes(column)) {
      setIncludeColumnsB(includeColumnsB.filter(c => c !== column));
    } else {
      setIncludeColumnsB([...includeColumnsB, column]);
    }
  };

  return (
    <div className="space-y-6">
      {/* Compare Columns */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <span className="flex items-center">
              <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded mr-2">File A</span>
              Compare Column *
            </span>
          </label>
          <select
            value={compareColumnA}
            onChange={(e) => setCompareColumnA(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors bg-white"
          >
            <option value="">Select column to compare</option>
            {fileAHeaders.map((header) => (
              <option key={header} value={header}>{header}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            <span className="flex items-center">
              <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded mr-2">File B</span>
              Compare Column *
            </span>
          </label>
          <select
            value={compareColumnB}
            onChange={(e) => setCompareColumnB(e.target.value)}
            className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white"
          >
            <option value="">Select column to compare</option>
            {fileBHeaders.map((header) => (
              <option key={header} value={header}>{header}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Fetch Column from File B */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <span className="flex items-center">
            <span className="bg-purple-100 text-purple-800 text-xs px-2 py-1 rounded mr-2">Required</span>
            Column to Fetch from File B *
          </span>
        </label>
        <select
          value={fetchColumnB}
          onChange={(e) => setFetchColumnB(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors bg-white"
        >
          <option value="">Select column to fetch when match found</option>
          {fileBHeaders.map((header) => (
            <option key={header} value={header}>{header}</option>
          ))}
        </select>
        <p className="text-sm text-gray-500 mt-1">
          This column's value from File B will be included in the output for matched rows
        </p>
      </div>

      {/* Optional Fetch Column from File A */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          <span className="flex items-center">
            <span className="bg-gray-100 text-gray-800 text-xs px-2 py-1 rounded mr-2">Optional</span>
            Additional Column from File A
          </span>
        </label>
        <select
          value={fetchColumnA}
          onChange={(e) => setFetchColumnA(e.target.value)}
          className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-gray-500 focus:border-gray-500 transition-colors bg-white"
        >
          <option value="">Select additional column (optional)</option>
          {fileAHeaders.map((header) => (
            <option key={header} value={header}>{header}</option>
          ))}
        </select>
      </div>

      {/* Multi-select for Additional Columns */}
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Columns from File A
          </label>
          <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto bg-gray-50">
            {fileAHeaders.map((header) => (
              <label key={header} className="flex items-center space-x-2 py-1.5 cursor-pointer hover:bg-gray-100 rounded px-2">
                <input
                  type="checkbox"
                  checked={includeColumnsA.includes(header)}
                  onChange={() => handleMultiSelectA(header)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">{header}</span>
              </label>
            ))}
          </div>
          {includeColumnsA.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              {includeColumnsA.length} column(s) selected
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Additional Columns from File B
          </label>
          <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto bg-gray-50">
            {fileBHeaders.map((header) => (
              <label key={header} className="flex items-center space-x-2 py-1.5 cursor-pointer hover:bg-gray-100 rounded px-2">
                <input
                  type="checkbox"
                  checked={includeColumnsB.includes(header)}
                  onChange={() => handleMultiSelectB(header)}
                  className="w-4 h-4 text-green-600 border-gray-300 rounded focus:ring-green-500"
                />
                <span className="text-sm text-gray-700">{header}</span>
              </label>
            ))}
          </div>
          {includeColumnsB.length > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              {includeColumnsB.length} column(s) selected
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default ColumnSelector;
