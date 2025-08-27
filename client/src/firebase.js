// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import { getStorage } from "firebase/storage";
import { getFirestore } from "firebase/firestore";


const firebaseConfig = {
  apiKey: "AIzaSyAb2hgfRxpY3BI87uFavk2wMJ-QkLkJgW0",
  authDomain: "tripsfurry.firebaseapp.com",
  projectId: "tripsfurry",
  storageBucket: "tripsfurry.firebasestorage.app",
  messagingSenderId: "173371816924",
  appId: "1:173371816924:web:2ed0643a20bbd46c2b6d19",
  measurementId: "G-1VZJN7RKE4"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app);
const storage = getStorage(app);
const db = getFirestore(app);
const provider = new GoogleAuthProvider();
provider.addScope('email');
provider.addScope('profile');
provider.setCustomParameters({
  prompt: 'select_account'
});
export { auth, storage, db, provider };


