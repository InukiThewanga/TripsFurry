import React, { useState, useEffect } from 'react';
import { auth, db } from '../../firebase';
import { doc, getDoc, collection, query, where, onSnapshot } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const DriverDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [driverData, setDriverData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await fetchDriverData(currentUser.uid);
      } else {
        // User logged out - redirect to home page
        navigate('/Home');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const fetchDriverData = async (uid) => {
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        if (userData.role === 'driver') {
          setDriverData(userData);
        } else {
          navigate('/UserProfile'); // Redirect non-drivers
        }
      }
    } catch (error) {
      console.error('Error fetching driver data:', error);
    }
  };

  const handleLogout = async () => {
    try {
      // Sign out from Firebase Auth
      await auth.signOut();
      
      // Clear all local state
      setUser(null);
      setDriverData(null);
      setLoading(false);
      
      // Navigate to home page
      navigate('/Home');
      
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading driver dashboard...</div>
      </div>
    );
  }

  if (!driverData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Access Denied</h2>
          <p className="text-gray-600">This dashboard is only for registered drivers.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f6f0] p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#A1887F] to-[#8C6E56] text-white rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">🚗 Driver Portal</h1>
              <p className="text-lg">Welcome back, {driverData.name}!</p>
              <p className="text-sm opacity-90 mt-1">Use the mobile app to start accepting rides</p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <div className="text-sm opacity-90">Vehicle</div>
                <div className="text-xl font-semibold">
                  {driverData.vehicleModel} - {driverData.vehicleNumber}
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm opacity-90 font-medium mb-1">
                  Logged in as Driver
                </p>
                <p className="text-xs opacity-75 mb-3">
                  {driverData.email}
                </p>
                <button
                  onClick={handleLogout}
                  className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition font-semibold flex items-center gap-2"
                >
                  <span>🔓</span>
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* App Download CTA */}
        <div className="bg-gradient-to-r from-[#D7B899] to-[#C9A876] text-[#3A2E25] rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            <div className="text-6xl">📱</div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold mb-2">Use Trips Furry Driver Mobile App</h2>
              <p className="text-lg mb-4">To accept rides and manage your trips, please use our dedicated mobile application. This web portal is for account management only.</p>
              <div className="flex gap-4 flex-wrap">
                <div className="bg-white bg-opacity-30 text-[#3A2E25] px-6 py-3 rounded-lg flex items-center gap-2">
                  <span className="text-xl">📱</span>
                  <div>
                    <div className="font-semibold">Download Mobile App</div>
                    <div className="text-sm opacity-80">iOS & Android Available</div>
                  </div>
                </div>
                <div className="bg-white bg-opacity-30 text-[#3A2E25] px-6 py-3 rounded-lg flex items-center gap-2">
                  <span className="text-xl">🚗</span>
                  <div>
                    <div className="font-semibold">Start Driving</div>
                    <div className="text-sm opacity-80">Accept pet transport requests</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Status Card */}
        {driverData.driverStatus === 'pending_approval' ? (
          <div className="bg-[#E4D7C6] border border-[#D5BFAA] text-[#3A2E25] px-6 py-4 rounded-lg mb-6">
            <div className="flex items-center gap-3">
              <div className="text-2xl">⏳</div>
              <div>
                <h3 className="font-semibold">Account Pending Approval</h3>
                <p className="text-sm">Your driver account is currently under admin review. You'll be notified once approved!</p>
              </div>
            </div>
          </div>
        ) : driverData.isApproved ? (
          <div className="bg-[#E4D7C6] border border-[#D5BFAA] text-[#3A2E25] px-6 py-4 rounded-lg mb-6">
            <div className="flex items-center gap-3">
              <div className="text-2xl">✅</div>
              <div>
                <h3 className="font-semibold">Account Approved & Active!</h3>
                <p className="text-sm">You can now accept pet transport requests. Start earning today!</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-red-100 border border-red-400 text-red-800 px-6 py-4 rounded-lg mb-6">
            <div className="flex items-center gap-3">
              <div className="text-2xl">❌</div>
              <div>
                <h3 className="font-semibold">Account Not Approved</h3>
                <p className="text-sm">Your driver application was not approved. Please contact support for more information.</p>
              </div>
            </div>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid md:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="text-2xl mb-2">✅</div>
            <h3 className="text-lg font-semibold text-[#3A2E25]">Account Status</h3>
            <p className="text-xl font-bold text-[#A1887F]">
              {driverData.isApproved ? 'Approved' : 'Pending'}
            </p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="text-2xl mb-2">�</div>
            <h3 className="text-lg font-semibold text-gray-800">App Required</h3>
            <p className="text-xl font-bold text-blue-600">Mobile Only</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="text-2xl mb-2">�</div>
            <h3 className="text-lg font-semibold text-gray-800">Vehicle</h3>
            <p className="text-lg font-bold text-purple-600">{driverData.vehicleType?.toUpperCase()}</p>
          </div>
          <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
            <div className="text-2xl mb-2">📞</div>
            <h3 className="text-lg font-semibold text-gray-800">Support</h3>
            <p className="text-lg font-bold text-orange-600">24/7</p>
          </div>
        </div>

        {/* Trip Requests */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200 mb-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🚗 Trip Management</h2>
          
          {driverData.isApproved ? (
            <div className="text-center py-12">
              <div className="text-8xl mb-6">📱</div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Use Mobile App for Rides</h3>
              <p className="text-lg text-gray-600 mb-6 max-w-2xl mx-auto">
                All ride requests, navigation, and earnings are managed through our mobile application. 
                This web portal is for account verification and profile management only.
              </p>
              
              <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                <div className="bg-blue-50 p-6 rounded-lg">
                  <div className="text-3xl mb-3">🔔</div>
                  <h4 className="text-lg font-semibold text-blue-800 mb-2">Real-time Notifications</h4>
                  <p className="text-sm text-blue-600">Get instant ride requests on your mobile device</p>
                </div>
                
                <div className="bg-green-50 p-6 rounded-lg">
                  <div className="text-3xl mb-3">🗺️</div>
                  <h4 className="text-lg font-semibold text-green-800 mb-2">GPS Navigation</h4>
                  <p className="text-sm text-green-600">Turn-by-turn directions to pickup and drop locations</p>
                </div>
                
                <div className="bg-purple-50 p-6 rounded-lg">
                  <div className="text-3xl mb-3">💰</div>
                  <h4 className="text-lg font-semibold text-purple-800 mb-2">Instant Payments</h4>
                  <p className="text-sm text-purple-600">Track earnings and receive payments directly</p>
                </div>
              </div>
              
              <div className="mt-8 p-6 bg-gray-50 rounded-lg">
                <h4 className="text-lg font-semibold text-gray-800 mb-2">� Need Help Getting Started?</h4>
                <p className="text-gray-600 mb-4">Contact our driver support team for assistance with the mobile app</p>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition">
                  Contact Driver Support
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="text-6xl mb-4">⏳</div>
              <h3 className="text-xl font-semibold text-gray-600 mb-2">Account Pending Approval</h3>
              <p className="text-gray-500">Once approved, you'll be able to use the mobile app to accept rides</p>
            </div>
          )}
        </div>

        {/* Vehicle Information */}
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">🚙 Vehicle Information</h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Vehicle Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Model:</span>
                  <span className="font-medium">{driverData.vehicleModel}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Color:</span>
                  <span className="font-medium">{driverData.vehicleColor}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">License Plate:</span>
                  <span className="font-medium">{driverData.vehicleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Type:</span>
                  <span className="font-medium">
                    {driverData.vehicleType === 'car' ? '🚗 Car' :
                     driverData.vehicleType === 'bike' ? '🏍️ Bike' :
                     driverData.vehicleType === 'tuk' ? '🛺 Tuk Tuk' : driverData.vehicleType}
                  </span>
                </div>
              </div>
            </div>
            
            <div>
              <h3 className="text-lg font-semibold text-gray-700 mb-3">Web Portal Features</h3>
              <div className="space-y-3">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">✅</span>
                    <div>
                      <div className="font-medium text-blue-800">Account Verification</div>
                      <div className="text-sm text-blue-600">Check approval status</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🚗</span>
                    <div>
                      <div className="font-medium text-green-800">Vehicle Management</div>
                      <div className="text-sm text-green-600">Update vehicle information</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-purple-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📊</span>
                    <div>
                      <div className="font-medium text-purple-800">Profile Settings</div>
                      <div className="text-sm text-purple-600">Manage your driver profile</div>
                    </div>
                  </div>
                </div>
                
                <div className="bg-orange-50 p-4 rounded-lg">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📞</span>
                    <div>
                      <div className="font-medium text-orange-800">Support Access</div>
                      <div className="text-sm text-orange-600">Get help when needed</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
