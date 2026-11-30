"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, X, Send, Minimize2, Maximize2, Loader2 } from "lucide-react";
import axios from "axios";

interface Message {
  type: "user" | "assistant";
  content: string;
  timestamp: Date;
  userId?: string;
}

// Update the formatting function
const formatMessage = (content: string) => {
  // Update regex to match Pinata IPFS URLs
  const videoUrlMatch = content.match(/(https?:\/\/.*?\.mypinata\.cloud\/ipfs\/[a-zA-Z0-9]+)/);
  if (videoUrlMatch) {
    const [beforeVideo, afterVideo] = content.split(videoUrlMatch[0]);
    return (
      <>
        {beforeVideo && <span>{beforeVideo}</span>}
        <div className="my-2 rounded-lg overflow-hidden">
          <video 
            controls 
            className="w-full max-w-full rounded-lg"
            style={{ maxHeight: '200px' }}
          >
            <source src={videoUrlMatch[0]} type="video/mp4" />
            Your browser does not support the video tag.
          </video>
        </div>
        {afterVideo && <span>{afterVideo}</span>}
      </>
    );
  }

  // Existing formatting logic for non-video content
  const sections = content.split(/(\d+\.\s)/);
  
  return sections.map((section, index) => {
    if (/^\d+\.\s$/.test(section)) {
      return (
        <span key={index} className="font-bold block mt-2">
          {section}
        </span>
      );
    }

    const parts = section.split(/(\*\*.*?\*\*)/g);
    
    return (
      <span key={index}>
        {parts.map((part, partIndex) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <span key={partIndex} className="font-semibold">
                {part.slice(2, -2)}
              </span>
            );
          }
          return <span key={partIndex}>{part.replace(/:/g, ': ')}</span>;
        })}
      </span>
    );
  });
};

export default function ChatPopup() {
  const [isOpen, setIsOpen] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>(() => crypto.randomUUID());
  const [userId, setUserId] = useState<string | null>(null);

  // Add useEffect to get user session on component mount
  useEffect(() => {
    const getUserSession = async () => {
      try {
        const response = await axios.get('/api/auth/session');
        if (response.data?.user?.id) {
          setUserId(response.data.user.id);
        }
      } catch (error) {
        console.error('Error fetching user session:', error);
      }
    };
    getUserSession();
  }, []);

  const [messages, setMessages] = useState<Message[]>([
    {
      type: "assistant",
      content: "👋 Hi! How can I help you learn more about our family legacy platform?",
      timestamp: new Date(),
    },
  ]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Update useEffect for auto-sending initial messages
  useEffect(() => {
    const timer = setTimeout(() => {
      setMessages(prev => [...prev, 
        {
          type: "assistant",
          content: "Hey guys! We are in Phase 1, which allows you to build your family tree. Remember: **The best time to plant a tree was 20 years ago. The second best time is now.** Let's start preserving your family legacy!",
          timestamp: new Date()
        },
        {
          type: "assistant",
          content: "Here's a quick tutorial on how to invite family members to your tree: https://red-broken-ferret-951.mypinata.cloud/ipfs/bafybeihnpcztlwb4os4pxu7dwwjzssuzhbghlfgdnds3pvwgxfzdduaai4 \n\n Watch this short video to learn the simple steps to grow your family tree together! 🌳",
          timestamp: new Date()
        }
      ]);
    }, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleSendMessage = async () => {
    if (!message.trim() || isLoading) return;

    // Add user message with userId if available
    const userMessage = {
      type: "user" as const,
      content: message,
      timestamp: new Date(),
      userId: userId || undefined,
    };
    setMessages((prev) => [...prev, userMessage]);
    setMessage("");
    setIsLoading(true);

    try {
      // Call our API with all messages for context and session ID
      const response = await axios.post("/api/chat", {
        messages: [...messages, userMessage],
        sessionId,
        userId,
        isGuest: !userId,
        metadata: {
          userAgent: navigator.userAgent,
          timestamp: new Date().toISOString(),
          platform: 'web',
        }
      });

      if (response.data.success) {
        setMessages((prev) => [
          ...prev,
          {
            type: "assistant",
            content: response.data.message,
            timestamp: new Date(),
            userId: userId || undefined,
          },
        ]);
      } else {
        throw new Error(
          response.data.message || response.data.error || "AI provider not configured"
        );
      }
    } catch (error) {
      console.error("Chat error:", error);
      const notice =
        error instanceof Error && error.message
          ? error.message
          : "I apologize, but I'm having trouble responding right now. Please try again later.";
      setMessages((prev) => [
        ...prev,
        {
          type: "assistant",
          content: notice,
          timestamp: new Date(),
          userId: userId || undefined,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Chat Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="fixed bottom-6 right-6 z-50"
        onClick={() => setIsOpen(true)}
        style={{ display: isOpen ? "none" : "block" }}
      >
        <div
          className="flex items-center justify-center w-14 h-14 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 relative overflow-hidden group"
          style={{
            background: "linear-gradient(135deg, rgba(88, 82, 245, 0.95), rgba(123, 97, 255, 0.95))",
          }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),transparent_60%)]" />
          <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
          <MessageSquare className="w-6 h-6 text-white relative z-10" />
        </div>
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ 
              opacity: 1,
              y: 0,
              scale: 1,
              height: isMinimized ? "auto" : "600px"
            }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-6 right-6 w-96 bg-white rounded-2xl shadow-xl z-50 overflow-hidden border border-gray-100"
            style={{ maxHeight: "80vh" }}
          >
            {/* Header */}
            <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Legacy Assistant</h3>
                    <p className="text-xs text-gray-500">Always here to help</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsMinimized(!isMinimized)}
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    {isMinimized ? (
                      <Maximize2 className="w-4 h-4 text-gray-500" />
                    ) : (
                      <Minimize2 className="w-4 h-4 text-gray-500" />
                    )}
                  </button>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <X className="w-4 h-4 text-gray-500" />
                  </button>
                </div>
              </div>
            </div>

            {!isMinimized && (
              <>
                {/* Messages */}
                <div className="p-4 space-y-4 overflow-y-auto h-[calc(100%-140px)]">
                  {messages.map((msg, index) => (
                    <div
                      key={index}
                      className={`flex ${
                        msg.type === "user" ? "justify-end" : "justify-start"
                      }`}
                    >
                      <div
                        className={`max-w-[80%] p-3 rounded-2xl ${
                          msg.type === "user"
                            ? "bg-indigo-600 text-white"
                            : "bg-gray-100 text-gray-900"
                        }`}
                      >
                        <div className="text-sm">
                          {msg.type === "assistant" 
                            ? formatMessage(msg.content)
                            : msg.content}
                        </div>
                        <p className="text-xs mt-1 opacity-70">
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className="flex justify-start">
                      <div className="bg-gray-100 p-3 rounded-2xl flex items-center gap-2">
                        <Loader2 className="w-4 h-4 animate-spin text-gray-500" />
                        <span className="text-sm text-gray-500">Thinking...</span>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="p-4 border-t border-gray-100 bg-white">
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                      placeholder="Type your message..."
                      className="flex-1 p-2 rounded-xl border border-gray-200 focus:outline-none focus:border-indigo-500 text-sm"
                      disabled={isLoading}
                    />
                    <button
                      onClick={handleSendMessage}
                      disabled={isLoading}
                      className={`p-2 rounded-xl ${
                        isLoading
                          ? "bg-gray-300 cursor-not-allowed"
                          : "bg-indigo-600 hover:bg-indigo-700"
                      } text-white transition-colors`}
                    >
                      {isLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
} 