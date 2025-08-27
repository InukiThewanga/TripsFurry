import React, { useState } from 'react';
import { db, auth } from '../../firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { PawPrint } from "lucide-react";

const CreateAlbum = ({ onAlbumCreated }) => {
  const [albumName, setAlbumName] = useState('');

  const handleCreate = async () => {
    const user = auth.currentUser;
    if (!user || albumName.trim() === '') return;

    const albumRef = await addDoc(collection(db, 'users', user.uid, 'albums'), {
      name: albumName,
      createdAt: serverTimestamp(),
      media: []
    });

    setAlbumName('');
    onAlbumCreated(albumRef.id);
  };

  return (
    <div className="bg-[#FFF8F0] border border-[#F2DFD0] p-6 rounded-2xl shadow-lg w-full max-w-lg mx-auto mt-8">
      <h2 className="text-2xl font-bold text-[#875C47] flex items-center gap-2 mb-5">
        <PawPrint className="text-[#D1A38C]" size={24} />
        Create New Pet Album
      </h2>
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          type="text"
          placeholder="Enter album name..."
          value={albumName}
          onChange={(e) => setAlbumName(e.target.value)}
          className="flex-1 px-4 py-2 rounded-xl border border-[#EADBC8] bg-[#FFF6EF] placeholder:text-[#B08E7E] text-[#6B4C3B] focus:outline-none focus:ring-2 focus:ring-[#E2B1A5] transition-all"
        />
        <button
          onClick={handleCreate}
          className="bg-[#E2B1A5] hover:bg-[#D49C91] text-white font-medium px-5 py-2 rounded-xl transition-all"
        >
          Create
        </button>
      </div>
    </div>
  );
};

export default CreateAlbum;