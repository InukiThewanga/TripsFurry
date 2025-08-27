import React, { useState, useEffect } from 'react'
import Navbar from './Components/Nabar/Navbar'
import Hero from './Components/Hero/Hero'
import Services from './Components/Services/Services'
import MapComponent from './Components/Map Component/MapComponent'
import Footer from './Components/Footer/Footer'
import Popup from './Components/Popup/Popup'
import Explore from './Components/ExplorePage/Explore'
import home from './Components/Home/Home'
import { Route, Routes, Navigate } from 'react-router-dom'
import Home from './Components/Home/Home'
import UserProfile from './Components/UserProfile/UserProfile'
import Bucketlist from './Components/Bucket-list/Bucketlist'
import MemoryAlbum from './Components/MemoryAlbum/MemoryAlbum'
import FancyJournal from './Components/JornalView/JornalView'
import JournalPage from './Components/JournalPage/JournalPage'
import AdminPanel from './Components/Admin/AdminPanel'
import AdminLogin from './Components/Admin/AdminLogin'
import DriverDashboard from './Components/Driver/DriverDashboard'
import { Toaster } from 'react-hot-toast';
import { auth } from './firebase'
import { onAuthStateChanged } from 'firebase/auth'

function App() {
  const [showpopup, setShowPopup] = React.useState(false);
  const [userdata, setUserData] = useState(null);
  
  // Listen to auth state changes
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user) {
        // User is signed in, keep existing userdata if it exists
        // This prevents clearing userdata when it's already set via Popup component
        if (!userdata) {
          setUserData({
            displayName: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            uid: user.uid
          });
        }
      } else {
        // User is signed out, clear userdata
        setUserData(null);
      }
    });

    return () => unsubscribe();
  }, [userdata]);

  // Debug: Track popup state changes
  useEffect(() => {
    console.log('Popup state changed to:', showpopup);
  }, [showpopup]);
  
  const HandlePopup = () => {
    console.log('HandlePopup called in App.jsx');
    console.log('Current showpopup state:', showpopup);
    setShowPopup(true);
    console.log('Setting showpopup to true');
  }
  return (
    <div className='overflow-x-hidden'>
      <Navbar HandlePopup = {HandlePopup} userData={userdata}/>
      <Routes>
        <Route path='/' element={<Navigate to="/Home" replace />} />
        <Route path='/Home' element = {<Home HandlePopup={HandlePopup} userData={userdata}/>}/>
        <Route path='/Explore' element = {<Explore/>} />
        <Route path='/UserProfile' element={<UserProfile userData={userdata}/>}/>
        <Route path='/Bucketlist' element={<Bucketlist/>}/>
        <Route path='/MemoryAlbum' element={<MemoryAlbum/>}/>
        <Route path='/Journal' element={<JournalPage/>}/>
        <Route path='/admin' element={<AdminLogin/>}/>
        <Route path='/admin-panel' element={<AdminPanel/>}/>
        <Route path='/driver-dashboard' element={<DriverDashboard/>}/>
      </Routes>
      

      <Footer/>
      
      <Popup showPopup={showpopup} 
      setShowPopup={setShowPopup}
     setUserData={setUserData}
      />
      

      
    </div>
  )
}

export default App
