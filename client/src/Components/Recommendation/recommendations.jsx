import React, { useState, useEffect } from "react";
import { db, auth } from "../../firebase";
import { collection, getDocs, addDoc, onSnapshot } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

// Test function to validate algorithms
const testAlgorithms = () => {
  console.log("=== Testing Recommendation Algorithms ===");
  
  // Test collaborative filtering
  const user1Places = [
    { "Place ID": 1, Name: "Hotel A", Category: "Hotel", City: "Colombo" },
    { "Place ID": 2, Name: "Cafe B", Category: "Cafe", City: "Kandy" }
  ];
  
  const user2Places = [
    { "Place ID": 1, Name: "Hotel A", Category: "Hotel", City: "Colombo" },
    { "Place ID": 3, Name: "Restaurant C", Category: "Restaurant", City: "Galle" }
  ];
  
  const user3Places = [
    { "Place ID": 4, Name: "Villa D", Category: "Villa", City: "Matara" }
  ];
  
  const similarity1 = calculateUserSimilarity(user1Places, user2Places);
  const similarity2 = calculateUserSimilarity(user1Places, user3Places);
  
  console.log(`User similarity 1-2 (should be high): ${similarity1.toFixed(3)}`);
  console.log(`User similarity 1-3 (should be low): ${similarity2.toFixed(3)}`);
  
  // Test content-based filtering
  const place1 = { Name: "Hotel X", Category: "Hotel", City: "Colombo", Rating: "4.5" };
  const place2 = { Name: "Hotel Y", Category: "Hotel", City: "Colombo", Rating: "4.3" };
  const place3 = { Name: "Cafe Z", Category: "Cafe", City: "Kandy", Rating: "4.0" };
  
  const contentSim1 = calculateContentSimilarity(place1, place2);
  const contentSim2 = calculateContentSimilarity(place1, place3);
  
  console.log(`Content similarity (same category + city): ${contentSim1.toFixed(3)}`);
  console.log(`Content similarity (different category + city): ${contentSim2.toFixed(3)}`);
  console.log("=== Test Complete ===");
};

// Improved cosine similarity for collaborative filtering
const calculateUserSimilarity = (userPlaces, otherUserPlaces) => {
  const userSet = new Set(userPlaces.map(p => p["Place ID"]).filter(id => id));
  const otherSet = new Set(otherUserPlaces.map(p => p["Place ID"]).filter(id => id));
  
  if (userSet.size === 0 || otherSet.size === 0) return 0;
  
  const intersection = [...userSet].filter(id => otherSet.has(id)).length;
  const similarity = intersection / (Math.sqrt(userSet.size) * Math.sqrt(otherSet.size));
  
  console.log(`User similarity calculated: ${similarity.toFixed(3)} (intersection: ${intersection}, user1: ${userSet.size}, user2: ${otherSet.size})`);
  return similarity;
};

// Enhanced content-based similarity
const calculateContentSimilarity = (place1, place2) => {
  let score = 0;
  let factors = [];
  
  // Category match (highest weight)
  if (place1.Category && place2.Category && place1.Category === place2.Category) {
    score += 0.5;
    factors.push('category');
  }
  
  // City match (high weight)
  if (place1.City && place2.City && place1.City === place2.City) {
    score += 0.3;
    factors.push('city');
  }
  
  // Rating similarity (medium weight)
  if (place1.Rating && place2.Rating) {
    const ratingDiff = Math.abs(parseFloat(place1.Rating) - parseFloat(place2.Rating));
    if (ratingDiff <= 0.5) {
      score += 0.2;
      factors.push('rating');
    }
  }
  
  // Only log if there's a meaningful similarity and in development mode
  if (score > 0 && process.env.NODE_ENV === 'development') {
    console.log(`Content similarity: ${score.toFixed(3)} for ${place1.Name} -> ${place2.Name} (factors: ${factors.join(', ')})`);
  }
  return score;
};

