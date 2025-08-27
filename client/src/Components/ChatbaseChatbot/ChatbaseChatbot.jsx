import React, { useEffect, useState } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../../firebase';

const ChatbaseChatbot = () => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
   
    if (!user || isLoading) {
      return;
    }
    // Check if Chatbase is already loaded to avoid duplicate loading
    if (window.chatbase && window.chatbase("getState") === "initialized") {
      return;
    }

    // Chatbase initialization script - exact implementation from Chatbase (fixed for strict mode)
    const initializeChatbase = () => {
      if(!window.chatbase||window.chatbase("getState")!=="initialized"){
        window.chatbase=(...args)=>{
          if(!window.chatbase.q){window.chatbase.q=[]}
          window.chatbase.q.push(args)
        };
        window.chatbase=new Proxy(window.chatbase,{
          get(target,prop){
            if(prop==="q"){return target.q}
            return(...args)=>target(prop,...args)
          }
        })
      }
      const onLoad=function(){
        const script=document.createElement("script");
        script.src="https://www.chatbase.co/embed.min.js";
        script.id="uzklbw9Obfhkb9KtKJuJ2";
        script.domain="www.chatbase.co";
        document.body.appendChild(script)
      };
      if(document.readyState==="complete"){
        onLoad()
      }else{
        window.addEventListener("load",onLoad)
      }
    };

    initializeChatbase();

    // Cleanup function to prevent memory leaks
    return () => {
      // Remove the script when component unmounts
      const existingScript = document.getElementById("uzklbw9Obfhkb9KtKJuJ2");
      if (existingScript) {
        existingScript.remove();
      }
    };
  }, [user, isLoading]);

  // Don't render chatbot if user is not authenticated
  if (isLoading) {
    return null; // Loading state - don't show anything
  }

  if (!user) {
    return (
      <div className="fixed bottom-5 right-5 z-50">
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg shadow-lg max-w-xs">
          <div className="flex items-center">
            <span className="text-xl mr-2">🔒</span>
            <div>
              <p className="font-bold text-sm">Login Required</p>
              <p className="text-xs">Please log in to use the AI chatbot</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="chatbase-container">
      {/* The chatbot will automatically appear as a floating button */}
      {/* No additional UI needed - Chatbase handles everything */}
    </div>
  );
};

export default ChatbaseChatbot;
