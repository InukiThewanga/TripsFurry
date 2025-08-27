import React from 'react';
import { FaPaw, FaMapMarkerAlt, FaHeart, FaPhone, FaEnvelope } from 'react-icons/fa';

const Footer = () => {
  return (
    <footer className="bg-gradient-to-b from-[#7c5e50] to-[#6B4C3A] text-white mt-10 relative overflow-hidden">
      {/* Decorative top border */}
      <div className="h-1 bg-gradient-to-r from-[#BF9264] via-[#D6C4BA] to-[#BF9264]"></div>
      
      {/* Floating paw prints background */}
      <div className="absolute inset-0 opacity-10 pointer-events-none">
        <FaPaw className="absolute top-10 left-10 text-4xl animate-pulse" />
        <FaPaw className="absolute top-20 right-20 text-3xl animate-pulse delay-300" />
        <FaPaw className="absolute bottom-20 left-1/4 text-2xl animate-pulse delay-700" />
        <FaPaw className="absolute bottom-10 right-1/3 text-3xl animate-pulse delay-500" />
      </div>

      <div className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        {/* Main content grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          
          {/* Brand section */}
          <div className="text-center md:text-left space-y-4">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <FaPaw className="text-[#BF9264] text-2xl" />
              <h3 className="text-2xl font-bold bg-gradient-to-r from-[#BF9264] to-[#D6C4BA] bg-clip-text text-transparent">
                Furry Trips
              </h3>
            </div>
            <p className="text-[#D6C4BA] leading-relaxed">
              Your trusted companion for discovering pet-friendly adventures across beautiful Sri Lanka. 
              Creating memories with your furry friends since 2025.
            </p>
            <div className="flex justify-center md:justify-start items-center gap-2 text-[#BF9264]">
              <FaHeart className="animate-pulse" />
              <span className="text-sm font-medium">Safe travels for you & your pets</span>
            </div>
          </div>

          {/* Quick links */}
          <div className="text-center space-y-4">
            <h4 className="text-xl font-semibold text-[#BF9264] mb-4">Quick Links</h4>
            <div className="space-y-3">
              <a href="/Home" className="block hover:text-[#BF9264] transition-colors duration-200 font-medium">
                🏠 Home
              </a>
              <a href="/Explore" className="block hover:text-[#BF9264] transition-colors duration-200 font-medium">
                🗺️ Explore Places
              </a>
              <a href="/MemoryAlbum" className="block hover:text-[#BF9264] transition-colors duration-200 font-medium">
                📸 Memory Albums
              </a>
              <a href="/Bucketlist" className="block hover:text-[#BF9264] transition-colors duration-200 font-medium">
                📋 Bucket List
              </a>
            </div>
          </div>

          {/* Contact info */}
          <div className="text-center md:text-right space-y-4">
            <h4 className="text-xl font-semibold text-[#BF9264] mb-4">Get In Touch</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-center md:justify-end gap-2">
                <FaMapMarkerAlt className="text-[#BF9264]" />
                <span className="text-sm">Sri Lanka</span>
              </div>
              <div className="flex items-center justify-center md:justify-end gap-2">
                <FaEnvelope className="text-[#BF9264]" />
                <span className="text-sm">inukithewanga53@gmail.com</span>
              </div>
              <div className="flex items-center justify-center md:justify-end gap-2">
                <FaPhone className="text-[#BF9264]" />
                <span className="text-sm">+94 11 234 5678</span>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="h-px bg-gradient-to-r from-transparent via-[#BF9264] to-transparent my-8"></div>

        {/* Social media and copyright */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-4">
            <span className="text-[#D6C4BA] text-sm">Contact us: inukithewanga53@gmail.com</span>
          </div>

          <div className="text-center">
            <p className="text-sm text-[#D6C4BA] italic mb-2">
              "Creating pawsome memories, one adventure at a time!" �
            </p>
            <p className="text-xs text-[#BF9264]">
              © 2025 Furry Trips. All rights reserved. Made with ❤️ for pet lovers.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom accent */}
      <div className="h-2 bg-gradient-to-r from-[#BF9264] via-[#3A2E25] to-[#BF9264]"></div>
    </footer>
  );
};

export default Footer;
