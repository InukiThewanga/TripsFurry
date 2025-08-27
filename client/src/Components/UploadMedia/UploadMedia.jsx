import React, { useState } from "react";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { db, storage, auth } from "../../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { v4 as uuidv4 } from "uuid";
import { toast } from 'react-hot-toast';

const UploadMedia = ({ albumId, journalEntries = [] }) => {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState("");
  const [journalEntryId, setJournalEntryId] = useState("");
  const [uploading, setUploading] = useState(false);
  const [isBackgroundAudio, setIsBackgroundAudio] = useState(false);

  const handleUpload = async () => {
    if (!file) return toast.error("Please select a file.");
    if (!description.trim()) return toast.error("Please enter a description.");
    if (!journalEntryId) return toast.error("Please select a journal entry.");

    const user = auth.currentUser;
    if (!user) return toast.error("Please log in.");

    try {
      setUploading(true);

      const storageRef = ref(storage, `users/${user.uid}/${albumId}/${uuidv4()}_${file.name}`);
      await uploadBytes(storageRef, file);

      const url = await getDownloadURL(storageRef);

      const albumRef = doc(db, "users", user.uid, "albums", albumId);
      const albumSnap = await getDoc(albumRef);
      const media = albumSnap.exists() ? albumSnap.data()?.media || [] : [];

      media.push({
        id: uuidv4(),
        type: file.type.includes("image")
          ? "image"
          : file.type.includes("video")
          ? "video"
          : "audio",
        url,
        fileName: file.name,
        description: description.trim(),
        journalEntryId,
        isBackgroundAudio: file.type.includes("audio") ? isBackgroundAudio : false,
        uploadedAt: new Date().toISOString(),
      });

      await updateDoc(albumRef, { media });

      toast.success("File uploaded successfully!");
      setFile(null);
      setDescription("");
      setJournalEntryId("");
      setIsBackgroundAudio(false);
    } catch (err) {
      console.error("Upload failed:", err);
      toast.error("Upload failed: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mb-4 p-4 bg-[#f5f0eb] rounded-lg shadow-md">
      <input
        type="file"
        onChange={(e) => setFile(e.target.files[0])}
        disabled={uploading}
        className="block w-full mb-2"
        accept="image/*,video/*,audio/*"
        aria-label="Select media file to upload"
      />
      <input
        type="text"
        placeholder="Enter description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className="border p-2 mb-2 block w-full rounded"
        disabled={uploading}
        aria-label="Enter media description"
      />
      {journalEntries.length > 0 ? (
        <select
          value={journalEntryId}
          onChange={(e) => setJournalEntryId(e.target.value)}
          className="border p-2 mb-2 block w-full rounded"
          disabled={uploading}
          aria-label="Select journal entry for media"
        >
          <option value="">Select a journal entry</option>
          {journalEntries.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {new Date(entry.date).toLocaleDateString()} - {entry.content.substring(0, 20)}...
            </option>
          ))}
        </select>
      ) : (
        <p className="text-sm text-gray-600 mb-2">No journal entries available. Create one first.</p>
      )}

      {file && file.type.includes("audio") && (
        <label className="flex items-center space-x-2 mb-2">
          <input
            type="checkbox"
            checked={isBackgroundAudio}
            onChange={(e) => setIsBackgroundAudio(e.target.checked)}
            className="form-checkbox"
          />
          <span className="text-sm text-gray-700">Set as background audio</span>
        </label>
      )}

      <button
        onClick={handleUpload}
        className="bg-[#B86B40] text-white p-2 rounded mt-2 hover:bg-[#A15A35] disabled:bg-gray-400"
        disabled={!file || uploading || !description.trim() || !journalEntryId}
        aria-label="Upload media"
      >
        {uploading ? "Uploading..." : "Upload"}
      </button>
    </div>
  );
};

export default UploadMedia;
