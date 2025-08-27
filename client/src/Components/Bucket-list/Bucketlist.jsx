import React, { useState, useEffect } from "react";
import { db, auth } from "../../firebase";
import { collection, getDocs, doc, deleteDoc, addDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const BucketListPage = () => {
  const [bucketList, setBucketList] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
  }, []);

  useEffect(() => {
    const fetchBucketList = async () => {
      if (!user) {
        setBucketList([]);
        return;
      }

      try {
        const bucketListRef = collection(db, "users", user.uid, "bucketList");
        const snapshot = await getDocs(bucketListRef);
        const data = snapshot.docs.map((doc) => ({ ...doc.data(), docId: doc.id }));
        setBucketList(data);
      } catch (error) {
        console.error("Error fetching bucket list:", error);
        alert("Failed to load bucket list. Please try again.");
      }
    };

    fetchBucketList();
  }, [user]);

  const removeFromBucketList = async (docId, placeName) => {
    if (!user) {
      alert("You must be logged in to remove from your bucket list.");
      return;
    }

    try {
      const bucketListDocRef = doc(db, "users", user.uid, "bucketList", docId);
      await deleteDoc(bucketListDocRef);
      setBucketList(bucketList.filter((place) => place.docId !== docId));
      alert(`${placeName} removed from your bucket list!`);
    } catch (error) {
      console.error("Error removing from bucket list:", error);
      alert("Failed to remove from bucket list. Please try again.");
    }
  };

  const markAsVisited = async (docId, place) => {
    if (!user) {
      alert("You must be logged in to mark a place as visited.");
      return;
    }

    try {
      // Remove from bucket list
      const bucketListDocRef = doc(db, "users", user.uid, "bucketList", docId);
      await deleteDoc(bucketListDocRef);

      // Add to visited places
      const visitedPlacesRef = collection(db, "users", user.uid, "visitedPlaces");
      await addDoc(visitedPlacesRef, {
        ...place,
        visitedAt: new Date().toISOString(),
      });

      // Update local state
      setBucketList(bucketList.filter((place) => place.docId !== docId));
      alert(`${place.Name} marked as visited!`);
    } catch (error) {
      console.error("Error marking place as visited:", error);
      alert("Failed to mark place as visited. Please try again.");
    }
  };

  return (
    <div className="p-6 bg-gradient-to-b from-[#F5EFE6] via-[#EBD9B4] to-[#B99470] min-h-screen font-serif">
      <h1 className="text-3xl font-bold text-center text-[#4a2e1f] mb-8 tracking-wider">
        🐾 Your Pet-Friendly Bucket List
      </h1>

      {user ? (
        bucketList.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
            {bucketList.map((place) => (
              <div
                key={place["Place ID"]}
                className="relative bg-white border border-[#cdb8a9] rounded-2xl p-5 shadow-sm hover:shadow-md transition"
              >
                <img
                  src={place["Image URL"]}
                  alt={place.Name}
                  className="w-full h-48 object-cover rounded-xl mb-4 border-2 border-[#f1e6dd]"
                />
                <h2 className="text-xl font-bold text-[#4a2e1f]">{place.Name}</h2>
                <p className="text-sm italic text-[#765a48]">{place.Location}</p>
                <p className="text-[#5c4633] text-sm mt-2">{place.Description}</p>
                <p className="mt-2 text-[#8C6E56] text-sm">📍 {place.City}</p>
                <a
                  href={place.Website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block mt-2 text-sm text-[#8C6E56] underline hover:text-[#4a2e1f]"
                >
                  Visit Website 🐾
                </a>
                <br />
                <a
                  href={place["Google Maps Link"]}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-blue-500 underline hover:text-blue-700"
                >
                  View in Google Maps
                </a>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFromBucketList(place.docId, place.Name);
                  }}
                  className="absolute top-3 right-3 bg-red-200 text-[#4a2e1f] px-3 py-1 rounded-full text-xs shadow hover:bg-red-300"
                >
                  ➖ Remove
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    markAsVisited(place.docId, place);
                  }}
                  className="absolute top-12 right-3 bg-green-200 text-[#4a2e1f] px-3 py-1 rounded-full text-xs shadow hover:bg-green-300"
                >
                  ✅ Visited
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-[#4a2e1f] text-lg">
            Your bucket list is empty. Add some pet-friendly spots from the Explore page!
          </p>
        )
      ) : (
        <p className="text-center text-[#4a2e1f] text-lg">
          Please log in to view your bucket list.
        </p>
      )}
    </div>
  );
};

export default BucketListPage;