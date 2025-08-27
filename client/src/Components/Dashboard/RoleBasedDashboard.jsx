import React, { useState, useEffect } from 'react';
import { auth, db } from '../../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';

const RoleBasedDashboard = () => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [userStatus, setUserStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await fetchUserRole(currentUser.uid);
      } else {
        setUser(null);
        setUserRole(null);
        setUserStatus(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const fetchUserRole = async (uid) => {
    try {
      const userRef = doc(db, 'users', uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const userData = userSnap.data();
        setUserRole(userData.role || 'customer');
        setUserStatus({
          isApproved: userData.isApproved || false,
          driverStatus: userData.driverStatus || null
        });
      }
    } catch (error) {
      console.error('Error fetching user role:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading dashboard...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-[#3A2E25] mb-4">Please Login</h2>
          <p className="text-gray-600">You need to be logged in to access the dashboard.</p>
        </div>
      </div>
    );
  }

  const CustomerDashboard = () => (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">🐾 Welcome, Pet Owner!</h1>
        <p className="text-lg">Discover amazing pet-friendly places in Sri Lanka</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="text-3xl mb-3">🏨</div>
          <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Pet Hotels</h3>
          <p className="text-gray-600 text-sm mb-4">Find comfortable stays for you and your furry friends</p>
          <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition">
            Explore Hotels
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="text-3xl mb-3">🌳</div>
          <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Parks & Trails</h3>
          <p className="text-gray-600 text-sm mb-4">Discover dog-friendly parks and hiking trails</p>
          <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg transition">
            Find Parks
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="text-3xl mb-3">🚗</div>
          <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Pet Transport</h3>
          <p className="text-gray-600 text-sm mb-4">Book safe rides with your pets</p>
          <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition">
            Book Ride
          </button>
        </div>
      </div>
    </div>
  );

  const DriverDashboard = () => (
    <div className="max-w-4xl mx-auto p-6">
      {userStatus?.driverStatus === 'pending_approval' ? (
        <div className="bg-amber-100 border border-amber-400 text-amber-800 px-6 py-4 rounded-lg mb-6">
          <div className="flex items-center gap-3">
            <div className="text-2xl">⏳</div>
            <div>
              <h3 className="font-semibold">Account Pending Approval</h3>
              <p className="text-sm">Your driver account is currently under review. We'll notify you once approved!</p>
            </div>
          </div>
        </div>
      ) : userStatus?.isApproved ? (
        <div className="bg-green-100 border border-green-400 text-green-800 px-6 py-4 rounded-lg mb-6">
          <div className="flex items-center gap-3">
            <div className="text-2xl">✅</div>
            <div>
              <h3 className="font-semibold">Account Approved!</h3>
              <p className="text-sm">Your driver account is active. Start accepting pet transport requests!</p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="bg-gradient-to-r from-orange-500 to-red-600 text-white rounded-lg p-6 mb-6">
        <h1 className="text-3xl font-bold mb-2">🚗 Driver Dashboard</h1>
        <p className="text-lg">Manage your pet transport services</p>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="text-3xl mb-3">📋</div>
          <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Trip Requests</h3>
          <p className="text-gray-600 text-sm mb-4">View and manage incoming ride requests</p>
          <button 
            className={`w-full py-2 px-4 rounded-lg transition ${
              userStatus?.isApproved 
                ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            disabled={!userStatus?.isApproved}
          >
            {userStatus?.isApproved ? 'View Requests' : 'Account Not Approved'}
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="text-3xl mb-3">💰</div>
          <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Earnings</h3>
          <p className="text-gray-600 text-sm mb-4">Track your earnings and payment history</p>
          <button 
            className={`w-full py-2 px-4 rounded-lg transition ${
              userStatus?.isApproved 
                ? 'bg-green-600 hover:bg-green-700 text-white' 
                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }`}
            disabled={!userStatus?.isApproved}
          >
            {userStatus?.isApproved ? 'View Earnings' : 'Account Not Approved'}
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="text-3xl mb-3">🚗</div>
          <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Vehicle Info</h3>
          <p className="text-gray-600 text-sm mb-4">Update your vehicle details and status</p>
          <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg transition">
            Manage Vehicle
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
          <div className="text-3xl mb-3">⭐</div>
          <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Reviews</h3>
          <p className="text-gray-600 text-sm mb-4">Check customer feedback and ratings</p>
          <button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-lg transition">
            View Reviews
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {userRole === 'driver' ? <DriverDashboard /> : <CustomerDashboard />}
    </div>
  );
};

export default RoleBasedDashboard;
