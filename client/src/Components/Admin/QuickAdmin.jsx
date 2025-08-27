import React from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminPanel from './AdminPanel';

const QuickAdmin = () => {
  const [searchParams] = useSearchParams();
  const adminKey = searchParams.get('key');
  
  // Quick admin access for testing
  if (adminKey === 'furry123') {
    return <AdminPanel />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-md p-8 text-center">
        <h1 className="text-2xl font-bold text-[#3A2E25] mb-4">🔒 Access Denied</h1>
        <p className="text-gray-600 mb-6">Invalid admin access key</p>
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="text-sm font-semibold text-blue-800 mb-2">For Testing:</h3>
          <p className="text-xs text-blue-700">
            Try: <code className="bg-blue-200 px-1 rounded">/quick-admin?key=furry123</code>
          </p>
        </div>
        
        <button 
          onClick={() => window.location.href = '/Home'}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition"
        >
          Back to Home
        </button>
      </div>
    </div>
  );
};

export default QuickAdmin;
