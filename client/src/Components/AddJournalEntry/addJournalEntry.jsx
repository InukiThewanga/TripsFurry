import React, { useState } from 'react';
import { db } from '../../firebase';
import { addDoc, collection } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const AddJournalEntry = ({ onAddEntry }) => {
  const [newEntry, setNewEntry] = useState({
    petName: '',
    content: '',
    date: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setNewEntry((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newId = Date.now();
    const auth = getAuth();
    const user = auth.currentUser ;

    if (!user) {
      console.error('User  not authenticated');
      return;
    }

    const entryData = {
      id: newId,
      ...newEntry,
      albumId: selectedAlbumId, // Make sure to pass selectedAlbumId from JournalPage
      userId: user.uid,
    };

    try {
      await addDoc(collection(db, 'users', user.uid, 'journals'), entryData);
      onAddEntry(entryData); // Call the function passed from JournalPage
      setNewEntry({ petName: '', content: '', date: '' });
    } catch (error) {
      console.error('Error adding journal entry:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mb-10 max-w-xl w-full bg-white p-6 rounded-2xl shadow-lg border border-[#E8D5C3]">
      <h3 className="mb-4 text-xl font-semibold text-[#8A6E4B]">Write Something Magical 🌿</h3>

      <input
        type="text"
        name="petName"
        value={newEntry.petName}
        onChange={handleChange}
        placeholder="Pet's Name ✨"
        required
        className="w-full mb-4 p-2 border border-[#D9BBA9] rounded focus:outline-rose-300"
      />

      <textarea
        name="content"
        value={newEntry.content}
        onChange={handleChange}
        placeholder="Pour your heart out here 🌙"
        required
        rows={4}
        className="w-full mb-4 p-2 border border-[#D9BBA9] rounded resize-none focus:outline-rose-300"
      />

      <input
        type="date"
        name="date"
        value={newEntry.date}
        onChange={handleChange}
        required
        className="w-full mb-4 p-2 border border-[#D9BBA9] rounded focus:outline-rose-300"
      />

      <button
        type="submit"
        className="px-6 py-2 bg-[#E4BFA5] hover:bg-[#D29F88] text-[#6F4E37] font-semibold rounded-lg shadow transition"
      >
        🌻 Save Entry
      </button>
    </form>
  );
};

export default AddJournalEntry;
