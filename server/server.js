const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const admin = require('firebase-admin');
const { OpenAI } = require('openai'); // Correct import for v4
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5175;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:5174'], // Your frontend origins
}));
app.use(bodyParser.json());

// Initialize Firebase Admin
const serviceAccount = require('./serviceAccountKey.json');
admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});
const db = admin.firestore();

// 🔐 Firebase token verification middleware
async function authenticateToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Unauthorized: No token provided" });
  }

  const idToken = authHeader.split("Bearer ")[1];

  try {
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error("Firebase ID token error:", error);
    return res.status(401).json({ error: "Unauthorized: Invalid token" });
  }
}

// 🔐 Optional token verification endpoint
app.post('/verifyToken', async (req, res) => {
  const { token } = req.body;
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    res.status(200).json({ uid: decoded.uid });
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
});

// 📝 Enhanced Signup endpoint with role-based registration
app.post('/signup', async (req, res) => {
  const { 
    uid, 
    name, 
    email, 
    phone, 
    interests, 
    role,
    vehicleModel,
    vehicleColor,
    vehicleNumber,
    vehicleType
  } = req.body;

  try {
    const userData = {
      name,
      email,
      phone,
      interests,
      role: role || 'customer',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };

    // Add vehicle information for drivers
    if (role === 'driver') {
      userData.vehicleModel = vehicleModel;
      userData.vehicleColor = vehicleColor;
      userData.vehicleNumber = vehicleNumber;
      userData.vehicleType = vehicleType;
      userData.driverStatus = 'pending_approval';
      userData.isApproved = false;
    }

    await db.collection('users').doc(uid).set(userData);
    
    const message = role === 'driver' 
      ? 'Driver registered successfully! Your account is pending approval.'
      : 'User registered successfully';
      
    res.status(200).json({ message, role });
  } catch (error) {
    console.error('Firestore error:', error);
    res.status(500).json({ error: 'Failed to register user' });
  }
});

// 🔐 Get user role endpoint
app.get('/user/:uid/role', async (req, res) => {
  const { uid } = req.params;
  
  try {
    const userDoc = await db.collection('users').doc(uid).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    
    const userData = userDoc.data();
    res.status(200).json({ 
      role: userData.role || 'customer',
      isApproved: userData.isApproved || false,
      driverStatus: userData.driverStatus || null
    });
  } catch (error) {
    console.error('Error fetching user role:', error);
    res.status(500).json({ error: 'Failed to fetch user role' });
  }
});

// 👨‍💼 Admin endpoint to approve drivers
app.post('/admin/approve-driver/:uid', authenticateToken, async (req, res) => {
  const { uid } = req.params;
  
  try {
    await db.collection('users').doc(uid).update({
      isApproved: true,
      driverStatus: 'approved',
      approvedAt: new Date().toISOString()
    });
    
    res.status(200).json({ message: 'Driver approved successfully' });
  } catch (error) {
    console.error('Error approving driver:', error);
    res.status(500).json({ error: 'Failed to approve driver' });
  }
});

// 👨‍💼 Admin endpoint to decline drivers
app.post('/admin/decline-driver/:uid', authenticateToken, async (req, res) => {
  const { uid } = req.params;
  
  try {
    await db.collection('users').doc(uid).update({
      isApproved: false,
      driverStatus: 'declined',
      declinedAt: new Date().toISOString()
    });
    
    res.status(200).json({ message: 'Driver application declined' });
  } catch (error) {
    console.error('Error declining driver:', error);
    res.status(500).json({ error: 'Failed to decline driver' });
  }
});

// 📋 Get pending drivers for admin
app.get('/admin/pending-drivers', authenticateToken, async (req, res) => {
  try {
    const driversSnapshot = await db.collection('users')
      .where('role', '==', 'driver')
      .where('driverStatus', '==', 'pending_approval')
      .get();
    
    const pendingDrivers = [];
    driversSnapshot.forEach(doc => {
      pendingDrivers.push({
        uid: doc.id,
        ...doc.data()
      });
    });
    
    res.status(200).json({ pendingDrivers });
  } catch (error) {
    console.error('Error fetching pending drivers:', error);
    res.status(500).json({ error: 'Failed to fetch pending drivers' });
  }
});

// 🚗 Get driver trip requests (mock endpoint for now)
app.get('/driver/trip-requests/:driverId', authenticateToken, async (req, res) => {
  const { driverId } = req.params;
  
  try {
    // For now, return mock data. In a real app, you'd query a trips collection
    const mockTripRequests = [
      {
        id: '1',
        customerName: 'John Doe',
        customerPhone: '+94777123456',
        petName: 'Buddy',
        petType: 'Dog',
        pickup: 'Colombo 03',
        destination: 'Dehiwala Beach',
        requestTime: new Date().toISOString(),
        status: 'pending',
        estimatedFare: 1500,
        distance: '8.5 km',
        specialInstructions: 'Dog is nervous around loud noises'
      },
      {
        id: '2',
        customerName: 'Jane Smith',
        customerPhone: '+94777987654',
        petName: 'Whiskers',
        petType: 'Cat',
        pickup: 'Nugegoda',
        destination: 'Animal Hospital, Boralesgamuwa',
        requestTime: new Date(Date.now() - 3600000).toISOString(),
        status: 'pending',
        estimatedFare: 800,
        distance: '4.2 km',
        specialInstructions: 'Emergency vet visit - please hurry'
      }
    ];
    
    res.status(200).json({ tripRequests: mockTripRequests });
  } catch (error) {
    console.error('Error fetching trip requests:', error);
    res.status(500).json({ error: 'Failed to fetch trip requests' });
  }
});

// 🤖 OpenAI Chat endpoint
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

app.post('/chat', async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [{ role: 'user', content: message }]
    });

    const reply = completion.choices[0].message.content;
    res.status(200).json({ reply });
  } catch (error) {
    console.error('OpenAI API error:', error);
    res.status(500).json({ error: 'Failed to get AI response' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
