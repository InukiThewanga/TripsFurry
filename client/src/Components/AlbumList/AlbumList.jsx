import React, { useEffect, useState } from "react";
import { db, auth } from "../../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  deleteDoc,
  doc,
} from "firebase/firestore";
import { PawPrint, Trash2 } from "lucide-react";

const AlbumList = ({ onSelectAlbum }) => {
  const [albums, setAlbums] = useState([]);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const q = query(
      collection(db, "users", user.uid, "albums"),
      orderBy("createdAt", "desc")
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setAlbums(snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })));
    });

    return () => unsubscribe();
  }, []);

  const handleDelete = async (albumId) => {
    const user = auth.currentUser;
    if (!user) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this album? This action cannot be undone."
    );
    if (!confirmDelete) return;

    try {
      await deleteDoc(doc(db, "users", user.uid, "albums", albumId));
    } catch (error) {
      console.error("Error deleting album:", error);
      alert("Failed to delete the album. Please try again.");
    }
  };

  return (
    <div className="mb-6 p-4 rounded-2xl shadow-md bg-[#c9b096] border border-[#EADBC8]">
      <h2 className="font-bold text-xl text-[#875C47] mb-4 flex items-center gap-2">
        <PawPrint className="text-[#A67B5B]" />
        Your Pet Albums
      </h2>

      {albums.length === 0 ? (
        <p className="text-sm text-[#bf865b] italic">
          No albums yet. Start capturing some paw-some memories! 🐾
        </p>
      ) : (
        <ul className="space-y-2">
          {albums.map((album) => (
            <li
              key={album.id}
              className="bg-[#FFF6EF] hover:bg-[#F3E5D0] text-[#704B3C] font-medium px-4 py-2 rounded-lg shadow-sm flex justify-between items-center cursor-pointer transition duration-200"
            >
              <div
                className="flex items-center gap-2 flex-grow"
                onClick={() => onSelectAlbum(album.id)}
              >
                <span className="inline-block w-4 h-4 bg-[#D1B3A1] rounded-full"></span>
                {album.name}
              </div>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(album.id);
                }}
                className="text-[#A6453A] hover:text-red-700 p-1 transition"
                title="Delete album"
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default AlbumList;