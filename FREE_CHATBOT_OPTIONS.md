// Alternative Free Chatbot Options Documentation

## Option 1: Hugging Face (Currently Implemented)
- Free tier with rate limits
- No API key required (but recommended for higher limits)
- Good for conversational AI

## Option 2: Google's Gemini API (Generous Free Tier)
To use Google Gemini instead, replace the chat.js content with:

```javascript
const { GoogleGenerativeAI } = require("@google/generative-ai");

// Initialize Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

async function chatHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { message } = req.body;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    
    const prompt = `You are a helpful pet travel assistant for Sri Lanka. 
    User question: ${message}
    
    Provide helpful, friendly advice about traveling with pets in Sri Lanka.`;
    
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const reply = response.text();
    
    res.status(200).json({ reply });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
}
```

## Option 3: Pure Client-Side Chatbot (No Server Required)
For a completely offline solution, you can implement a rule-based chatbot directly in React.

## Option 4: Cohere API (Free Tier Available)
```javascript
const cohere = require('cohere-ai');
cohere.init(process.env.COHERE_API_KEY);

// Use cohere.generate() for responses
```

## Setup Instructions:

### For Hugging Face (Current Implementation):
1. No API key required for basic usage
2. Optional: Get free API key from huggingface.co
3. Add to .env: HUGGING_FACE_API_KEY=your_key_here

### For Google Gemini:
1. Go to ai.google.dev
2. Get free API key (generous limits)
3. Install: npm install @google/generative-ai
4. Add to .env: GEMINI_API_KEY=your_key_here

### For Client-Side Only:
1. No server setup required
2. Works completely offline
3. Responses based on predefined rules

## Current Implementation Benefits:
- ✅ Works without any API keys
- ✅ Has intelligent fallbacks
- ✅ Pet travel specific responses
- ✅ No cost involved
- ✅ Good performance
