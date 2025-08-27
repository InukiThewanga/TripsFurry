import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { db, auth } from '../../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import CreateAlbum from '../CreateAlbum/CreateAlbum';
import UploadMedia from '../UploadMedia/UploadMedia';
import Gallery from '../Gallery/Gallery';
import AlbumList from '../AlbumList/AlbumList';
import Slideshow from '../slideshow/slideshow';
import { PawPrint, BookText, Feather, Flower2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const MemoryAlbum = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { albumId } = location.state || {};
  const [selectedAlbumId, setSelectedAlbumId] = useState(albumId || null);
  const [showGallery, setShowGallery] = useState(false);
  const [journalEntries, setJournalEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const effectiveAlbumId = selectedAlbumId || albumId;
    if (!effectiveAlbumId) {
      setIsLoading(false);
      return;
    }

    const user = auth.currentUser;
    if (!user) {
      toast.error('Please log in to view your album.');
      navigate('/login');
      return;
    }

    const entriesQuery = query(
      collection(db, 'users', user.uid, 'journals'),
      where('albumId', '==', effectiveAlbumId)
    );
    const unsubscribeEntries = onSnapshot(entriesQuery, (snapshot) => {
      const entriesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        date: doc.data().date || new Date().toISOString().split('T')[0]
      }));
      setJournalEntries(entriesData.sort((a, b) => new Date(a.date) - new Date(b.date)));
      setIsLoading(false);
    }, (error) => {
      console.error('Error fetching journal entries:', error);
      toast.error('Failed to load journal entries.');
      setIsLoading(false);
    });

    return () => unsubscribeEntries();
  }, [selectedAlbumId, albumId, navigate]);

  const handleSelectAlbum = (id) => {
    setSelectedAlbumId(id);
    setShowGallery(false);
  };

  const handleOpenJournal = () => {
    if (selectedAlbumId) {
      navigate('/journal', { state: { albumId: selectedAlbumId } });
    } else {
      toast.error('Please select an album first.');
    }
  };

  if (isLoading) {
    return (
      <div className="text-center mt-10 text-[#8B5A2B] font-bohemian text-2xl animate-pulse">
        Loading your album... 🌿✨
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#C9B194] py-16 bg-texture-parchment">
      <Feather className="absolute top-8 left-12 text-[#A68A64] opacity-30 transform rotate-12 animate-sway" size={60} />
      <Flower2 className="absolute bottom-16 right-16 text-[#D4A373] opacity-30 transform -rotate-6 animate-pulse-slow" size={50} />

      <div className="max-w-4xl mx-auto bg-[#FFF8E8] p-10 rounded-[2rem] shadow-xl border border-[#D4A373] bg-texture-kraft">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <PawPrint className="text-[#D4A373] animate-bounce-slow" size={40} />
            <h1 className="text-4xl font-extrabold tracking-wide text-[#8B5A2B] select-none drop-shadow">
              Boho Pet Memories
            </h1>
          </div>
          {selectedAlbumId && (
            <button
              onClick={handleOpenJournal}
              className="flex items-center gap-2 px-5 py-2 bg-[#D4A373] text-white rounded-full font-semibold hover:bg-[#C68E55] transition-all duration-300 shadow-md bg-texture-woven"
              aria-label="Open journal"
            >
              <BookText size={20} />
              Open Journal
            </button>
          )}
        </div>

        <CreateAlbum onAlbumCreated={handleSelectAlbum} />

        <hr className="my-6 border-[#D4A373]" />

        <AlbumList onSelectAlbum={handleSelectAlbum} />

        {selectedAlbumId && (
          <div className="mt-8 space-y-6">
            <UploadMedia albumId={selectedAlbumId} journalEntries={journalEntries} />

            <button
              onClick={() => setShowGallery((prev) => !prev)}
              className="px-6 py-3 rounded-full bg-[#D4A373] text-white font-semibold shadow-md transition-all duration-300 hover:bg-[#C68E55] hover:scale-105 focus:outline-none focus:ring-4 focus:ring-[#F4E8D1] select-none bg-texture-woven"
              aria-label={showGallery ? 'Hide gallery' : 'Show gallery'}
            >
              {showGallery ? '✨ Hide Gallery' : '🌿 Show Gallery'}
            </button>

            {/* Slideshow component */}
            <div className="mt-8">
              <Slideshow albumId={selectedAlbumId} />
            </div>

            {showGallery && (
              <div className="animate-pulse-slow mt-6 rounded-2xl border border-[#D4A373] shadow-md p-6 bg-[#FFF8E8] bg-texture-kraft">
                <Gallery albumId={selectedAlbumId} journalEntries={journalEntries} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MemoryAlbum;
