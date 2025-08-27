import React from "react";
import { GoogleMap, Marker, useLoadScript } from "@react-google-maps/api";
import { motion } from "framer-motion";
import { FaPaw, FaMapMarkerAlt, FaSpinner } from "react-icons/fa";

const containerStyle = {
  width: "100%",
  height: "600px",
  borderRadius: "20px",
  overflow: "hidden",
};

const MapComponent = ({ center, places }) => {
  const { isLoaded, loadError } = useLoadScript({
    googleMapsApiKey: "AIzaSyDEYvd3hABmVTa6wUY-oL3S9t2C2Hu35lE", 
  });

  if (loadError) return (
    <div className="flex items-center justify-center h-96 bg-gradient-to-br from-[#F2E9E1] to-[#D6C4BA] rounded-2xl border border-[#BF9264] border-opacity-20">
      <div className="text-center">
        <FaMapMarkerAlt className="text-[#BF9264] text-4xl mb-4 mx-auto" />
        <p className="text-[#3A2E25] text-lg font-semibold">Error loading map</p>
        <p className="text-[#5A4A3D] text-sm">Please check your internet connection</p>
      </div>
    </div>
  );
  
  if (!isLoaded) return (
    <div className="flex items-center justify-center h-96 bg-gradient-to-br from-[#F2E9E1] to-[#D6C4BA] rounded-2xl border border-[#BF9264] border-opacity-20">
      <div className="text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="mb-4"
        >
          <FaSpinner className="text-[#BF9264] text-4xl mx-auto" />
        </motion.div>
        <p className="text-[#3A2E25] text-lg font-semibold">Loading Map...</p>
        <p className="text-[#5A4A3D] text-sm">Discovering pet-friendly places</p>
      </div>
    </div>
  );

  const markerIcon = {
    url: "https://cdn-icons-png.flaticon.com/512/616/616408.png", 
    scaledSize: new window.google.maps.Size(40, 40),
  };

  return (
    <section className="relative bg-gradient-to-b from-[#D6C4BA] to-[#BF9264] py-16">
      {/* Floating background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          animate={{ 
            y: [-10, 10, -10],
            rotate: [0, 5, 0]
          }}
          transition={{ 
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
          className="absolute top-10 left-10 text-[#3A2E25] opacity-20"
        >
          <FaPaw size={40} />
        </motion.div>
        
        <motion.div 
          animate={{ 
            y: [10, -10, 10],
            rotate: [0, -5, 0]
          }}
          transition={{ 
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
            delay: 1
          }}
          className="absolute bottom-10 right-10 text-[#3A2E25] opacity-15"
        >
          <FaMapMarkerAlt size={35} />
        </motion.div>
      </div>

      <div className="container relative z-10">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-3 mb-4">
            <FaMapMarkerAlt className="text-[#3A2E25] text-3xl" />
            <h2 className='text-4xl lg:text-5xl font-bold text-[#3A2E25]'>
              Explore Pet-Friendly Places
            </h2>
            <FaPaw className="text-[#3A2E25] text-3xl" />
          </div>
          <p className="text-xl text-[#5A4A3D] font-medium">Discover amazing destinations across Sri Lanka</p>
          
          {/* Decorative line */}
          <motion.div 
            initial={{ width: 0 }}
            whileInView={{ width: "120px" }}
            transition={{ delay: 0.5, duration: 1 }}
            viewport={{ once: true }}
            className="h-1 bg-[#3A2E25] rounded-full mx-auto mt-4"
          />
        </motion.div>

        {/* Map Container with Enhanced Styling */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          viewport={{ once: true }}
          className="relative max-w-5xl mx-auto px-4"
        >
          {/* Map wrapper with shadow and border */}
          <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white/30 backdrop-blur-sm mx-auto">
            {/* Gradient overlay for better integration */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#3A2E25]/10 to-transparent pointer-events-none z-10 rounded-2xl"></div>
            
            <GoogleMap
              mapContainerStyle={containerStyle}
              center={center}
              zoom={12}
              options={{
                zoomControl: true,
                streetViewControl: false,
                mapTypeControl: false,
                fullscreenControl: false,
                draggable: true,
                gestureHandling: "auto",
                styles: [
                  {
                    featureType: "all",
                    elementType: "geometry.fill",
                    stylers: [{ saturation: -20 }]
                  },
                  {
                    featureType: "water",
                    elementType: "geometry.fill",
                    stylers: [{ color: "#BF9264" }, { saturation: -10 }]
                  },
                  {
                    featureType: "landscape",
                    elementType: "geometry.fill",
                    stylers: [{ color: "#F2E9E1" }]
                  }
                ]
              }}
            >
              {places.map((place, index) => (
                <Marker
                  key={index}
                  position={{
                    lat: parseFloat(place.Latitude),
                    lng: parseFloat(place.Longitude),
                  }}
                  icon={markerIcon}
                />
              ))}
            </GoogleMap>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default MapComponent;
