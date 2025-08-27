import { useState, useEffect, useRef } from "react";
import { db, auth } from "../../firebase";
import { doc, onSnapshot, updateDoc } from "firebase/firestore";
import UploadMedia from "../UploadMedia/UploadMedia";
import { toast } from 'react-hot-toast';

const Gallery = ({ albumId, journalEntries = [] }) => {
  const [media, setMedia] = useState([]);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [newFileName, setNewFileName] = useState("");
  const videoRefs = useRef([]);

  useEffect(() => {
    if (!albumId) return;
    const user = auth.currentUser;
    if (!user) {
      toast.error('Please log in to view media.');
      return;
    }

    const albumRef = doc(db, "users", user.uid, "albums", albumId);
    const unsubscribe = onSnapshot(albumRef, (docSnap) => {
      if (docSnap.exists()) {
        setMedia(docSnap.data().media || []);
      } else {
        setMedia([]);
      }
    }, (error) => {
      console.error('Error fetching media:', error);
      toast.error('Failed to load media.');
    });

    return () => unsubscribe();
  }, [albumId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") setCurrentSlideIndex(null);
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleDelete = async (mediaItemId) => {
    const user = auth.currentUser;
    if (!user) return toast.error('Please log in.');
    if (!window.confirm("Are you sure you want to delete this media item?")) return;

    const albumRef = doc(db, "users", user.uid, "albums", albumId);
    try {
      const updatedMedia = media.filter((item) => item.id !== mediaItemId);
      await updateDoc(albumRef, { media: updatedMedia });
      toast.success('Media deleted successfully!');
    } catch (error) {
      console.error("Error deleting media:", error);
      toast.error('Failed to delete media.');
    }
  };

  const handleRename = async (mediaItemId) => {
    const user = auth.currentUser;
    if (!user || newFileName.trim() === "") return toast.error('Please enter a valid name.');

    const albumRef = doc(db, "users", user.uid, "albums", albumId);
    try {
      const updatedMedia = media.map((item) =>
        item.id === mediaItemId ? { ...item, fileName: newFileName.trim() } : item
      );
      await updateDoc(albumRef, { media: updatedMedia });
      setEditingId(null);
      setNewFileName("");
      toast.success('Media renamed successfully!');
    } catch (error) {
      console.error("Error renaming media:", error);
      toast.error('Failed to rename media.');
    }
  };

  const openPreview = (index) => {
    setCurrentSlideIndex(index);
  };

  const closePreview = () => {
    pauseAllVideos();
    setCurrentSlideIndex(null);
  };

  const nextSlide = () => {
    pauseAllVideos();
    setCurrentSlideIndex((prev) => (prev + 1) % media.length);
  };

  const prevSlide = () => {
    pauseAllVideos();
    setCurrentSlideIndex((prev) => (prev - 1 + media.length) % media.length);
  };

  const pauseAllVideos = () => {
    videoRefs.current.forEach((ref) => {
      if (ref && ref.pause) ref.pause();
    });
  };

  if (!albumId) return null;
  if (media.length === 0) return <p className="text-center text-gray-600">No media in this album.</p>;

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
        {media.map((item, index) => (
          <div key={item.id} className="border p-2 rounded-xl relative group bg-[#f5f0eb] shadow-md">
            <div className="absolute top-1 right-1 hidden group-hover:flex gap-1 z-10">
              <button
                onClick={() => handleDelete(item.id)}
                className="bg-red-500 text-white text-xs px-2 py-1 rounded hover:bg-red-600"
                aria-label="Delete media"
              >
                Delete
              </button>
              <button
                onClick={() => {
                  setEditingId(item.id);
                  setNewFileName(item.fileName);
                }}
                className="bg-teal-600 text-white text-xs px-2 py-1 rounded hover:bg-teal-700"
                aria-label="Rename media"
              >
                Rename
              </button>
            </div>

            <div className="cursor-pointer" onClick={() => openPreview(index)}>
              {item.type === "image" && (
                <img src={item.url} alt={item.fileName} className="w-full h-40 object-cover rounded-lg" />
              )}
              {item.type === "video" && (
                <video className="w-full h-40 object-cover rounded-lg" muted>
                  <source src={item.url} type="video/mp4" />
                </video>
              )}
              {item.type === "audio" && (
                <div className="bg-[#e4d5c7] rounded-lg p-2">
                  <audio controls className="w-full">
                    <source src={item.url} type="audio/mpeg" />
                  </audio>
                </div>
              )}
            </div>

            {editingId === item.id ? (
              <div className="mt-2">
                <input
                  value={newFileName}
                  onChange={(e) => setNewFileName(e.target.value)}
                  className="text-sm border p-1 rounded w-full"
                  aria-label="Rename media file"
                />
                <button
                  onClick={() => handleRename(item.id)}
                  className="mt-1 bg-green-600 text-white text-xs px-2 py-1 rounded hover:bg-green-700"
                  aria-label="Save new name"
                >
                  Save
                </button>
              </div>
            ) : (
              <>
                <p className="text-sm mt-2 text-[#3d2b1f] text-center">{item.fileName}</p>
                {item.description && (
                  <p className="text-xs text-gray-600 mt-1 text-center italic">{item.description}</p>
                )}
              </>
            )}
          </div>
        ))}
      </div>

      {currentSlideIndex !== null && (
        <div
          className="fixed inset-0 bg-black bg-opacity-80 flex items-center justify-center z-50"
          onClick={closePreview}
        >
          <div
            className="relative bg-[#fefaf6] rounded-xl p-4 max-w-5xl w-full mx-4 shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={closePreview}
              className="absolute top-2 right-2 px-3 py-1 text-sm bg-[#b04f4f] text-white rounded-full hover:bg-[#a03f3f]"
              aria-label="Close preview"
            >
              ✕
            </button>

            <div className="flex justify-between mb-4">
              <button
                onClick={prevSlide}
                className="px-4 py-2 bg-[#a98467] text-white rounded hover:bg-[#967356]"
                aria-label="Previous media"
              >
                ⟵ Previous
              </button>
              <button
                onClick={nextSlide}
                className="px-4 py-2 bg-[#a98467] text-white rounded hover:bg-[#967356]"
                aria-label="Next media"
              >
                Next ⟶
              </button>
            </div>

            <div className="flex flex-col items-center justify-center max-h-[75vh] overflow-y-auto">
              {media.map((item, index) => {
                if (index !== currentSlideIndex) return null;
                return (
                  <div key={index} className="text-center">
                    {item.type === "image" && (
                      <img src={item.url} alt={item.fileName} className="rounded-lg max-h-[70vh] mx-auto" />
                    )}
                    {item.type === "video" && (
                      <video
                        src={item.url}
                        controls
                        autoPlay
                        ref={(el) => (videoRefs.current[index] = el)}
                        className="rounded-lg max-h-[70vh] mx-auto"
                      />
                    )}
                    {item.type === "audio" && (
                      <audio src={item.url} controls autoPlay className="w-full" />
                    )}
                    <p className="mt-4 text-lg font-semibold">{item.fileName}</p>
                    {item.description && (
                      <p className="text-sm text-gray-600 italic mt-1">{item.description}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Gallery;

