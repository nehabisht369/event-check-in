import React, { useState } from 'react';
import { testConnection, testCORS } from '../services/api';

const CORSTest = () => {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const addResult = (test, status, message) => {
    setResults(prev => [...prev, { test, status, message, timestamp: new Date().toLocaleTimeString() }]);
  };

  const runTests = async () => {
    setLoading(true);
    setResults([]);

    try {
      // Test 1: Health Check
      addResult('Health Check', 'running', 'Testing basic connectivity...');
      const healthResponse = await testConnection();
      addResult('Health Check', 'success', `✅ ${healthResponse.data.message}`);
    } catch (error) {
      addResult('Health Check', 'error', `❌ ${error.message}`);
    }

    try {
      // Test 2: CORS Test
      addResult('CORS Test', 'running', 'Testing CORS configuration...');
      const corsResponse = await testCORS();
      addResult('CORS Test', 'success', `✅ ${corsResponse.data.message} - Origin: ${corsResponse.data.origin}`);
    } catch (error) {
      addResult('CORS Test', 'error', `❌ ${error.message}`);
    }

    try {
      // Test 3: Registration Test
      addResult('Registration Test', 'running', 'Testing registration endpoint...');
      const registrationData = {
        role: 'organizer',
        name: 'CORS Test User',
        email: `cors.test.${Date.now()}@example.com`,
        password: 'password123',
        organization: 'CORS Test Org'
      };

      const response = await fetch('http://localhost:5001/api/register/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(registrationData),
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        addResult('Registration Test', 'success', `✅ ${data.message}`);
      } else {
        const errorData = await response.json();
        addResult('Registration Test', 'error', `❌ ${errorData.error}`);
      }
    } catch (error) {
      addResult('Registration Test', 'error', `❌ ${error.message}`);
    }

    setLoading(false);
  };

  const clearResults = () => {
    setResults([]);
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">CORS Configuration Test</h2>
        
        <div className="mb-6">
          <button
            onClick={runTests}
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-4 rounded mr-4"
          >
            {loading ? 'Running Tests...' : 'Run CORS Tests'}
          </button>
          
          <button
            onClick={clearResults}
            className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded"
          >
            Clear Results
          </button>
        </div>

        <div className="space-y-4">
          {results.map((result, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-l-4 ${
                result.status === 'success'
                  ? 'bg-green-50 border-green-400'
                  : result.status === 'error'
                  ? 'bg-red-50 border-red-400'
                  : 'bg-yellow-50 border-yellow-400'
              }`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-semibold text-gray-900">{result.test}</h3>
                  <p className="text-gray-700 mt-1">{result.message}</p>
                </div>
                <span className="text-sm text-gray-500">{result.timestamp}</span>
              </div>
            </div>
          ))}
        </div>

        {results.length === 0 && !loading && (
          <div className="text-center py-8 text-gray-500">
            Click "Run CORS Tests" to test the backend connectivity and CORS configuration.
          </div>
        )}

        <div className="mt-8 p-4 bg-blue-50 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">CORS Configuration Info:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• Allowed Origins: http://localhost:3000, http://localhost:5173, http://127.0.0.1:3000, http://127.0.0.1:5173</li>
            <li>• Credentials: Enabled</li>
            <li>• Methods: GET, POST, PUT, DELETE, PATCH, OPTIONS</li>
            <li>• Headers: Origin, X-Requested-With, Content-Type, Accept, Authorization, Cache-Control, Pragma</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default CORSTest;
