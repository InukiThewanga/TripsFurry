import React, { useState, useRef, useEffect } from "react";

const ClientSideChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    { role: "assistant", content: "Hello! 🐾 I'm your pet travel assistant. How can I help you today?" }
  ]);
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const toggleChat = () => setIsOpen((prev) => !prev);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  // Rule-based chatbot responses
  const generateResponse = (userInput) => {
    const input = userInput.toLowerCase();
    
    // Greetings
    if (input.includes('hello') || input.includes('hi') || input.includes('hey')) {
      return "Hello! 🐾 I'm here to help you plan your pet-friendly adventures in Sri Lanka. What would you like to know?";
    }
    
    // Pet-friendly places
    if (input.includes('pet-friendly') || input.includes('pet friendly')) {
      return "Great question! Sri Lanka has many pet-friendly places:\n\n🏨 Hotels: Fox Kandy Resort, Elephant Eye Hotel\n🍽️ Cafes: Cafe Kumbuk, Peppermint Cafe\n🏖️ Beaches: Many southern coast beaches welcome pets\n\nWould you like specific recommendations for any category?";
    }
    
    // Hotels & Accommodation
    if (input.includes('hotel') || input.includes('accommodation') || input.includes('stay')) {
      return "🏨 Here are some top pet-friendly hotels in Sri Lanka:\n\n• Fox Kandy Resort - Luxury with pet amenities\n• Elephant Eye Hotel - Great for wildlife lovers\n• Various beach villas in Galle/Mirissa\n• Boutique hotels in Colombo\n\nMost charge a small pet fee. Always confirm pet policy when booking!";
    }
    
    // Restaurants & Cafes
    if (input.includes('restaurant') || input.includes('cafe') || input.includes('food') || input.includes('dining')) {
      return "🍽️ Pet-friendly dining options:\n\n• Cafe Kumbuk (Colombo) - Outdoor seating\n• Peppermint Cafe - 24/7 garden cafe\n• Many beachside restaurants\n• Hotel restaurants typically allow pets\n\nMost places allow pets in outdoor areas. Always ask before seating!";
    }
    
    // Travel tips
    if (input.includes('tips') || input.includes('advice') || input.includes('travel')) {
      return "✈️ Essential pet travel tips for Sri Lanka:\n\n📋 Before traveling:\n• Health certificate from vet\n• Vaccination records\n• Pet insurance\n\n🧳 Packing essentials:\n• Familiar food & treats\n• Toys & comfort items\n• Leash & collar with ID\n• First aid kit\n\n🌡️ Climate considerations:\n• Bring cooling mats for hot weather\n• Fresh water always\n• Avoid midday heat";
    }
    
    // Beaches
    if (input.includes('beach') || input.includes('sea') || input.includes('coast')) {
      return "🏖️ Pet-friendly beaches in Sri Lanka:\n\n• Mirissa Beach - Very pet-friendly\n• Unawatuna - Some areas allow pets\n• Negombo Beach - Early morning/evening\n• Tangalle - Wide open spaces\n\n⚠️ Beach safety:\n• Fresh water for drinking\n• Shade protection\n• Check for strong currents\n• Clean up after your pet";
    }
    
    // Emergency
    if (input.includes('emergency') || input.includes('vet') || input.includes('doctor') || input.includes('sick')) {
      return "🚨 Pet emergency information:\n\n🏥 Major vet clinics:\n• Colombo: Several 24/7 services\n• Kandy: University vet hospital\n• Galle: Private vet clinics\n\n📞 Emergency steps:\n1. Contact nearest vet immediately\n2. Keep pet calm and comfortable\n3. Have insurance/payment ready\n4. Note symptoms clearly\n\nAlways research vet locations before traveling!";
    }
    
    // Transportation
    if (input.includes('transport') || input.includes('car') || input.includes('bus') || input.includes('train')) {
      return "🚗 Transportation with pets:\n\n🚌 Public transport:\n• Limited pet-friendly options\n• Private car recommended\n\n🚗 Car travel:\n• Pet seat belts/carriers\n• Regular stops for exercise\n• Air conditioning important\n• Never leave pet in hot car\n\n✈️ Domestic flights:\n• Check airline pet policies\n• Carrier size restrictions\n• Health certificates required";
    }
    
    // Weather
    if (input.includes('weather') || input.includes('climate') || input.includes('hot') || input.includes('rain')) {
      return "🌡️ Sri Lanka climate for pets:\n\n☀️ Hot season (Mar-May):\n• Early morning/evening walks\n• Cooling mats essential\n• Lots of fresh water\n• Avoid midday activities\n\n🌧️ Rainy season (May-Sep/Oct-Jan):\n• Waterproof gear\n• Indoor activities\n• Dry towels ready\n• Watch for flooding in low areas\n\n🌤️ Best time: December-February (cooler)";
    }
    
    // Activities
    if (input.includes('activity') || input.includes('fun') || input.includes('park') || input.includes('walk')) {
      return "🎾 Pet-friendly activities:\n\n🏞️ Parks & nature:\n• Viharamahadevi Park (Colombo)\n• Galle Fort walks\n• Nature trails in hill country\n• Beach walks\n\n🏛️ Sightseeing:\n• Many outdoor attractions\n• Temple grounds (check rules)\n• Botanical gardens\n• Lighthouse visits\n\n💡 Always carry water and waste bags!";
    }
    
    // Costs
    if (input.includes('cost') || input.includes('price') || input.includes('expensive') || input.includes('budget')) {
      return "💰 Pet travel costs in Sri Lanka:\n\n🏨 Hotel pet fees: Rs. 1,000-3,000/night\n🍽️ Pet-friendly dining: Similar to regular prices\n🚗 Private transport: Rs. 15-25/km\n🏥 Vet consultation: Rs. 2,000-5,000\n\n💡 Budget tips:\n• Book pet-friendly places in advance\n• Bring own pet food\n• Pack first aid supplies\n• Consider pet insurance";
    }
    
    // Thanks/goodbye
    if (input.includes('thank') || input.includes('bye') || input.includes('goodbye')) {
      return "You're welcome! 🐾 Have a wonderful trip with your furry friend! Feel free to ask if you have more questions. Safe travels! ✈️";
    }
    
    // Default response
    return "I'd be happy to help! I can provide information about:\n\n🏨 Pet-friendly hotels\n🍽️ Restaurants & cafes\n🏖️ Beaches & activities\n✈️ Travel tips\n🚨 Emergency info\n💰 Costs & budgeting\n\nWhat would you like to know more about?";
  };

  const handleSend = async () => {
    const trimmedInput = input.trim();
    if (!trimmedInput || loading) return;

    const userMessage = { role: "user", content: trimmedInput };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setLoading(true);

    // Simulate typing delay for better UX
    setTimeout(() => {
      const botReply = { role: "assistant", content: generateResponse(trimmedInput) };
      setMessages((prev) => [...prev, botReply]);
      setLoading(false);
    }, 1000);
  };

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {/* Chat Toggle Button */}
      <button
        onClick={toggleChat}
        className="bg-[#8C6E56] text-white p-3 rounded-full shadow-lg hover:bg-[#4a2e1f] transition-colors animate-pulse"
        aria-label="Toggle Chat"
      >
        🐾
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="w-80 h-[500px] bg-white border border-gray-300 rounded-xl shadow-lg p-4 mt-2 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-[#4a2e1f]">
              🐾 Pet Travel Assistant
            </h2>
            <button 
              onClick={toggleChat}
              className="text-gray-500 hover:text-gray-700 text-xl"
            >
              ×
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-3 mb-3 pr-2">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg max-w-[85%] ${
                  msg.role === "user"
                    ? "bg-[#8C6E56] text-white ml-auto"
                    : "bg-[#f4f1ec] text-[#4a2e1f] mr-auto border border-[#e5dcd3]"
                }`}
              >
                <div className="whitespace-pre-line text-sm">
                  {msg.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-2 text-gray-500 italic mr-auto">
                <div className="animate-bounce">●</div>
                <div className="animate-bounce" style={{animationDelay: '0.1s'}}>●</div>
                <div className="animate-bounce" style={{animationDelay: '0.2s'}}>●</div>
                <span className="ml-2">Typing...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
          
          <div className="flex gap-2">
            <input
              ref={inputRef}
              className="flex-1 border border-gray-300 p-2 rounded-lg text-sm focus:outline-none focus:border-[#8C6E56]"
              placeholder="Ask about pet travel..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={loading}
              aria-label="Chat input"
            />
            <button
              onClick={handleSend}
              className={`px-4 py-2 rounded-lg text-white text-sm transition-colors ${
                loading || !input.trim()
                  ? "bg-gray-400 cursor-not-allowed" 
                  : "bg-[#8C6E56] hover:bg-[#4a2e1f]"
              }`}
              disabled={loading || !input.trim()}
              aria-label="Send message"
            >
              Send
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ClientSideChatBot;
