import React, { useState } from 'react';
import { FaGoogle } from 'react-icons/fa';
import { IoCloseOutline } from 'react-icons/io5';
import { auth, db, provider } from '../../firebase';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup
} from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import pics from '../Assests/cutie.png';
import { doc, setDoc, getDoc } from 'firebase/firestore';

const saveUser = async (user, additionalData = {}) => {
  const userRef = doc(db, 'users', user.uid);
  await setDoc(userRef, {
    name: user.displayName || user.name || '',
    email: user.email,
    profilepic: user.photoURL || '',
    role: additionalData.role || 'customer',
    phone: additionalData.phone || '',
    interests: additionalData.interests || [],
    // Driver-specific fields (only saved if role is driver)
    ...(additionalData.role === 'driver' && {
      vehicleModel: additionalData.vehicleModel || '',
      vehicleColor: additionalData.vehicleColor || '',
      vehicleNumber: additionalData.vehicleNumber || '',
      vehicleType: additionalData.vehicleType || '',
      driverStatus: 'pending_approval', // New drivers need approval
      isApproved: false
    }),
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString()
  });
};

const Popup = ({ showPopup, setShowPopup, setUserData }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    interests: [],
    role: 'customer', // Default role
    // Driver-specific fields
    vehicleModel: '',
    vehicleColor: '',
    vehicleNumber: '',
    vehicleType: '',
    // Admin-specific fields
    adminSecretKey: ''
  });
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const firebaseErrorMap = {
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/email-already-in-use': 'Email already in use.',
    'auth/invalid-email': 'Invalid email address.',
    'auth/weak-password': 'Password should be at least 6 characters.',
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleInterestChange = (e) => {
    const { value, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      interests: checked
        ? [...prev.interests, value]
        : prev.interests.filter((item) => item !== value)
    }));
  };

  const handleSubmit = async () => {
    if (!formData.email || !formData.password) {
      setError('Email and password are required');
      return;
    }

    if (!isLogin && formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    // Additional validation for registration
    if (!isLogin) {
      if (!formData.name.trim()) {
        setError('Name is required');
        return;
      }
      
      // Admin-specific validation
      if (formData.role === 'admin') {
        if (formData.adminSecretKey !== 'ADMIN_SECRET_KEY_2024') {
          setError('Invalid admin secret key');
          return;
        }
      }
      
      // Driver-specific validation
      if (formData.role === 'driver') {
        if (!formData.vehicleModel.trim() || !formData.vehicleColor.trim() || 
            !formData.vehicleNumber.trim() || !formData.vehicleType) {
          setError('All vehicle details are required for driver registration');
          return;
        }
      }
    }
    
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        const user = userCredential.user;

        // Check if user is admin first
        const adminRef = doc(db, 'admins', user.uid);
        const adminSnap = await getDoc(adminRef);
        
        if (adminSnap.exists()) {
          // Admin login - redirect to admin panel
          setUserData({
            displayName: user.displayName || formData.name,
            email: user.email,
            photoURL: user.photoURL || pics,
            role: 'admin',
            uid: user.uid
          });
          setShowPopup(false);
          navigate('/admin-panel');
          return;
        }

        // Regular user login
        const userRef = doc(db, 'users', user.uid);
        const userSnap = await getDoc(userRef);
        let userRole = 'customer'; // default
        
        if (userSnap.exists()) {
          userRole = userSnap.data().role || 'customer';
        }

        setUserData({
          displayName: user.displayName || formData.name,
          email: user.email,
          photoURL: user.photoURL || pics,
          role: userRole,
          uid: user.uid
        });

        setShowPopup(false);
        
        // Redirect based on user role
        if (userRole === 'driver') {
          navigate('/driver-dashboard');
        } else {
          navigate('/UserProfile');
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(
          auth,
          formData.email,
          formData.password
        );
        const user = userCredential.user;

        if (formData.role === 'admin') {
          // Admin registration - save to admins collection
          const adminRef = doc(db, 'admins', user.uid);
          await setDoc(adminRef, {
            name: formData.name,
            email: formData.email,
            role: 'admin',
            createdAt: new Date().toISOString()
          });

          setSuccessMessage('Admin registration successful! Please login to access admin panel.');
          setIsLogin(true);
          setShowPopup(false);
          return;
        }

        // Regular user registration (customer/driver)
        const userData = {
          uid: user.uid,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          interests: formData.interests,
          role: formData.role,
          ...(formData.role === 'driver' && {
            vehicleModel: formData.vehicleModel,
            vehicleColor: formData.vehicleColor,
            vehicleNumber: formData.vehicleNumber,
            vehicleType: formData.vehicleType
          })
        };

        await fetch('http://localhost:5175/signup', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(userData)
        });

        await saveUser({
          uid: user.uid,
          name: formData.name,
          email: formData.email,
          photoURL: ''
        }, userData);

        const roleMessage = formData.role === 'driver' 
          ? 'Driver registration successful! Your account is pending approval.' 
          : 'Registration successful. Please login to continue.';
          
        setSuccessMessage(roleMessage);
        setIsLogin(true);
        setShowPopup(false);
      }

      setFormData({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phone: '',
        interests: [],
        role: 'customer',
        vehicleModel: '',
        vehicleColor: '',
        vehicleNumber: '',
        vehicleType: '',
        adminSecretKey: ''
      });

      setError('');
      setTimeout(() => {
        setSuccessMessage('');
      }, 3000);
    } catch (err) {
      const friendlyMessage = firebaseErrorMap[err.code] || err.message;
      setError(friendlyMessage);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      console.log('Starting Google login...');
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      console.log('Google login successful:', user.email);

      // Save user to Firestore with default customer role
      await saveUser(user, { role: 'customer' });
      console.log('User saved to Firestore');

      setUserData({
        displayName: user.displayName,
        email: user.email,
        photoURL: user.photoURL,
        role: 'customer', // Google login defaults to customer
        uid: user.uid
      });

      setShowPopup(false);
      navigate('/UserProfile');
    } catch (error) {
      console.error('Google login failed:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      
      // Provide more user-friendly error messages
      let errorMessage = 'Google login failed. ';
      switch (error.code) {
        case 'auth/popup-closed-by-user':
          errorMessage += 'The login popup was closed before completing the sign-in.';
          break;
        case 'auth/popup-blocked':
          errorMessage += 'The login popup was blocked by the browser. Please allow popups for this site.';
          break;
        case 'auth/cancelled-popup-request':
          errorMessage += 'Another popup is already open. Please close it and try again.';
          break;
        case 'auth/network-request-failed':
          errorMessage += 'Network error. Please check your internet connection.';
          break;
        default:
          errorMessage += error.message;
      }
      setError(errorMessage);
    }
  };

  const handleClose = () => {
    setShowPopup(false);
    setFormData({
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      interests: [],
      role: 'customer',
      vehicleModel: '',
      vehicleColor: '',
      vehicleNumber: '',
      vehicleType: '',
      adminSecretKey: ''
    });
    setError('');
  };

  return (
    <>
      {showPopup && (
        <div className='h-screen w-screen fixed top-0 left-0 bg-black/50 backdrop-blur-sm z-50'>
          <div className='fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 p-6 sm:p-8 bg-white rounded-2xl shadow-xl w-[90%] max-w-[450px] max-h-[90vh] overflow-y-auto border border-[#E4D7C6] animate-fadeIn'>
            <div className='flex items-center justify-between mb-4'>
              <h1 className='text-2xl font-bold text-[#3A2E25]'>
                {isLogin ? 'Login' : 'Sign Up'}
              </h1>
              <IoCloseOutline
                className='text-3xl text-gray-600 cursor-pointer hover:text-red-400'
                onClick={handleClose}
              />
            </div>

            <div className='flex justify-center mb-4'>
              <img
                src={pics}
                alt='User Icon'
                className='h-20 w-20 rounded-full object-cover border-4 border-[#E4D7C6] shadow-md'
              />
            </div>

            <div>
              {!isLogin && (
                <>
                  <input
                    type='text'
                    name='name'
                    placeholder='Enter your name'
                    className='w-full mb-4 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                    value={formData.name}
                    onChange={handleChange}
                  />
                  <input
                    type='tel'
                    name='phone'
                    placeholder='Phone number'
                    className='w-full mb-4 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                    value={formData.phone}
                    onChange={handleChange}
                  />

                  <div className='mb-4'>
                    <label className='block font-medium mb-1 text-[#3A2E25]'>Interests</label>
                    <div className='flex gap-3 flex-wrap'>
                      {['Hotels', 'Parks', 'Cafes'].map((interest) => (
                        <label key={interest} className='flex items-center gap-2'>
                          <input
                            type='checkbox'
                            value={interest}
                            checked={formData.interests.includes(interest)}
                            onChange={handleInterestChange}
                          />
                          {interest}
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Role Selection */}
                  <div className='mb-4'>
                    <label className='block font-medium mb-1 text-[#3A2E25]'>Register as</label>
                    <select
                      name='role'
                      value={formData.role}
                      onChange={handleChange}
                      className='w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                    >
                      <option value='customer'>🐾 Customer (Pet Owner)</option>
                      <option value='driver'>🚗 Driver (Pet Transport Service)</option>
                      <option value='admin'>👨‍💼 Admin (System Administrator)</option>
                    </select>
                  </div>

                  {/* Admin Secret Key */}
                  {formData.role === 'admin' && (
                    <div className='mb-4 p-4 bg-red-50 rounded-lg border border-red-200'>
                      <h4 className='font-medium text-red-800 mb-2'>🔐 Admin Verification</h4>
                      <input
                        type='password'
                        name='adminSecretKey'
                        placeholder='Enter admin secret key'
                        className='w-full px-3 py-2 rounded-md border border-red-300 focus:outline-none focus:ring-2 focus:ring-red-400'
                        value={formData.adminSecretKey}
                        onChange={handleChange}
                      />
                      <p className='text-sm text-red-600 mt-1'>
                        Admin secret key is required for admin registration
                      </p>
                    </div>
                  )}

                  {/* Vehicle Information for Drivers */}
                  {formData.role === 'driver' && (
                    <div className='mb-4 p-4 bg-amber-50 rounded-lg border border-amber-200'>
                      <h3 className='text-lg font-semibold text-[#3A2E25] mb-3 flex items-center gap-2'>
                        🚗 Vehicle Information
                      </h3>
                      
                      <input
                        type='text'
                        name='vehicleModel'
                        placeholder='Vehicle Model (e.g. Toyota Corolla)'
                        className='w-full mb-3 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                        value={formData.vehicleModel}
                        onChange={handleChange}
                      />
                      
                      <input
                        type='text'
                        name='vehicleColor'
                        placeholder='Vehicle Color'
                        className='w-full mb-3 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                        value={formData.vehicleColor}
                        onChange={handleChange}
                      />
                      
                      <input
                        type='text'
                        name='vehicleNumber'
                        placeholder='License Plate Number'
                        className='w-full mb-3 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                        value={formData.vehicleNumber}
                        onChange={handleChange}
                      />
                      
                      <select
                        name='vehicleType'
                        value={formData.vehicleType}
                        onChange={handleChange}
                        className='w-full px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                      >
                        <option value=''>Select Vehicle Type</option>
                        <option value='car'>🚗 Car</option>
                        <option value='bike'>🏍️ Bike</option>
                        <option value='tuk'>🛺 Tuk Tuk</option>
                      </select>
                      
                      <p className='text-sm text-amber-700 mt-2'>
                        * Driver accounts require admin approval before activation
                      </p>
                    </div>
                  )}
                </>
              )}

              <input
                type='email'
                name='email'
                placeholder='Enter your email'
                className='w-full mb-4 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                value={formData.email}
                onChange={handleChange}
              />

              <input
                type='password'
                name='password'
                placeholder='Enter your password'
                className='w-full mb-4 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                value={formData.password}
                onChange={handleChange}
              />

              {!isLogin && (
                <input
                  type='password'
                  name='confirmPassword'
                  placeholder='Confirm your password'
                  className='w-full mb-4 px-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#A1887F]'
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              )}

              {error && <p className='text-red-600 text-sm mb-2'>{error}</p>}

              <button
                className='w-full bg-gradient-to-r from-[#a1887f] to-[#d7ccc8] hover:from-[#8d6e63] hover:to-[#bcaaa4] text-white font-semibold p-2 rounded-lg transition duration-300 ease-in-out'
                onClick={handleSubmit}
              >
                {isLogin ? 'Login' : 'Sign Up'}
              </button>

              <div className='flex justify-center my-4'>
                <button
                  onClick={handleGoogleLogin}
                  className='flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg shadow hover:bg-gray-50 transition'
                >
                  <FaGoogle className='text-red-500' /> Continue with Google
                </button>
              </div>

              <p className='text-center mt-3 text-sm text-gray-600'>
                {isLogin ? "Don't have an account?" : 'Already have an account?'}{' '}
                <span
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                  }}
                  className='text-[#3A2E25] cursor-pointer font-semibold hover:underline'
                >
                  {isLogin ? 'Sign Up' : 'Login'}
                </span>
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Popup;