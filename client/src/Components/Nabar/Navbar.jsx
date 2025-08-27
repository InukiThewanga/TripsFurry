import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { FaUser, FaPaw } from "react-icons/fa";
import { auth } from '../../firebase';
import { signOut } from 'firebase/auth';

const NavLinks = [
  { id: 1, name: "Home", link: "/Home", roles: ["customer", "driver", "admin"] },
  { id: 2, name: "Explore", link: "/Explore", roles: ["customer", "driver"] },
  { id: 3, name: "MemoryAlbum", link: "/MemoryAlbum", roles: ["customer"] },
  { id: 4, name: "Bucketlist", link: "/Bucketlist", roles: ["customer"] },
  { id: 6, name: "Driver Portal", link: "/driver-dashboard", roles: ["driver"] },
  { id: 7, name: "Admin Panel", link: "/admin-panel", roles: ["admin"] },
  { id: 8, name: "Journal" }  // No link here — won't show in navbar
];

function Navbar({ HandlePopup, userData }) {
  const navigate = useNavigate();
  
  // Get user role, default to 'customer' if not logged in
  const userRole = userData?.role || 'customer';
  
  // Logout function
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/Home');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };
  
  // Filter navigation links based on user role
  const getFilteredNavLinks = () => {
    return NavLinks.filter(({ link, roles }) => {
      // Only render items with a valid link
      if (!link) return false;
      
      // If no roles specified, show to everyone
      if (!roles) return true;
      
      // Show if user's role is in the allowed roles
      return roles.includes(userRole);
    });
  };

  return (
    <div className='bg-[#7c5e50] shadow-md text-white'>
      <div className="container flex justify-between py-4 sm:py-3">
  <div className='flex items-center gap-2 cursor-pointer hover:scale-105 transition-transform duration-300 ml-8'>
          <FaPaw className='text-[#BF9264] text-2xl animate-bounce' />
          <span className='font-pacifico text-4xl bg-gradient-to-r from-[#BF9264] via-[#D6C4BA] to-[#E8DDD4] bg-clip-text text-transparent font-bold tracking-wide'>
            Furry
          </span>
          <span className='font-pacifico text-3xl text-white font-bold'>
            Trips
          </span>
        </div>
        <div>
          <ul className='flex items-center gap-10'>
            {getFilteredNavLinks().map(({ id, name, link }) => (
              <li key={id}>
                <NavLink
                  to={link}
                  className={({ isActive }) =>
                    `inline-block text-xl font-semibold transition-colors duration-200 ${
                      isActive ? "text-amber-300" : "hover:text-amber-950"
                    }`
                  }
                >
                  {name}
                </NavLink>
              </li>
            ))}
            <li>
              {userData ? (
                <div className='flex items-center gap-3'>
                  {/* Clickable profile picture that navigates to profile */}
                  <NavLink 
                    to="/UserProfile"
                    className='hover:opacity-80 transition-opacity duration-200'
                  >
                    <img
                      src={userData.photoURL}
                      alt='profile'
                      className='w-8 h-8 rounded-full object-cover border border-white cursor-pointer'
                    />
                  </NavLink>
                  {/* Role indicator with better visibility */}
                  <span className='text-xs bg-white text-[#7c5e50] px-2 py-1 rounded-full font-semibold'>
                    {userRole.charAt(0).toUpperCase() + userRole.slice(1)}
                  </span>
                  {/* Logout button */}
                  <button
                    onClick={handleLogout}
                    className='ml-2 text-xs bg-[#A1887F] hover:bg-[#8C6E56] text-white px-3 py-1 rounded-full transition duration-200 font-semibold'
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={HandlePopup}
                  className='flex justify-center items-center gap-2 hover:scale-200 duration-300'
                >
                  <FaUser />
                  Account
                </button>
              )}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Navbar;
