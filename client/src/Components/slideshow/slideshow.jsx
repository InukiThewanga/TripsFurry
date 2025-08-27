import React, { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db, auth } from "../../firebase";

const Slideshow = ({ albumId }) => {
  const [media, setMedia] = useState([]);
  const [current, setCurrent] = useState(0);
  const [backgroundAudioUrl, setBackgroundAudioUrl] = useState(null);

  useEffect(() => {
    const fetchMedia = async () => {
      const user = auth.currentUser;
      if (!user) return;

      const albumRef = doc(db, "users", user.uid, "albums", albumId);
      const albumSnap = await getDoc(albumRef);

      if (albumSnap.exists()) {
        const allMedia = albumSnap.data()?.media || [];

        // Separate background audio
        const bgAudio = allMedia.find(m => m.type === "audio" && m.isBackgroundAudio);
        setBackgroundAudioUrl(bgAudio ? bgAudio.url : null);

        // Filter slideshow media (exclude audio files)
        const slideshowMedia = allMedia.filter(m => m.type === "image" || m.type === "video");
        setMedia(slideshowMedia);
      }
    };

    fetchMedia();
  }, [albumId]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrent((prev) => (media.length ? (prev + 1) % media.length : 0));
    }, 3000);
    return () => clearInterval(interval);
  }, [media]);

  if (!media.length) return <p className="text-center">No images or videos to display.</p>;

  const currentMedia = media[current];

  return (
    <div className="p-4 bg-[#f5f0eb] rounded-lg shadow-md text-center relative">
      <div className="mb-2">
        {currentMedia.type === "image" && (
          <img src={currentMedia.url} alt="Slideshow" className="mx-auto max-h-[400px] rounded" />
        )}
        {currentMedia.type === "video" && (
          <video controls className="mx-auto max-h-[400px] rounded">
            <source src={currentMedia.url} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        )}
      </div>

      {backgroundAudioUrl && (
        <audio
          src={backgroundAudioUrl}
          controls
          autoPlay
          loop
          className="w-full mt-4"
        >
          Your browser does not support the audio element.
        </audio>
      )}

      <p className="text-sm text-gray-600">{currentMedia.description}</p>
    </div>
  );
};

export default Slideshow;
