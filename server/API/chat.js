// server/API/chat.js
// Using Hugging Face Inference API (Free Alternative to OpenAI)

async function chatHandler(req, res) {
  if (req.method !== 'POST') return res.status(405).end();

  const { message } = req.body;

  try {
    // Option 1: Hugging Face Inference API (Free)
    const response = await fetch(
      "https://api-inference.huggingface.co/models/microsoft/DialoGPT-medium",
      {
        headers: {
          Authorization: `Bearer ${process.env.HUGGING_FACE_API_KEY || ''}`, // Optional - works without key but with rate limits
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          inputs: {
            past_user_inputs: [],
            generated_responses: [],
            text: message
          },
          parameters: {
            temperature: 0.7,
            max_length: 150
          }
        }),
      }
    );

    if (!response.ok) {
      throw new Error(`Hugging Face API error: ${response.statusText}`);
    }

    const result = await response.json();
    
    // Extract the response text
    let reply = "I'm sorry, I couldn't understand that. Could you please rephrase?";
    
    if (result.generated_text) {
      reply = result.generated_text;
    } else if (result.conversation && result.conversation.generated_responses && result.conversation.generated_responses.length > 0) {
      reply = result.conversation.generated_responses[result.conversation.generated_responses.length - 1];
    }

    // Add context for pet travel if the response seems generic
    if (message.toLowerCase().includes('pet') || message.toLowerCase().includes('travel') || message.toLowerCase().includes('dog') || message.toLowerCase().includes('cat')) {
      reply = enhancePetTravelResponse(reply, message);
    }

    res.status(200).json({ reply });
  } catch (error) {
    console.error("Chatbot API Error:", error);
    
    // Fallback to rule-based responses
    const fallbackReply = getFallbackResponse(message);
    res.status(200).json({ reply: fallbackReply });
  }
}

// Enhanced responses for pet travel
function enhancePetTravelResponse(reply, userMessage) {
  const petKeywords = {
    'hotel': 'I can help you find pet-friendly hotels! Check out our recommendations section for places that welcome furry friends.',
    'restaurant': 'Looking for pet-friendly dining? Many cafes in Sri Lanka welcome pets in outdoor seating areas.',
    'travel': 'Traveling with pets requires planning! Make sure to check pet policies, bring health certificates, and pack essentials.',
    'emergency': '🚨 For pet emergencies, contact the nearest veterinary clinic immediately. Always keep emergency contacts handy while traveling.',
    'food': 'When traveling, stick to your pet\'s regular food to avoid stomach issues. Many pet-friendly hotels can store pet food safely.',
    'beach': 'Beach trips with pets can be fun! Make sure the beach allows pets, bring fresh water, and protect their paws from hot sand.'
  };

  const lowerMessage = userMessage.toLowerCase();
  for (const [keyword, response] of Object.entries(petKeywords)) {
    if (lowerMessage.includes(keyword)) {
      return `${reply}\n\n💡 Travel Tip: ${response}`;
    }
  }
  
  return reply;
}

// Fallback rule-based responses
function getFallbackResponse(message) {
  const lowerMessage = message.toLowerCase();
  
  // Pet travel specific responses
  if (lowerMessage.includes('hello') || lowerMessage.includes('hi')) {
    return "Hello! 🐾 I'm your pet travel assistant. I can help you find pet-friendly places in Sri Lanka and answer travel questions!";
  }
  
  if (lowerMessage.includes('pet-friendly') || lowerMessage.includes('pet friendly')) {
    return "Great! I can help you find pet-friendly accommodations, restaurants, and attractions. Check out our recommendations section or ask me about specific locations!";
  }
  
  if (lowerMessage.includes('hotel') || lowerMessage.includes('accommodation')) {
    return "🏨 For pet-friendly hotels, I recommend checking our curated list! Popular options include Fox Kandy Resort, Elephant Eye Hotel, and many boutique villas that welcome pets.";
  }
  
  if (lowerMessage.includes('restaurant') || lowerMessage.includes('cafe') || lowerMessage.includes('dining')) {
    return "🍽️ Many cafes and restaurants in Sri Lanka offer pet-friendly outdoor seating! Popular spots include Cafe Kumbuk in Colombo and various beachside restaurants.";
  }
  
  if (lowerMessage.includes('emergency') || lowerMessage.includes('vet') || lowerMessage.includes('doctor')) {
    return "🚨 For pet emergencies, contact the nearest veterinary clinic immediately. In major cities like Colombo and Kandy, there are 24/7 vet services available.";
  }
  
  if (lowerMessage.includes('beach')) {
    return "🏖️ Sri Lanka has several pet-friendly beaches! Make sure to bring fresh water, provide shade, and check local regulations. Some beaches require pets to be leashed.";
  }
  
  if (lowerMessage.includes('travel tips') || lowerMessage.includes('advice')) {
    return "✈️ Here are key pet travel tips:\n• Bring health certificates\n• Pack familiar food and toys\n• Research pet policies beforehand\n• Keep emergency contacts handy\n• Plan regular breaks for your pet";
  }
  
  return "I'm here to help with your pet travel questions! Ask me about pet-friendly hotels, restaurants, travel tips, or any other questions about traveling with your furry friend in Sri Lanka. 🐾";
}

module.exports = chatHandler;
