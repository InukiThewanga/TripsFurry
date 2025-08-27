import React, { useState, useEffect } from 'react';
import { auth, db } from '../../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { onAuthStateChanged } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';

const AdminLogin = () => {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    adminKey: ''
  });
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin secret key (in production, use environment variables)
  const ADMIN_SECRET_KEY = 'FURRY_ADMIN_SECRET_2025';

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        await checkAdminStatus(currentUser.uid);
      } else {
        // User logged out - reset all state
        setUser(null);
        setIsAdmin(false);
        setFormData({
          email: '',
          password: '',
          confirmPassword: '',
          adminKey: ''
        });
        setError('');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const checkAdminStatus = async (uid) => {
    try {
      const userRef = doc(db, 'admins', uid);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        setIsAdmin(true);
        navigate('/admin-panel');
      } else {
        setIsAdmin(false);
      }
    } catch (error) {
      console.error('Error checking admin status:', error);
      setIsAdmin(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!isLogin) {
      // Admin Registration
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return;
      }

      if (formData.adminKey !== ADMIN_SECRET_KEY) {
        setError('Invalid admin secret key');
        return;
      }

      try {
        // Create admin account
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        const user = userCredential.user;

        // Save admin to separate collection
        await setDoc(doc(db, 'admins', user.uid), {
          email: user.email,
          role: 'admin',
          createdAt: new Date().toISOString()
        });

        setIsAdmin(true);
        navigate('/admin-panel');
      } catch (error) {
        setError(error.message);
      }
    } else {
      // Admin Login
      try {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        const user = userCredential.user;

        // Check if user is admin
        const adminRef = doc(db, 'admins', user.uid);
        const adminSnap = await getDoc(adminRef);

        if (adminSnap.exists()) {
          setIsAdmin(true);
          navigate('/admin-panel');
        } else {
          setError('Access denied. Not an admin account.');
          await auth.signOut();
        }
      } catch (error) {
        setError('Invalid email or password');
      }
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (isAdmin) {
    navigate('/admin-panel');
    return null;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-[#3A2E25] mb-2">
            🛡️ Admin {isLogin ? 'Login' : 'Registration'}
          </h1>
          <p className="text-gray-600">
            {isLogin ? 'Access the admin panel' : 'Create admin account'}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="admin@furrytrips.com"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter password"
            />
          </div>

          {!isLogin && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Confirm password"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Admin Secret Key
                </label>
                <input
                  type="password"
                  name="adminKey"
                  value={formData.adminKey}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter admin secret key"
                />
              </div>
            </>
          )}

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-4 rounded-lg transition duration-200"
          >
            {isLogin ? 'Login as Admin' : 'Register Admin'}
          </button>
        </form>

        <div className="text-center mt-6">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-blue-600 hover:text-blue-800 text-sm transition"
          >
            {isLogin ? 'Need to create admin account?' : 'Already have admin account?'}
          </button>
        </div>

        <div className="text-center mt-4">
          <button 
            onClick={() => navigate('/Home')}
            className="text-gray-600 hover:text-gray-800 text-sm transition"
          >
            Back to Home
          </button>
        </div>

        {/* Development Info */}
        <div className="mt-8 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <h3 className="text-sm font-semibold text-yellow-800 mb-2">For Testing:</h3>
          <p className="text-xs text-yellow-700">
            Admin Secret Key: <code className="bg-yellow-200 px-1 rounded">FURRY_ADMIN_SECRET_2025</code>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminLogin;