const Recommendations = () => {
  const [recommendations, setRecommendations] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  // Run algorithm tests on component mount
  useEffect(() => {
    testAlgorithms();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      console.log("Auth state changed:", currentUser ? `User ${currentUser.uid} logged in` : "No user logged in");
      if (currentUser) {
        setUser(currentUser);
      } else {
        setUser(null);
        setError("Please log in to view recommendations.");
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setRecommendations([]);
      setError("Authentication required to fetch recommendations.");
      return;
    }

    console.log("Setting up real-time listeners for user:", user.uid);

    // Set up real-time listeners for bucket list and visited places
    const bucketListRef = collection(db, "users", user.uid, "bucketList");
    const visitedPlacesRef = collection(db, "users", user.uid, "visitedPlaces");

    const unsubscribeBucketList = onSnapshot(bucketListRef, () => {
      console.log("Bucket list changed, refreshing recommendations");
      setRefreshTrigger(prev => prev + 1);
    });

    const unsubscribeVisitedPlaces = onSnapshot(visitedPlacesRef, () => {
      console.log("Visited places changed, refreshing recommendations");
      setRefreshTrigger(prev => prev + 1);
    });

    return () => {
      unsubscribeBucketList();
      unsubscribeVisitedPlaces();
    };
  }, [user]);

  useEffect(() => {
    const fetchRecommendations = async () => {
      if (!user) {
        setRecommendations([]);
        setError("Authentication required to fetch recommendations.");
        return;
      }

      try {
        console.log("Fetching recommendations for user:", user.uid);

        // Fetch current user's bucket list and visited places
        const bucketListRef = collection(db, "users", user.uid, "bucketList");
        const visitedPlacesRef = collection(db, "users", user.uid, "visitedPlaces");
        const bucketListSnapshot = await getDocs(bucketListRef);
        const visitedPlacesSnapshot = await getDocs(visitedPlacesRef);
        const userBucketList = bucketListSnapshot.docs.map(doc => ({ ...doc.data(), docId: doc.id }));
        const userVisitedPlaces = visitedPlacesSnapshot.docs.map(doc => ({ ...doc.data(), docId: doc.id }));
        const userPlaces = [...userBucketList, ...userVisitedPlaces].filter(p => p["Place ID"]);
        const userPlaceIds = new Set(userPlaces.map(p => p["Place ID"]));

        if (userPlaces.length === 0) {
          setError("Add places to your bucket list or mark places as visited to get recommendations.");
          setRecommendations([]);
          return;
        }
        
        console.log("User places:", userPlaces.length);

        // Fetch all places
        const placesSnapshot = await getDocs(collection(db, "places"));
        const allPlaces = placesSnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })).filter(p => p["Place ID"]);
        console.log("Total places fetched:", allPlaces.length);

        // Collaborative filtering: Try fetching other users' data
        let userSimilarities = [];
        try {
          const usersSnapshot = await getDocs(collection(db, "users"));
          console.log("Total users fetched:", usersSnapshot.docs.length);
          
          for (const userDoc of usersSnapshot.docs) {
            if (userDoc.id === user.uid) continue; // Skip current user
            try {
              const otherBucketListRef = collection(db, "users", userDoc.id, "bucketList");
              const otherVisitedPlacesRef = collection(db, "users", userDoc.id, "visitedPlaces");
              const otherBucketListSnapshot = await getDocs(otherBucketListRef);
              const otherVisitedPlacesSnapshot = await getDocs(otherVisitedPlacesRef);
              const otherUserPlaces = [
                ...otherBucketListSnapshot.docs.map(doc => ({ ...doc.data(), docId: doc.id })),
                ...otherVisitedPlacesSnapshot.docs.map(doc => ({ ...doc.data(), docId: doc.id })),
              ].filter(p => p["Place ID"]);
              
              if (otherUserPlaces.length > 0) {
                const similarity = calculateUserSimilarity(userPlaces, otherUserPlaces);
                if (similarity > 0) {
                  userSimilarities.push({ userId: userDoc.id, similarity, places: otherUserPlaces });
                  console.log(`Added similar user ${userDoc.id} with similarity ${similarity.toFixed(3)}`);
                }
              }
            } catch (err) {
              console.warn(`Failed to fetch data for user ${userDoc.id}: ${err.message}`);
            }
          }
          
          // Sort users by similarity (highest first)
          userSimilarities.sort((a, b) => b.similarity - a.similarity);
          console.log(`Found ${userSimilarities.length} similar users`);
          
        } catch (collabError) {
          console.warn("Collaborative filtering failed:", collabError.message);
          userSimilarities = []; // Fallback to content-based filtering
        }

        // Collaborative filtering: Score places from similar users
        const collabScores = {};
        userSimilarities.forEach(({ similarity, places }) => {
          places.forEach(place => {
            if (!userPlaceIds.has(place["Place ID"])) {
              collabScores[place["Place ID"]] = (collabScores[place["Place ID"]] || 0) + similarity;
            }
          });
        });
        
        console.log(`Collaborative scores calculated for ${Object.keys(collabScores).length} places`);

        // Content-based filtering: Score places based on similarity to user's places
        const contentScores = {};
        let contentMatches = 0;
        
        allPlaces.forEach(place => {
          if (!userPlaceIds.has(place["Place ID"])) {
            let maxSimilarity = 0;
            userPlaces.forEach(userPlace => {
              const similarity = calculateContentSimilarity(place, userPlace);
              if (similarity > maxSimilarity) maxSimilarity = similarity;
            });
            if (maxSimilarity > 0) {
              contentScores[place["Place ID"]] = maxSimilarity;
              contentMatches++;
            }
          }
        });
        
        console.log(`Content-based scores calculated for ${contentMatches} places`);

        // Combine scores (weight collaborative 0.6, content-based 0.4, or content-based only if collaborative failed)
        const combinedScores = {};
        let hybridMode = userSimilarities.length > 0;
        
        console.log("🔄 =========================");
        console.log("🔄 SCORE COMBINATION PROCESS");
        console.log("🔄 =========================");
        console.log(`🔄 Hybrid mode: ${hybridMode ? 'YES' : 'NO'}`);
        console.log(`🔄 Formula: ${hybridMode ? 'Final Score = (0.6 × Collaborative) + (0.4 × Content)' : 'Final Score = Content Score'}`);
        console.log("🔄 =========================");
        
        let calculationsLogged = 0;
        
        allPlaces.forEach(place => {
          if (!userPlaceIds.has(place["Place ID"])) {
            const collabScore = collabScores[place["Place ID"]] || 0;
            const contentScore = contentScores[place["Place ID"]] || 0;
            
            if (hybridMode) {
              const collaborativePart = 0.6 * collabScore;
              const contentPart = 0.4 * contentScore;
              const finalScore = collaborativePart + contentPart;
              combinedScores[place["Place ID"]] = finalScore;
              
              // Log calculation for places with non-zero scores (limit to first 5 for readability)
              if (finalScore > 0 && calculationsLogged < 5) {
                console.log(` Hybrid calculation for "${place.Name}" (ID: ${place["Place ID"]}):`);
                console.log(`    Collaborative Score: ${collabScore.toFixed(4)}`);
                console.log(`    Content Score: ${contentScore.toFixed(4)}`);
                console.log(`   Formula: (0.6 × ${collabScore.toFixed(4)}) + (0.4 × ${contentScore.toFixed(4)})`);
                console.log(`    Calculation: ${collaborativePart.toFixed(4)} + ${contentPart.toFixed(4)}`);
                console.log(`   Final Hybrid Score: ${finalScore.toFixed(4)}`);
                console.log(`   ---`);
                calculationsLogged++;
              }
            } else {
              combinedScores[place["Place ID"]] = contentScore;
              if (contentScore > 0 && calculationsLogged < 5) {
                console.log(`🏷️ Content-only score for "${place.Name}" (ID: ${place["Place ID"]}): ${contentScore.toFixed(4)}`);
                calculationsLogged++;
              }
            }
          }
        });
        
        console.log(`🔄 Score combination complete. Processed ${Object.keys(combinedScores).filter(id => combinedScores[id] > 0).length} places with scores > 0`);
        
        console.log("🎯 =========================");
        console.log("🎯 RECOMMENDATION ALGORITHM RESULTS");
        console.log("🎯 =========================");
        console.log(`📊 Using ${hybridMode ? 'hybrid (collaborative + content-based)' : 'content-based only'} recommendation approach`);
        console.log(`👥 Similar users found: ${userSimilarities.length}`);
        console.log(`🤝 Collaborative scores calculated for: ${Object.keys(collabScores).length} places`);
        console.log(`🏷️ Content-based scores calculated for: ${contentMatches} places`);

        // Sort and select top 6 recommendations
        const sortedRecommendations = allPlaces
          .filter(place => combinedScores[place["Place ID"]] && combinedScores[place["Place ID"]] > 0)
          .map(place => ({
            ...place,
            score: combinedScores[place["Place ID"]],
            collabScore: collabScores[place["Place ID"]] || 0,
            contentScore: contentScores[place["Place ID"]] || 0,
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, 6);

        console.log("");
        console.log("🏆 TOP RECOMMENDATIONS:");
        console.log("========================");
        sortedRecommendations.forEach((place, index) => {
          console.log(`${index + 1}. ${place.Name}`);
          console.log(`   📍 ${place.City} | 🏷️ ${place.Category}`);
          console.log(`   🎯 Total Score: ${place.score.toFixed(3)}`);
          console.log(`   🤝 Collaborative: ${place.collabScore.toFixed(3)}`);
          console.log(`   🏷️ Content-based: ${place.contentScore.toFixed(3)}`);
          console.log(`   ---`);
        });
        
        console.log(`✅ Final recommendations generated: ${sortedRecommendations.length}`);
        console.log("🎯 =========================");
        console.log("");
        
        console.log("Recommendations generated:", sortedRecommendations.length);
        setRecommendations(sortedRecommendations);
        setError(null);
      } catch (error) {
        console.error("Error fetching recommendations:", error.message, error.code);
        setError("Failed to load recommendations. Please try again.");
        setRecommendations([]);
      }
    };

    if (user) fetchRecommendations();
  }, [user, refreshTrigger]);

  const addToBucketList = async (place) => {
    if (!user) {
      alert("You must be logged in to add to your bucket list.");
      return;
    }

    try {
      const bucketListRef = collection(db, "users", user.uid, "bucketList");
      await addDoc(bucketListRef, {
        ...place,
        addedAt: new Date().toISOString(),
      });
      alert(`${place.Name} added to your bucket list!`);
      // Trigger recommendations refresh
      setRefreshTrigger(prev => prev + 1);
    } catch (error) {
      console.error("Error adding to bucket list:", error);
      alert("Failed to add to bucket list. Please try again.");
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="w-full max-w-4xl mt-8 bg-[#E9D5B4] rounded-3xl p-8 shadow-xl border-4 border-[#7A5C3E]">
      <h2 className="text-2xl font-bold text-[#7A5C3E] mb-6">🐾 Recommended Pet-Friendly Places</h2>
      
      {error ? (
        <p className="text-center text-[#4a2e1f] text-lg">{error}</p>
      ) : user ? (
        recommendations.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendations.map((place) => (
              <div
                key={place["Place ID"]}
                className="relative bg-white border border-[#cdb8a9] rounded-2xl p-5 shadow-sm hover:shadow-md transition"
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
                <p className="mt-2 text-[#8C6E56] text-sm">Category: {place.Category}</p>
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
        ) : (
          <p className="text-center text-[#4a2e1f] text-lg">
            Add some places to your bucket list or mark places as visited to get personalized recommendations!
          </p>
        )
      ) : (
        <p className="text-center text-[#4a2e1f] text-lg">
          Please log in to view personalized recommendations.
        </p>
      )}
    </div>
  );
};

export default Recommendations;