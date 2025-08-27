import React, { useState, useEffect } from 'react';
import { auth, db } from '../../firebase';
import { doc, getDoc, updateDoc, deleteDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const AdminPanel = () => {
  const navigate = useNavigate();
  const [pendingDrivers, setPendingDrivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        await checkAdminStatus(currentUser.uid);
      } else {
        navigate('/admin');
      }
    });

    return () => unsubscribe();
  }, [navigate]);

  const checkAdminStatus = async (uid) => {
    try {
      const adminRef = doc(db, 'admins', uid);
      const adminSnap = await getDoc(adminRef);
      
      if (adminSnap.exists()) {
        setIsAdmin(true);
        fetchPendingDrivers();
      } else {
        navigate('/admin');
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      navigate('/admin');
    }
  };

  const fetchPendingDrivers = async () => {
    try {
      const user = auth.currentUser;
      if (!user) {
        setError('Please login as admin');
        setLoading(false);
        return;
      }

      const token = await user.getIdToken();
      const response = await fetch('http://localhost:5175/admin/pending-drivers', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        const data = await response.json();
        setPendingDrivers(data.pendingDrivers);
      } else {
        setError('Failed to fetch pending drivers');
      }
    } catch (error) {
      console.error('Error fetching pending drivers:', error);
      setError('Error loading data');
    } finally {
      setLoading(false);
    }
  };

  const approveDriver = async (uid) => {
    try {
      const user = auth.currentUser;
      if (!user) return;

      const token = await user.getIdToken();
      const response = await fetch(`http://localhost:5175/admin/approve-driver/${uid}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setPendingDrivers(prev => prev.filter(driver => driver.uid !== uid));
        alert('✅ Driver approved successfully!');
      } else {
        alert('❌ Failed to approve driver');
      }
    } catch (error) {
      console.error('Error approving driver:', error);
      alert('❌ Error approving driver');
    }
  };

  const declineDriver = async (uid) => {
    if (!confirm('Are you sure you want to decline this driver application? This action cannot be undone.')) {
      return;
    }

    try {
      const user = auth.currentUser;
      if (!user) return;

      const token = await user.getIdToken();
      const response = await fetch(`http://localhost:5175/admin/decline-driver/${uid}`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (response.ok) {
        setPendingDrivers(prev => prev.filter(driver => driver.uid !== uid));
        alert('❌ Driver application declined');
      } else {
        alert('❌ Failed to decline driver');
      }
    } catch (error) {
      console.error('Error declining driver:', error);
      alert('❌ Error declining driver');
    }
  };

  const handleLogout = async () => {
    try {
      // Sign out from Firebase Auth
      await auth.signOut();
      
      // Clear all local state
      setPendingDrivers([]);
      setIsAdmin(false);
      setError('');
      setLoading(false);
      
      // Navigate to home page instead of admin login
      navigate('/Home');
      
    } catch (error) {
      console.error('Error signing out:', error);
      setError('Failed to log out properly');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading admin panel...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f6f0] p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-[#3A2E25]">🛡️ Admin Panel</h1>
            <p className="text-[#8C6E56]">Manage driver registration requests</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm text-[#8C6E56] font-medium">
                Logged in as Admin
              </p>
              <p className="text-xs text-[#A1887F]">
                {auth.currentUser?.email}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg transition font-semibold flex items-center gap-2"
            >
              <span>🔓</span>
              Logout
            </button>
          </div>
        </div>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-[#E4D7C6] border border-[#D5BFAA] rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="text-2xl">⏳</div>
            <div>
              <h3 className="text-lg font-semibold text-[#3A2E25]">Pending Applications</h3>
              <p className="text-2xl font-bold text-[#3A2E25]">{pendingDrivers.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-[#E4D7C6] border border-[#D5BFAA] rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="text-2xl">✅</div>
            <div>
              <h3 className="text-lg font-semibold text-[#3A2E25]">Actions Today</h3>
              <p className="text-2xl font-bold text-[#3A2E25]">0</p>
            </div>
          </div>
        </div>
        
        <div className="bg-[#E4D7C6] border border-[#D5BFAA] rounded-lg p-6">
          <div className="flex items-center gap-3">
            <div className="text-2xl">🚗</div>
            <div>
              <h3 className="text-lg font-semibold text-[#3A2E25]">Total Requests</h3>
              <p className="text-2xl font-bold text-[#3A2E25]">{pendingDrivers.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Driver Applications */}
      {pendingDrivers.length === 0 ? (
        <div className="bg-[#E4D7C6] border border-[#D5BFAA] text-[#3A2E25] px-6 py-8 rounded-lg text-center">
          <div className="text-4xl mb-4">🎉</div>
          <h3 className="text-xl font-semibold mb-2">All Caught Up!</h3>
          <p>No pending driver applications at the moment.</p>
        </div>
      ) : (
        <div>
          <h2 className="text-2xl font-bold text-[#3A2E25] mb-6">Pending Driver Applications</h2>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {pendingDrivers.map((driver) => (
              <div key={driver.uid} className="bg-white rounded-lg shadow-lg border border-[#D5BFAA] p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center">
                    🚗
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-[#3A2E25]">{driver.name}</h3>
                    <p className="text-sm text-gray-600">{driver.email}</p>
                  </div>
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">📱 Phone:</span>
                    <span className="text-sm text-gray-800">{driver.phone}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">🚗 Vehicle:</span>
                    <span className="text-sm text-gray-800">{driver.vehicleModel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">🎨 Color:</span>
                    <span className="text-sm text-gray-800">{driver.vehicleColor}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">🔢 Plate:</span>
                    <span className="text-sm text-gray-800 font-mono">{driver.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">🚙 Type:</span>
                    <span className="text-sm text-gray-800">
                      {driver.vehicleType === 'car' ? '🚗 Car' : 
                       driver.vehicleType === 'bike' ? '🏍️ Bike' : 
                       driver.vehicleType === 'tuk' ? '🛺 Tuk Tuk' : driver.vehicleType}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-600">📅 Applied:</span>
                    <span className="text-sm text-gray-800">
                      {new Date(driver.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => approveDriver(driver.uid)}
                    className="flex-1 bg-[#A1887F] hover:bg-[#8C6E56] text-white font-semibold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                  >
                    ✅ Approve
                  </button>
                  <button
                    onClick={() => declineDriver(driver.uid)}
                    className="flex-1 bg-[#D7B899] hover:bg-[#C9A876] text-[#3A2E25] font-semibold py-3 px-4 rounded-lg transition duration-200 flex items-center justify-center gap-2"
                  >
                    ❌ Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default AdminPanel;
