const admin = require("firebase-admin");
const fs = require("fs");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const places = JSON.parse(fs.readFileSync("places.json", "utf8"));

async function uploadData() {
  const batch = db.batch();

  places.forEach(place => {
    // Use Place ID as document ID (string)
    const docRef = db.collection("places").doc(String(place["Place ID"]));
    // Use merge:true so existing fields are preserved and only updated/added fields change
    batch.set(docRef, place, { merge: true });
  });

  await batch.commit();
  console.log("✅ Upload complete.");
}


uploadData().catch(console.error);
