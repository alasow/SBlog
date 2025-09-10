"use client";

import { useEffect, useState } from "react";
import { Bot } from "lucide-react";

const storyText = `
👋 Hello and welcome to **Sarmad Blog**!  
📚 This is a place where knowledge is shared in simple and visual ways.  
🌍 Our mission is to make learning easier, like Khan Academy or TutorialsPoint — but with our own unique touch.  
✨ Dive in, explore lessons, and enjoy your learning journey with us!
`;

export default function AIBotStorySingle() {
  const [displayedText, setDisplayedText] = useState("");
  const [isTyping, setIsTyping] = useState(true);

  useEffect(() => {
    let i = 0;
    const typing = setInterval(() => {
      setDisplayedText(storyText.slice(0, i));
      i++;
      if (i > storyText.length) {
        clearInterval(typing);
        setIsTyping(false);
      }
    }, 30);

    return () => clearInterval(typing);
  }, []);

  return (
    <div className="flex items-start gap-3 bg-blue-50 p-4 rounded-2xl shadow-md mt-6 w-fit max-w-xl">
      {/* Bot Avatar (left side) */}
      <div className="w-12 h-12 flex items-center justify-center bg-blue-200 rounded-full">
        <Bot className="text-blue-700" size={28} />
      </div>

      {/* Chat Bubble */}
      <div className="bg-white px-4 py-3 rounded-xl shadow-sm text-blue-900 font-medium whitespace-pre-line w-full">
        {/* Bot Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-2 mb-2">
          <div>
            <h4 className="font-semibold text-blue-700">Sarmad Bot</h4>
            <p className="text-xs text-gray-500">Your learning companion 🤖</p>
          </div>
        </div>

        {/* Typing Text */}
        <div
          dangerouslySetInnerHTML={{ __html: displayedText }}
        />

        {/* Cursor */}
        {isTyping && <span className="animate-pulse text-blue-700 ml-1">|</span>}
      </div>
    </div>
  );
}
