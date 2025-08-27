// src/services/firestoreService.js
import { collection, getDocs } from "firebase/firestore";
import { db } from "../firebase";

export const fetchPlaces = async () => {
  const snapshot = await getDocs(collection(db, "places"));
  return snapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data()
  }));
};
