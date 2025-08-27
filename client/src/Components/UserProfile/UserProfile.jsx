import React, { useState, useEffect } from "react";
import { FaPaw, FaCog, FaMoon, FaSun, FaLock, FaSignOutAlt } from "react-icons/fa";
import { auth, db, storage } from "../../firebase";
import { doc, getDoc, setDoc, collection, getDocs, deleteDoc, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";
import { ref, uploadString, getDownloadURL } from "firebase/storage";
import Recommendations from "../Recommendation/recommendations";
const Profile = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState(localStorage.getItem("profile_username") || "");
  const [email, setEmail] = useState(localStorage.getItem("profile_email") || "");
  const [photoURL, setPhotoURL] = useState(
    localStorage.getItem("profile_photoURL") || "https://www.w3schools.com/w3images/avatar2.png"
  );
  const [visitedPlaces, setVisitedPlaces] = useState([]);
  const [isEditing, setIsEditing] = useState(false);
  const [theme, setTheme] = useState("light");
  const [showSettings, setShowSettings] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [loading, setLoading] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [userRole, setUserRole] = useState('customer');
  const [userStatus, setUserStatus] = useState(null);

  // Real-time listener for visited places
  useEffect(() => {
    if (!currentUser) {
      setVisitedPlaces([]);
      return;
    }

    const visitedPlacesRef = collection(db, "users", currentUser.uid, "visitedPlaces");
    const unsubscribe = onSnapshot(visitedPlacesRef, (snapshot) => {
      const visitedData = snapshot.docs.map((doc) => ({ ...doc.data(), docId: doc.id }));
      setVisitedPlaces(visitedData);
    });

    return () => unsubscribe();
  }, [currentUser]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        try {
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          if (userSnap.exists()) {
            const userData = userSnap.data();
            setUsername(userData.name || user.displayName || "");
            setEmail(userData.email || user.email || "");
            setPhotoURL(userData.profilepic || user.photoURL || "https://www.w3schools.com/w3images/avatar2.png");
            setUserRole(userData.role || 'customer');
            setUserStatus({
              isApproved: userData.isApproved || false,
              driverStatus: userData.driverStatus || null,
              vehicleModel: userData.vehicleModel || '',
              vehicleColor: userData.vehicleColor || '',
              vehicleNumber: userData.vehicleNumber || '',
              vehicleType: userData.vehicleType || ''
            });
            localStorage.setItem("profile_username", userData.name || user.displayName || "");
            localStorage.setItem("profile_email", userData.email || user.email || "");
            localStorage.setItem(
              "profile_photoURL",
              userData.profilepic || user.photoURL || "https://www.w3schools.com/w3images/avatar2.png"
            );
          } else {
            setUsername(user.displayName || "");
            setEmail(user.email || "");
            setPhotoURL(user.photoURL || "https://www.w3schools.com/w3images/avatar2.png");
            localStorage.setItem("profile_username", user.displayName || "");
            localStorage.setItem("profile_email", user.email || "");
            localStorage.setItem("profile_photoURL", user.photoURL || "https://www.w3schools.com/w3images/avatar2.png");
          }

        } catch (error) {
          console.error("Error fetching user data:", error);
        }
      } else {
        setCurrentUser(null);
        navigate("/");
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    localStorage.setItem("profile_username", username);
    localStorage.setItem("profile_email", email);
    localStorage.setItem("profile_photoURL", photoURL);
  }, [username, email, photoURL]);

  const handleSave = async () => {
    try {
      const user = auth.currentUser;
      if (user) {
        const userRef = doc(db, "users", user.uid);
        await setDoc(userRef, { name: username, email, profilepic: photoURL }, { merge: true });
      }
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving profile data:", error);
    }
  };

  const handleCancel = () => {
    setUsername(localStorage.getItem("profile_username") || "");
    setEmail(localStorage.getItem("profile_email") || "");
    setPhotoURL(localStorage.getItem("profile_photoURL") || "https://www.w3schools.com/w3images/avatar2.png");
    setIsEditing(false);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64String = reader.result;
        if (base64String.length < 5000000) {
          const user = auth.currentUser;
          if (user) {
            const storageRef = ref(storage, `profile_pictures/${user.uid}`);
            await uploadString(storageRef, base64String, "data_url");
            const downloadURL = await getDownloadURL(storageRef);
            setPhotoURL(downloadURL);
          }
        } else {
          alert("Image is too large. Please select a smaller image.");
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const toggleTheme = () => setTheme(theme === "light" ? "dark" : "light");

  const handleLogout = () => {
    auth.signOut().then(() => {
      navigate("/");
    });
  };

  const handlePasswordChange = async () => {
    try {
      const user = auth.currentUser;
      if (user && newPassword) {
        await user.updatePassword(newPassword);
        console.log("Password updated successfully");
      }
      setShowPasswordModal(false);
      setNewPassword("");
    } catch (error) {
      console.error("Error changing password:", error);
    }
  };

  const removeFromVisitedPlaces = async (docId, placeName) => {
    if (!currentUser) {
      alert("You must be logged in to remove from visited places.");
      return;
    }

    try {
      const visitedPlaceDocRef = doc(db, "users", currentUser.uid, "visitedPlaces", docId);
      await deleteDoc(visitedPlaceDocRef);
      // Note: We don't need to manually update the state since we have a real-time listener
      alert(`${placeName} removed from your visited places!`);
    } catch (error) {
      console.error("Error removing from visited places:", error);
      alert("Failed to remove from visited places. Please try again.");
    }
  };

  const lightTheme = {
    bg: "bg-[#D6C4BA]",
    card: "bg-[#E9D5B4]",
    textMain: "text-[#7A5C3E]",
    textSoft: "text-[#B58B61]",
    inputBg: "bg-[#F5EBDD]",
    border: "border-[#7A5C3E]",
    buttonMain: "bg-[#B58B61]",
    buttonHover: "hover:bg-[#7A5C3E]",
  };

  const darkTheme = {
    bg: "bg-[#5B4532]",
    card: "bg-[#7A5C3E]",
    textMain: "text-[#F5EBDD]",
    textSoft: "text-[#EBD6C3]",
    inputBg: "bg-[#6A4E38]",
    border: "border-[#D5BFAA]",
    buttonMain: "bg-[#B58B61]",
    buttonHover: "hover:bg-[#D4B99A]",
  };

  const themeClasses = theme === "light" ? lightTheme : darkTheme;

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className={`min-h-screen ${themeClasses.bg} flex flex-col items-center justify-center p-6 font-[Quicksand]`}>
      <div className={`relative shadow-xl rounded-3xl p-8 w-full max-w-xl text-center border-4 ${themeClasses.card} ${themeClasses.border}`}>
        <div className="absolute top-4 right-4 z-10">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`p-2 rounded-full shadow-md ${themeClasses.inputBg} ${themeClasses.border}`}
          >
            <FaCog className={themeClasses.textMain} />
          </button>
          {showSettings && (
            <div
              className={`absolute right-0 mt-2 w-48 rounded-xl shadow-lg ${themeClasses.card} ${themeClasses.border} z-20 text-left`}
            >
              <button onClick={toggleTheme} className="w-full flex items-center px-4 py-2 hover:bg-opacity-20">
                {theme === "light" ? <FaMoon className="mr-2" /> : <FaSun className="mr-2" />} Toggle Theme
              </button>
              <button
                onClick={() => setShowPasswordModal(true)}
                className="w-full flex items-center px-4 py-2 hover:bg-opacity-20"
              >
                <FaLock className="mr-2" /> Change Password
              </button>
              <button onClick={handleLogout} className="w-full flex items-center px-4 py-2 hover:bg-opacity-20 text-red-700">
                <FaSignOutAlt className="mr-2" /> Logout
              </button>
            </div>
          )}
        </div>

        <div className={`absolute -top-6 left-1/2 transform -translate-x-1/2 p-3 rounded-full border-2 ${themeClasses.inputBg} ${themeClasses.border} shadow-md`}>
          <FaPaw className={themeClasses.textMain + " text-xl"} />
        </div>

        <div className="flex justify-center mb-4 mt-4">
          <img
            src={photoURL}
            alt="User"
            className="w-32 h-32 rounded-full object-cover border-4 shadow-lg transition duration-300 hover:scale-ultra"
            style={{ borderColor: theme === "light" ? "#7A5C3E" : "#D5BFAA" }}
          />
        </div>

        <h1 className={`text-3xl font-bold ${themeClasses.textMain}`}>{username}</h1>
        <p className={`text-2xl italic mt-1 mb-6 ${themeClasses.textSoft}`}>
          “Just a hooman with a fluffy bestie”
        </p>

        {isEditing ? (
          <div className="text-left space-y-4">
            <div>
              <label className={`block text-sm font-semibold ${themeClasses.textMain}`}>Username</label>
              <input
                type="text"
                className={`${themeClasses.inputBg} border-2 ${themeClasses.border} p-2.5 rounded-md w-full text-sm`}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div>
              <label className={`block text-sm font-semibold ${themeClasses.textMain}`}>Email</label>
              <input
                type="email"
                className={`${themeClasses.inputBg} border-2 ${themeClasses.border} p-2.5 rounded-md w-full text-sm`}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <label className={`block text-sm font-semibold ${themeClasses.textMain}`}>Profile Picture</label>
              <input
                type="file"
                accept="image/*"
                className={`${themeClasses.inputBg} border-2 ${themeClasses.border} p-2.5 rounded-md w-full text-sm`}
                onChange={handleFileChange}
              />
            </div>
          </div>
        ) : (
          <div className="text-left space-y-4 mb-6">
            <div>
              <label className={`block text-sm font-semibold ${themeClasses.textMain}`}>Username</label>
              <div className={`${themeClasses.inputBg} border-2 ${themeClasses.border} p-2.5 rounded-md text-sm`}>
                {username}
              </div>
            </div>
            <div>
              <label className={`block text-sm font-semibold ${themeClasses.textMain}`}>Email</label>
              <div className={`${themeClasses.inputBg} border-2 ${themeClasses.border} p-2.5 rounded-md text-sm`}>
                {email}
              </div>
            </div>
          </div>
        )}

        <div className="mt-6 space-x-3">
          {isEditing ? (
            <>
              <button
                onClick={handleSave}
                className={`${themeClasses.buttonMain} text-white px-6 py-2 rounded-full ${themeClasses.buttonHover} transition`}
              >
                Save
              </button>
              <button
                onClick={handleCancel}
                className={`${themeClasses.inputBg} ${themeClasses.textMain} px-6 py-2 rounded-full ${themeClasses.buttonHover} transition`}
              >
                Cancel
              </button>
            </>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className={`${themeClasses.buttonMain} text-white px-6 py-2 rounded-full ${themeClasses.buttonHover} transition`}
            >
              Edit Profile
            </button>
          )}
        </div>
      </div>

      {/* Role-based Content Section */}
      {userRole === 'driver' ? (
        // Driver Dashboard
        <div className={`w-full max-w-4xl mt-8 ${themeClasses.card} rounded-3xl p-8 shadow-xl border-4 ${themeClasses.border}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className="text-3xl">🚗</div>
            <h2 className={`text-2xl font-bold ${themeClasses.textMain}`}>Driver Dashboard</h2>
          </div>

          {/* Driver Status */}
          {userStatus?.driverStatus === 'pending_approval' && (
            <div className="bg-amber-100 border border-amber-400 text-amber-800 px-6 py-4 rounded-lg mb-6">
              <div className="flex items-center gap-3">
                <div className="text-2xl">⏳</div>
                <div>
                  <h3 className="font-semibold">Account Pending Approval</h3>
                  <p className="text-sm">Your driver account is currently under review. We'll notify you once approved!</p>
                </div>
              </div>
            </div>
          )}

          {userStatus?.isApproved && (
            <div className="bg-green-100 border border-green-400 text-green-800 px-6 py-4 rounded-lg mb-6">
              <div className="flex items-center gap-3">
                <div className="text-2xl">✅</div>
                <div>
                  <h3 className="font-semibold">Account Approved!</h3>
                  <p className="text-sm">Your driver account is active. Start accepting pet transport requests!</p>
                </div>
              </div>
            </div>
          )}

          {/* Vehicle Information */}
          <div className="bg-blue-50 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">🚙 Vehicle Information</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-gray-600">Model:</span>
                <span className="ml-2 text-gray-800">{userStatus?.vehicleModel || 'Not specified'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-600">Color:</span>
                <span className="ml-2 text-gray-800">{userStatus?.vehicleColor || 'Not specified'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-600">License Plate:</span>
                <span className="ml-2 text-gray-800">{userStatus?.vehicleNumber || 'Not specified'}</span>
              </div>
              <div>
                <span className="font-medium text-gray-600">Type:</span>
                <span className="ml-2 text-gray-800">
                  {userStatus?.vehicleType === 'car' ? '🚗 Car' : 
                   userStatus?.vehicleType === 'bike' ? '🏍️ Bike' : 
                   userStatus?.vehicleType === 'tuk' ? '🛺 Tuk Tuk' : 'Not specified'}
                </span>
              </div>
            </div>
          </div>

          {/* Driver Actions */}
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="text-3xl mb-3">�</div>
              <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Mobile App Required</h3>
              <p className="text-gray-600 text-sm mb-4">Use our mobile app to accept rides and manage trips</p>
              <button 
                className={`w-full py-2 px-4 rounded-lg transition ${
                  userStatus?.isApproved 
                    ? 'bg-blue-600 hover:bg-blue-700 text-white' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                disabled={!userStatus?.isApproved}
              >
                {userStatus?.isApproved ? 'Download App' : 'Account Not Approved'}
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="text-3xl mb-3">�</div>
              <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">View Stats</h3>
              <p className="text-gray-600 text-sm mb-4">Check your earnings and trip history in mobile app</p>
              <button 
                className={`w-full py-2 px-4 rounded-lg transition ${
                  userStatus?.isApproved 
                    ? 'bg-green-600 hover:bg-green-700 text-white' 
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
                disabled={!userStatus?.isApproved}
                onClick={() => navigate('/driver-dashboard')}
              >
                {userStatus?.isApproved ? 'View Dashboard' : 'Account Not Approved'}
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="text-3xl mb-3">🔧</div>
              <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Vehicle Settings</h3>
              <p className="text-gray-600 text-sm mb-4">Update your vehicle information and availability</p>
              <button className="w-full bg-orange-600 hover:bg-orange-700 text-white py-2 px-4 rounded-lg transition">
                Manage Vehicle
              </button>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6 border border-gray-200">
              <div className="text-3xl mb-3">�</div>
              <h3 className="text-lg font-semibold text-[#3A2E25] mb-2">Support</h3>
              <p className="text-gray-600 text-sm mb-4">Get help and contact driver support</p>
              <button className="w-full bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg transition">
                Contact Support
              </button>
            </div>
          </div>
        </div>
      ) : (
        // Customer Dashboard  
        <div className={`w-full max-w-4xl mt-8 ${themeClasses.card} rounded-3xl p-8 shadow-xl border-4 ${themeClasses.border}`}>
          <h2 className={`text-2xl font-bold ${themeClasses.textMain} mb-6`}>🐾 Visited Pet-Friendly Places</h2>
        {visitedPlaces.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {visitedPlaces.map((place) => (
              <div
                key={place["Place ID"]}
                className="relative bg-white border border-[#cdb8a9] rounded-2xl p-5 shadow-sm"
              >
                <img
                  src={place["Image URL"]}
                  alt={place.Name}
                  className="w-full h-48 object-cover rounded-xl mb-4 border-2 border-[#f1e6dd]"
                />
                <h3 className="text-xl font-bold text-[#4a2e1f]">{place.Name}</h3>
                <p className="text-sm italic text-[#765a48]">{place.Location}</p>
                <p className="text-[#5c4633] text-sm mt-2">{place.Description}</p>
                <p className="mt-2 text-[#8C6E56] text-sm">📍 {place.City}</p>
                <p className="mt-2 text-[#8C6E56] text-sm">
                  Visited on: {new Date(place.visitedAt).toLocaleDateString()}
                </p>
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
                    removeFromVisitedPlaces(place.docId, place.Name);
                  }}
                  className="absolute top-3 right-3 bg-red-200 text-[#4a2e1f] px-3 py-1 rounded-full text-xs shadow hover:bg-red-300"
                >
                  ➖ Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className={`text-center ${themeClasses.textMain} text-lg`}>
            You haven't visited any pet-friendly places yet. Mark some as visited from your bucket list!
          </p>
        )}
        </div>
      )}

      <Recommendations /> {/* Add Recommendations component here */}

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-30">
          <div className={`p-6 rounded-xl w-80 ${themeClasses.card} ${themeClasses.border}`}>
            <h2 className={`text-lg font-semibold mb-4 ${themeClasses.textMain}`}>Change Password</h2>
            <input
              type="password"
              placeholder="New Password"
              className={`${themeClasses.inputBg} border-2 ${themeClasses.border} p-2.5 rounded-md w-full mb-4`}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowPasswordModal(false)}
                className={`px-4 py-2 rounded-full ${themeClasses.inputBg} ${themeClasses.textMain}`}
              >
                Cancel
              </button>
              <button
                onClick={handlePasswordChange}
                className={`px-4 py-2 rounded-full ${themeClasses.buttonMain} text-white ${themeClasses.buttonHover}`}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;