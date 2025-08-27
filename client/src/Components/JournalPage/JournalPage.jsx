import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { db } from '../../firebase';
import { collection, query, where, onSnapshot, addDoc, doc, deleteDoc, updateDoc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { Flower2, Feather, Sun, Heart } from 'lucide-react';
import FancyJournal from '../JornalView/JornalView';
import HTMLFlipBook from 'react-pageflip';
import { toast } from 'react-hot-toast';
import { debounce, throttle } from 'lodash';

class FlipBookErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('FlipBookErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="text-center text-[#8B5A2B] font-bohemian text-2xl">
          Error loading journal. Please refresh or try again later.
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 bg-[#D4A373] text-white rounded-full"
          >
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

const JournalPage = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { albumId } = location.state || {};
  const [journalEntries, setJournalEntries] = useState([]);
  const [media, setMedia] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newDescription, setNewDescription] = useState('');
  const [editModal, setEditModal] = useState(false);
  const [editingEntryId, setEditingEntryId] = useState(null);
  const [editDescription, setEditDescription] = useState('');
  const [showDesignModal, setShowDesignModal] = useState(false);
  const [albumDesign, setAlbumDesign] = useState('bohemian');
  const bookRef = useRef(null);

  const designOptions = [
    { value: 'bohemian', label: 'Bohemian', description: 'Warm earthy tones with woven texture and floral-decorated frames' },
    { value: 'minimalist', label: 'Minimalist', description: 'Clean white design with sleek, simple frames' },
    { value: 'modern', label: 'Modern', description: 'Sleek dark gradient with glowing, futuristic frames' },
    { value: 'whimsical', label: 'Whimsical', description: 'Playful pastels with heart-adorned, scalloped frames' },
  ];

  useEffect(() => {
    if (!albumId) {
      toast.error('No album selected.');
      navigate('/');
      return;
    }

    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      toast.error('Please log in to view your journal.');
      navigate('/login');
      return;
    }

    const debouncedSetEntries = debounce((entriesData) => {
      console.log('Updating journal entries:', entriesData);
      setJournalEntries(entriesData.sort((a, b) => new Date(a.date) - new Date(b.date)));
      setIsLoading(false);
      setIsUpdating(false);
    }, 600);

    const entriesQuery = query(
      collection(db, 'users', user.uid, 'journals'),
      where('albumId', '==', albumId)
    );
    const unsubscribeEntries = onSnapshot(entriesQuery, (snapshot) => {
      setIsUpdating(true);
      const entriesData = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          date: data.date || new Date().toISOString().split('T')[0]
        };
      });
      console.log('Fetched journal entries:', entriesData);
      debouncedSetEntries(entriesData);
    }, (error) => {
      console.error('Error fetching journal entries:', error);
      toast.error('Failed to load journal entries.');
      setIsLoading(false);
      setIsUpdating(false);
    });

    const debouncedSetMedia = debounce((mediaData, design) => {
      console.log('Updating media:', mediaData, 'Design:', design);
      setMedia(mediaData);
      setAlbumDesign(design || 'bohemian');
      setIsUpdating(false);
    }, 600);

    const albumRef = doc(db, 'users', user.uid, 'albums', albumId);
    const unsubscribeMedia = onSnapshot(albumRef, (docSnap) => {
      setIsUpdating(true);
      if (docSnap.exists()) {
        const data = docSnap.data();
        const mediaData = data.media || [];
        const design = data.design || 'bohemian';
        debouncedSetMedia(mediaData, design);
      } else {
        console.error('Album not found');
        toast.error('Album not found.');
        navigate('/');
      }
    }, (error) => {
      console.error('Error fetching album data:', error);
      toast.error('Failed to load album data.');
      setIsLoading(false);
      setIsUpdating(false);
    });

    return () => {
      unsubscribeEntries();
      unsubscribeMedia();
      debouncedSetEntries.cancel();
      debouncedSetMedia.cancel();
      console.log('Cleaning up useEffect');
    };
  }, [albumId, navigate]);

  const handleAddPage = () => {
    setShowAddModal(true);
  };

  const handleSubmitDescription = async () => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      toast.error('Please log in to add a page.');
      setShowAddModal(false);
      return;
    }

    if (!newDescription.trim()) {
      toast.error('Please provide a description.');
      return;
    }

    const newPage = {
      content: newDescription,
      albumId: albumId,
      date: new Date().toISOString().split('T')[0],
      createdAt: new Date()
    };

    try {
      setIsUpdating(true);
      const docRef = await addDoc(collection(db, 'users', user.uid, 'journals'), newPage);
      console.log('New page added with ID:', docRef.id);
      toast.success('New page added!');
      setShowAddModal(false);
      setNewDescription('');
      setTimeout(() => setIsUpdating(false), 600);
    } catch (error) {
      console.error('Error adding new page:', error);
      toast.error('Failed to add page.');
      setIsUpdating(false);
    }
  };

  const handleEditPage = (entryId, currentContent) => {
    setEditingEntryId(entryId);
    setEditDescription(currentContent);
    setEditModal(true);
  };

  const handleSubmitEdit = async () => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      toast.error('Please log in to edit a page.');
      setEditModal(false);
      return;
    }

    if (!editDescription.trim()) {
      toast.error('Please provide a description.');
      return;
    }

    if (!editingEntryId) {
      toast.error('Invalid entry ID.');
      setEditModal(false);
      return;
    }

    try {
      setIsUpdating(true);
      const docRef = doc(db, 'users', user.uid, 'journals', editingEntryId);
      await updateDoc(docRef, { content: editDescription });
      console.log('Page updated with ID:', editingEntryId);
      toast.success('Page updated successfully!');
      setEditModal(false);
      setEditDescription('');
      setEditingEntryId(null);
      setTimeout(() => setIsUpdating(false), 600);
    } catch (error) {
      console.error('Error updating page:', editingEntryId, error);
      toast.error('Failed to update page.');
      setIsUpdating(false);
    }
  };

  const handleDeletePage = async (pageId) => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      toast.error('Please log in to delete a page.');
      return;
    }

    const pageIdString = String(pageId);
    if (!pageIdString.trim()) {
      console.error('Invalid page ID:', pageIdString);
      toast.error('Invalid page ID.');
      return;
    }

    try {
      setIsUpdating(true);
      const docRef = doc(db, 'users', user.uid, 'journals', pageIdString);
      await deleteDoc(docRef);
      console.log('Page deleted with ID:', pageIdString);
      toast.success('Page deleted successfully!');
      setTimeout(() => setIsUpdating(false), 600);
    } catch (error) {
      console.error('Error deleting page:', pageIdString, error);
      toast.error('Failed to delete page.');
      setIsUpdating(false);
    }
  };

  const handleChangeDesign = async (design) => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (!user) {
      toast.error('Please log in to change the design.');
      return;
    }

    try {
      setIsUpdating(true);
      const albumRef = doc(db, 'users', user.uid, 'albums', albumId);
      await updateDoc(albumRef, { design });
      console.log('Album design updated to:', design);
      toast.success('Journal design updated!');
      setShowDesignModal(false);
      setTimeout(() => setIsUpdating(false), 600);
    } catch (error) {
      console.error('Error updating album design:', error);
      toast.error('Failed to update journal design.');
      setIsUpdating(false);
    }
  };

  const handleFlipNext = throttle(() => {
    if (bookRef.current && bookRef.current.pageFlip && !isUpdating) {
      console.log('Flipping to next page');
      bookRef.current.pageFlip().flipNext();
    } else {
      console.log('Flip next skipped: bookRef or updating', { bookRef: !!bookRef.current, isUpdating });
    }
  }, 600);

  const handleFlipPrev = throttle(() => {
    if (bookRef.current && bookRef.current.pageFlip && !isUpdating) {
      console.log('Flipping to previous page');
      bookRef.current.pageFlip().flipPrev();
    } else {
      console.log('Flip prev skipped: bookRef or updating', { bookRef: !!bookRef.current, isUpdating });
    }
  }, 600);

  if (isLoading) {
    return (
      <div className="text-center mt-10 text-[#8B5A2B] font-bohemian text-2xl animate-pulse">
        Loading your journal... 🌿✨
      </div>
    );
  }

  const designStyles = {
    bohemian: {
      backgroundColor: '#FAE3C6',
      backgroundImage: 'linear-gradient(#F5EFE6, #EBD9B4, #B99470)',
      backgroundRepeat: 'repeat',
      backgroundSize: '20px',
      border: '4px solid #A68A64',
      textColor: '#8B5A2B',
      fontFamily: '"Dancing Script", cursive',
      boxShadow: '0 10px 25px rgba(139, 90, 43, 0.2)',
      mediaFrame: {
        border: '5px solid #D4A373',
        padding: '10px',
        boxShadow: '0 6px 12px rgba(139, 90, 43, 0.3), inset 0 0 10px rgba(212, 163, 115, 0.2)',
        backgroundColor: '#FFF8E8',
        borderRadius: '10px',
        extra: 'position: relative; overflow: hidden; background-image: url("data:image/svg+xml,%3Csvg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M10 15c-2.5 0-4.5-2-4.5-4.5S7.5 6 10 6s4.5 2 4.5 4.5S12.5 15 10 15z\" fill=\"%23A68A64\" fill-opacity=\"0.1\"/%3E%3C/svg%3E"); background-repeat: repeat; background-size: 20px;',
        pseudoElement: {
          content: '"🌸"',
          position: 'absolute',
          top: '5px',
          right: '5px',
          fontSize: '28px',
          color: '#A68A64',
          opacity: '0.7',
          transform: 'rotate(15deg)',
        },
      },
    },
    minimalist: {
      backgroundColor: '#E8F9FF',
      backgroundImage: 'linear-gradient(#155E95, #98D8EF, #BDDDE4)',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'auto',
      border: '2px solid #333333',
      textColor: '#333333',
      fontFamily: '"Helvetica", sans-serif',
      boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
      mediaFrame: {
        border: '2px solid #333333',
        padding: '6px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        backgroundColor: '#FFFFFF',
        borderRadius: '6px',
        extra: 'position: relative; background: linear-gradient(to bottom right, #FFFFFF, #E8F9FF);',
        pseudoElement: {
          content: '"✒️"',
          position: 'absolute',
          bottom: '5px',
          right: '5px',
          fontSize: '18px',
          color: '#333333',
          opacity: '0.5',
        },
      },
    },
    modern: {
      backgroundColor: '#9EBC8A',
      backgroundImage: 'linear-gradient(135deg, #1C2526, #B0DB9C)',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'cover',
      border: '2px solid #00FFFF',
      textColor: '#FFFDF6',
      fontFamily: '"Roboto", sans-serif',
      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
      mediaFrame: {
        border: '3px solid #00FFFF',
        padding: '8px',
        boxShadow: '0 0 12px rgba(0, 255, 255, 0.6), inset 0 0 8px rgba(0, 255, 255, 0.3)',
        backgroundColor: 'rgba(28, 37, 38, 0.8)',
        borderRadius: '12px',
        extra: 'position: relative; border-image: linear-gradient(45deg, #00FFFF, #00CED1) 1; animation: glow 2s ease-in-out infinite alternate;',
        pseudoElement: {
          content: '"⚡️"',
          position: 'absolute',
          top: '5px',
          left: '5px',
          fontSize: '24px',
          color: '#00CED1',
          opacity: '0.8',
        },
      },
    },
    whimsical: {
      backgroundColor: '#FFDCDC',
      backgroundImage: 'linear-gradient(#FF9898, #FFDBDB, #E69DB8)',
      backgroundRepeat: 'repeat',
      backgroundSize: '30px',
      border: '3px dotted #FFB6C1',
      textColor: '#7A4B3A',
      fontFamily: '"Indie Flower", cursive',
      boxShadow: '0 12px 30px rgba(255, 182, 193, 0.2)',
      mediaFrame: {
        border: '4px dotted #FFB6C1',
        padding: '12px',
        boxShadow: '0 8px 16px rgba(255, 182, 193, 0.4)',
        backgroundColor: '#F9F1F0',
        borderRadius: '20px',
        extra: 'position: relative; clip-path: polygon(0% 0%, 95% 0%, 100% 5%, 100% 95%, 95% 100%, 0% 100%); background-image: url("data:image/svg+xml,%3Csvg width=\"30\" height=\"30\" viewBox=\"0 0 30 30\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Ccircle cx=\"15\" cy=\"15\" r=\"2\" fill=\"%23FFB6C1\" fill-opacity=\"0.2\"/%3E%3C/svg%3E"); background-repeat: repeat; background-size: 30px;',
        pseudoElement: {
          content: '"💖"',
          position: 'absolute',
          bottom: '5px',
          left: '5px',
          fontSize: '26px',
          color: '#FFB6C1',
          opacity: '0.7',
          transform: 'rotate(-10deg)',
        },
      },
    },
  };

  const selectedDesign = designStyles[albumDesign] || designStyles.bohemian;

  return (
    <div
      className="relative flex flex-col items-center bg-gradient-to-br from-[#F5EFE6] via-[#EBD9B4] to-[#B99470] py-16 min-h-screen font-bohemian select-none px-4 overflow-hidden bg-texture-parchment"
      style={{ background: selectedDesign.backgroundImage || 'none', backgroundColor: selectedDesign.backgroundColor }}
    >
      <Feather className="absolute top-8 left-12 text-[#A68A64] opacity-30 transform rotate-12 animate-sway" size={60} />
      <Flower2 className="absolute bottom-16 right-16 text-[#D4A373] opacity-30 transform -rotate-6 animate-pulse-slow" size={50} />
      <Sun className="absolute top-32 right-12 text-[#E8B923] opacity-20 animate-spin-slow" size={40} />

      <div className="flex gap-4 mb-4 py-6 flex-wrap justify-center">
        <button
          onClick={handleAddPage}
          className="flex items-center gap-2 px-6 py-3 bg-[#D4A373] text-white rounded-full font-semibold hover:bg-[#C68E55] transition transform hover:scale-105 hover:shadow-lg bg-texture-woven animate-pulse-slow"
          aria-label="Add new journal page"
          disabled={isUpdating}
        >
          <span className="text-2xl">📜</span> Add New Page
        </button>
        <button
          onClick={() => setShowDesignModal(true)}
          className="flex items-center gap-2 px-6 py-3 bg-[#A68A64] text-white rounded-full font-semibold hover:bg-[#8B6F47] transition transform hover:scale-105 hover:shadow-lg bg-texture-woven"
          aria-label="Change journal design"
          disabled={isUpdating}
        >
          <span className="text-2xl">🎨</span> Change Design
        </button>
        <button
          onClick={handleFlipPrev}
          className="flex items-center gap-2 px-6 py-3 bg-[#A68A64] text-white rounded-full font-semibold hover:bg-[#8B6F47] transition transform hover:scale-105 hover:shadow-lg bg-texture-woven"
          aria-label="Go to previous page"
          disabled={isUpdating}
        >
          <span className="text-2xl">←</span> Previous
        </button>
        <button
          onClick={handleFlipNext}
          className="flex items-center gap-2 px-6 py-3 bg-[#A68A64] text-white rounded-full font-semibold hover:bg-[#8B6F47] transition transform hover:scale-105 hover:shadow-lg bg-texture-woven"
          aria-label="Go to next page"
          disabled={isUpdating}
        >
          Next <span className="text-2xl">→</span>
        </button>
      </div>

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#FFF8E8] p-8 rounded-2xl border-4 border-[#D4A373] shadow-lg max-w-md w-full">
            <h2 className="text-2xl text-[#8B5A2B] font-bohemian mb-4">Add a New Journal Entry</h2>
            <textarea
              value={newDescription}
              onChange={(e) => setNewDescription(e.target.value)}
              placeholder="Enter your journal description..."
              className="w-full p-4 border-2 border-[#A68A64] rounded-lg bg-[#F4E8D1] text-[#8B5A2B] font-bohemian focus:outline-none focus:border-[#D4A373]"
              rows={4}
            />
            <div className="flex gap-4 mt-6 justify-end">
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setNewDescription('');
                }}
                className="px-4 py-2 bg-[#A68A64] text-white rounded-full font-bohemian hover:bg-[#8B6F47]"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitDescription}
                className="px-4 py-2 bg-[#D4A373] text-white rounded-full font-bohemian hover:bg-[#C68E55]"
                disabled={!newDescription.trim() || isUpdating}
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {editModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#FFF8E8] p-8 rounded-2xl border-4 border-[#D4A373] shadow-lg max-w-md w-full">
            <h2 className="text-2xl text-[#8B5A2B] font-bohemian mb-4">Edit Journal Entry</h2>
            <textarea
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Edit your journal description..."
              className="w-full p-4 border-2 border-[#A68A64] rounded-lg bg-[#F4E8D1] text-[#8B5A2B] font-bohemian focus:outline-none focus:border-[#D4A373]"
              rows={4}
            />
            <div className="flex gap-4 mt-6 justify-end">
              <button
                onClick={() => {
                  setEditModal(false);
                  setEditDescription('');
                  setEditingEntryId(null);
                }}
                className="px-4 py-2 bg-[#A68A64] text-white rounded-full font-bohemian hover:bg-[#8B6F47]"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitEdit}
                className="px-4 py-2 bg-[#D4A373] text-white rounded-full font-bohemian hover:bg-[#C68E55]"
                disabled={!editDescription.trim() || isUpdating}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}

      {showDesignModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-[#FFF8E8] p-8 rounded-2xl border-4 border-[#D4A373] shadow-lg max-w-md w-full">
            <h2 className="text-2xl text-[#8B5A2B] font-bohemian mb-4">Change Journal Design</h2>
            <div className="grid gap-4">
              {designOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleChangeDesign(option.value)}
                  className="p-4 border-2 border-[#A68A64] rounded-lg bg-[#F4E8D1] text-[#8B5A2B] font-bohemian hover:bg-[#D4A373] hover:text-white transition"
                >
                  <span className="font-bold">{option.label}</span> - {option.description}
                </button>
              ))}
            </div>
            <div className="flex gap-4 mt-6 justify-end">
              <button
                onClick={() => setShowDesignModal(false)}
                className="px-4 py-2 bg-[#A68A64] text-white rounded-full font-bohemian hover:bg-[#8B6F47]"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {journalEntries.length === 0 && (
        <div className="text-center text-[#8B5A2B] mt-6 font-bohemian text-2xl" style={{ color: selectedDesign.textColor, fontFamily: selectedDesign.fontFamily }}>
          No journal entries yet. Start your boho story! 🐾
        </div>
      )}

      <div className="relative">
        <div className="absolute -inset-4 bg-[#FFF8E8] rounded-3xl border-4 border-dashed border-[#D4A373] opacity-80 z-0 animate-pulse-slow"></div>
        <FlipBookErrorBoundary>
          <HTMLFlipBook
            key={journalEntries.length}
            width={460}
            height={620}
            size="stretch"
            minWidth={320}
            maxWidth={900}
            minHeight={450}
            maxHeight={1600}
            drawShadow={true}
            maxShadowOpacity={0.3}
            showCover={true}
            mobileScrollSupport={true}
            className="shadow-2xl rounded-3xl overflow-hidden relative z-10"
            style={{ backgroundColor: selectedDesign.backgroundColor, border: selectedDesign.border }}
            ref={bookRef}
            onFlip={(e) => console.log('Page flipped to:', e.data)}
            onInit={() => console.log('FlipBook initialized')}
          >
            <div
              className="relative rounded-3xl flex flex-col items-center justify-center p-12 shadow-inner overflow-hidden"
              style={{
                background: selectedDesign.backgroundImage || 'none',
                backgroundColor: selectedDesign.backgroundColor,
                backgroundRepeat: selectedDesign.backgroundRepeat || 'no-repeat',
                backgroundSize: selectedDesign.backgroundSize || 'auto',
                border: selectedDesign.border
              }}
            >
              <h1
                className="text-5xl drop-shadow-sm tracking-widest leading-snug text-center"
                style={{ color: selectedDesign.textColor, fontFamily: selectedDesign.fontFamily }}
              >
                Dreamy Paws Journal
              </h1>
              <Flower2 size={48} className="mt-6 animate-bounce-slow opacity-80" style={{ color: selectedDesign.textColor }} />
              <p
                className="mt-6 text-sm italic tracking-wide text-center"
                style={{ color: selectedDesign.textColor, fontFamily: selectedDesign.fontFamily }}
              >
                A sweet little book to treasure your pet’s cutest moments, tiny adventures, and lovable quirks.
              </p>
              <Heart className="absolute top-10 right-10 opacity-40 animate-pulse-slow" size={30} style={{ color: selectedDesign.textColor }} />
            </div>

            {journalEntries.map((entry, index) => (
              <div key={entry.id || `entry-${index}`} className="relative">
                <FancyJournal
                  entry={entry}
                  media={media.filter(item => item.journalEntryId === entry.id) || []}
                  onDelete={() => handleDeletePage(entry.id)}
                  onEdit={() => handleEditPage(entry.id, entry.content)}
                  design={albumDesign}
                />
              </div>
            ))}

            <div
              className="relative rounded-3xl flex flex-col items-center justify-center p-10 shadow-inner select-none overflow-hidden"
              style={{
                background: selectedDesign.backgroundImage || 'none',
                backgroundColor: selectedDesign.backgroundColor,
                backgroundRepeat: selectedDesign.backgroundRepeat || 'no-repeat',
                backgroundSize: selectedDesign.backgroundSize || 'auto',
                border: selectedDesign.border
              }}
            >
              <h2
                className="text-3xl italic"
                style={{ color: selectedDesign.textColor, fontFamily: selectedDesign.fontFamily }}
              >
                Until our next journey...
              </h2>
              <Sun className="mt-6 animate-spin-slow" size={30} style={{ color: selectedDesign.textColor }} />
            </div>
          </HTMLFlipBook>
        </FlipBookErrorBoundary>
      </div>
    </div>
  );
};

export default JournalPage;

