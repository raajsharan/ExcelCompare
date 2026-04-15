import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import ColumnSelector from './components/ColumnSelector';
import Results from './components/Results';

const API_URL = import.meta.env.PROD ? '/api' : 'http://localhost:3001/api';

function App() {
  const [fileA, setFileA] = useState(null);
  const [fileB, setFileB] = useState(null);
  const [fileAData, setFileAData] = useState(null);
  const [fileBData, setFileBData] = useState(null);
  const [compareColumnA, setCompareColumnA] = useState('');
  const [compareColumnB, setCompareColumnB] = useState('');
  const [includeColumnsA, setIncludeColumnsA] = useState([]);
  const [includeColumnsB, setIncludeColumnsB] = useState([]);
  const [fetchColumnB, setFetchColumnB] = useState('');
  const [fetchColumnA, setFetchColumnA] = useState('');
  const [comparisonResult, setComparisonResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileUpload = async (file, fileType) => {
    const formData = new FormData();
    // Backend upload route expects "file"; keep this consistent for both inputs.
    formData.append('file', file);

    try {
      const response = await fetch(`${API_URL}/upload`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Upload failed');
      }

      const data = await response.json();

      if (fileType === 'A') {
        setFileA(data.file);
        setFileAData({ id: data.file.id, headers: data.file.headers });
      } else {
        setFileB(data.file);
        setFileBData({ id: data.file.id, headers: data.file.headers });
      }

      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleCompare = async () => {
    if (!fileAData || !fileBData) {
      setError('Please upload both files first');
      return;
    }

    if (!compareColumnA || !compareColumnB) {
      setError('Please select compare columns for both files');
      return;
    }

    if (!fetchColumnB) {
      setError('Please select a column to fetch from File B');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`${API_URL}/compare`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          fileAId: fileAData.id,
          fileBId: fileBData.id,
          fileACompareColumn: compareColumnA,
          fileBCompareColumn: compareColumnB,
          fileAIncludeColumns: includeColumnsA,
          fileBIncludeColumns: includeColumnsB,
          fileBFetchColumn: fetchColumnB,
          fileAFetchColumn: fetchColumnA || undefined
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Comparison failed');
      }

      const data = await response.json();
      setComparisonResult(data);
    } catch (err) {
      setError(err.message);
      setComparisonResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setFileA(null);
    setFileB(null);
    setFileAData(null);
    setFileBData(null);
    setCompareColumnA('');
    setCompareColumnB('');
    setIncludeColumnsA([]);
    setIncludeColumnsB([]);
    setFetchColumnB('');
    setFetchColumnA('');
    setComparisonResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">
            Excel File Comparator
          </h1>
          <p className="text-gray-600">
            Compare two Excel files and fetch matched data
          </p>
        </header>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
            <span className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
              1
            </span>
            Upload Files
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <FileUpload
              label="File A"
              description="Primary file to compare"
              onFileUpload={(file) => handleFileUpload(file, 'A')}
              uploadedFile={fileA}
            />
            <FileUpload
              label="File B"
              description="Reference file for matching"
              onFileUpload={(file) => handleFileUpload(file, 'B')}
              uploadedFile={fileB}
            />
          </div>
        </div>

        {fileAData && fileBData && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-semibold text-gray-700 mb-4 flex items-center">
              <span className="bg-blue-500 text-white rounded-full w-8 h-8 flex items-center justify-center mr-3 text-sm">
                2
              </span>
              Select Columns
            </h2>
            <ColumnSelector
              fileAHeaders={fileAData.headers}
              fileBHeaders={fileBData.headers}
              compareColumnA={compareColumnA}
              setCompareColumnA={setCompareColumnA}
              compareColumnB={compareColumnB}
              setCompareColumnB={setCompareColumnB}
              includeColumnsA={includeColumnsA}
              setIncludeColumnsA={setIncludeColumnsA}
              includeColumnsB={includeColumnsB}
              setIncludeColumnsB={setIncludeColumnsB}
              fetchColumnB={fetchColumnB}
              setFetchColumnB={setFetchColumnB}
              fetchColumnA={fetchColumnA}
              setFetchColumnA={setFetchColumnA}
            />
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
            <p className="text-red-600 font-medium">Error: {error}</p>
          </div>
        )}

        <div className="flex gap-4 mb-6">
          <button
            onClick={handleCompare}
            disabled={loading || !fileAData || !fileBData}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 flex items-center justify-center"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing...
              </>
            ) : (
              'Compare Files'
            )}
          </button>
          <button
            onClick={handleReset}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-semibold rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            Reset
          </button>
        </div>

        {comparisonResult && (
          <Results
            result={comparisonResult}
            apiUrl={API_URL}
          />
        )}
      </div>
    </div>
  );
}

export default App;
