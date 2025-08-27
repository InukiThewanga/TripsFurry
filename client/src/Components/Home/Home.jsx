import React, { useEffect, useState } from 'react';
import Hero from '../Hero/Hero';
import MapComponent from '../Map Component/MapComponent';
import Services from '../Services/Services';
import ChatbaseChatbot from '../ChatbaseChatbot/ChatbaseChatbot';

function Home({ HandlePopup, userData }) {
  const [userLocation, setUserLocation] = useState({ lat: 6.9271, lng: 79.8612 }); // Default: Colombo

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setUserLocation({ lat: latitude, lng: longitude });
    });
  }, []);

  return (
    <>
      <Hero HandlePopup={HandlePopup} />
      <Services />
      <MapComponent center={userLocation} places={[]} />
      {/* Only show chatbot if user is logged in */}
      {userData && <ChatbaseChatbot />}
    </>
  );
}

export default Home;
