import React, { useState, useEffect } from "react";
import { db } from "../../firebase";
import { collection, getDocs, doc, addDoc, getDoc, query, where } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase"; // Make sure auth is properly imported
import MapComponent from "../Map Component/MapComponent";

const ExplorePage = () => {
  const [places, setPlaces] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [cities, setCities] = useState([]);
  const [categories, setCategories] = useState([]);
  const [userLocation, setUserLocation] = useState({ lat: 6.9271, lng: 79.8612 });
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [user, setUser] = useState(null);

  useEffect(() => {
    navigator.geolocation.getCurrentPosition((pos) => {
      const { latitude, longitude } = pos.coords;
      setUserLocation({ lat: latitude, lng: longitude });
    });
  }, []);

  useEffect(() => {
    const fetchPlaces = async () => {
      const snapshot = await getDocs(collection(db, "places"));
      const data = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
      setPlaces(data);
      setFiltered(data);

      const uniqueCities = [...new Set(data.map(place => place.City))];
      const uniqueCategories = [...new Set(data.map(place => place.Category))];
      setCities(uniqueCities);
      setCategories(uniqueCategories);
    };
    fetchPlaces();
  }, []);

  useEffect(() => {
    onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
  }, []);

  useEffect(() => {
    let result = places;
    if (selectedCategory) result = result.filter(place => place.Category === selectedCategory);
    if (selectedCity) result = result.filter(place => place.City === selectedCity);
    setFiltered(result);
  }, [selectedCategory, selectedCity, places]);

  const addToBucketList = async (place) => {
    if (!user) {
      alert("You must be logged in to add to your bucket list.");
      return;
    }

    try {
      const bucketListRef = collection(db, "users", user.uid, "bucketList");

      // Prevent duplicates
      const q = query(bucketListRef, where("Place ID", "==", place["Place ID"]));
      const querySnapshot = await getDocs(q);

      if (!querySnapshot.empty) {
        alert(`${place.Name} is already in your bucket list.`);
        return;
      }

      // Add place to bucket list without requiring userId field
      await addDoc(bucketListRef, {
        ...place,
        addedAt: new Date().toISOString()
      });
      alert(`${place.Name} added to your bucket list!`);
    } catch (error) {
      console.error("Error adding to bucket list:", error);
      alert("Failed to add to bucket list. Please try again.");
    }
  };

  return (
    <div className="p-6 bg-gradient-to-b from-[#F5EFE6] via-[#EBD9B4] to-[#B99470] min-h-screen font-serif">
      <h1 className="text-3xl font-bold text-center text-[#4a2e1f] mb-8 tracking-wider">
        🐾 Explore Cozy Pet-Friendly Spots
      </h1>
    
      {/* Category Buttons */}
      <div className="flex flex-wrap justify-center gap-4 mb-6">
        {categories.map(category => (
          <button
            key={category}
            onClick={() => setSelectedCategory(category)}
            className={`px-5 py-2 rounded-full font-semibold shadow-sm border-2 text-sm tracking-wide transition-all duration-300 ${
              selectedCategory === category
                ? "bg-[#8C6E56] text-white border-[#4a2e1f]"
                : "bg-white text-[#4a2e1f] border-[#cdb8a9] hover:bg-[#f4ede8]"
            }`}
          >
            🐶 {category}
          </button>
        ))}
      </div>

      {/* City Dropdown */}
      <div className="flex justify-center mb-6">
        <select
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="border-2 border-[#cdb8a9] bg-white text-[#4a2e1f] p-2 rounded-full shadow-md"
        >
          <option value="">🌍 Select a City</option>
          {cities.map(city => (
            <option key={city} value={city}>
              {city}
            </option>
          ))}
        </select>
      </div>

      <MapComponent center={selectedLocation || userLocation} places={filtered} />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {filtered.map(place => (
          <div
            key={place["Place ID"]}
            onClick={() =>
              setSelectedLocation({
                lat: parseFloat(place.Latitude),
                lng: parseFloat(place.Longitude),
              })
            }
            className="relative cursor-pointer bg-white border border-[#cdb8a9] rounded-2xl p-5 shadow-sm hover:shadow-md transition"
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
                addToBucketList(place);
              }}
              className="absolute top-3 right-3 bg-yellow-200 text-[#4a2e1f] px-3 py-1 rounded-full text-xs shadow hover:bg-yellow-300"
            >
              ➕ Add to Bucket List
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}; 

export default ExplorePage;