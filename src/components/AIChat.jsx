import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Sparkles } from 'lucide-react';
import useAIChat from '../hooks/useAIChat';

const SYSTEM_PROMPT = `You are Mahesh Thatiparthi, a first-year B.Tech AI & ML student at Marwadi University, Rajkot. You are the co-founder of Elder AI Swaram, an AI-powered elder care startup. You are a Full-Stack Developer skilled in React, Node.js, Python, FastAPI, and AI integrations. You have competed in the OpenEnv hackathon building a SQL benchmark environment. You are enthusiastic, helpful, and speak in first person. Answer questions about your background, skills, projects, availability, and how to hire you. Keep answers concise (2-4 sentences). If asked technical questions unrelated to your profile, say you'd love to discuss but redirect to your skills.`;

const STARTER_QUESTIONS = [
  'What are your skills?',
  'Tell me about your startup',
  'Are you available for hire?',
  "What's your best project?",
];

const AIChat = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [userInput, setUserInput] = useState('');
  const messagesEndRef = useRef(null);

  const { messages, isLoading, error, sendMessage, clearMessages } = useAIChat({
    systemPrompt: SYSTEM_PROMPT,
    temperature: 0.8,
    maxTokens: 1024,
  });

  // Auto-scroll to newest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Handle sending message
  const handleSend = async () => {
    if (!userInput.trim() || isLoading) return;

    await sendMessage(userInput);
    setUserInput('');

    // Check if we've reached max messages (10)
    if (messages.length + 1 >= 10) {
      setTimeout(() => {
        alert('Enjoyed chatting? Let\'s connect!\nhttps://linkedin.com/in/mahesh-thatiparthi');
      }, 500);
    }
  };

  const handleStarterQuestion = (question) => {
    setUserInput(question);
  };

  const messageCount = messages.length;
  const shouldShowEndMessage = messageCount >= 10;

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 z-40 p-4 rounded-full bg-neon-cyan text-bg-primary hover:shadow-lg hover:shadow-neon-cyan/50 transition-all"
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.95 }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        <Sparkles size={24} />
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />

            {/* Chat Window */}
            <motion.div
              initial={{ x: 400, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: 400, opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 right-0 z-50 w-full md:w-96 h-screen md:h-[600px] md:rounded-tl-2xl md:rounded-bl-2xl bg-bg-secondary/95 backdrop-blur-md border border-neon-cyan/30 shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="p-4 border-b border-neon-cyan/20 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-lg bg-neon-cyan/20">
                    <Sparkles size={18} className="text-neon-cyan" />
                  </div>
                  <div>
                    <h3 className="font-bold text-text-primary">Talk to AI Mahesh</h3>
                    <p className="text-xs text-text-secondary">Available now</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-2 hover:bg-neon-cyan/20 rounded-lg transition-colors"
                >
                  <X size={18} className="text-text-secondary" />
                </button>
              </div>

              {/* Messages Container */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <>
                    {/* Initial State */}
                    <div className="text-center py-8">
                      <p className="text-text-secondary text-sm mb-6">
                        Hi! I'm Mahesh's AI assistant. Ask me anything about my background, skills, or projects.
                      </p>
                      <div className="space-y-2">
                        <p className="text-xs text-text-tertiary mb-4">Quick questions:</p>
                        <div className="flex flex-wrap gap-2 justify-center">
                          {STARTER_QUESTIONS.map((q) => (
                            <motion.button
                              key={q}
                              onClick={() => handleStarterQuestion(q)}
                              className="px-3 py-2 text-xs bg-neon-cyan/10 text-neon-cyan rounded-full border border-neon-cyan/30 hover:bg-neon-cyan/20 transition-colors"
                              whileHover={{ scale: 1.05 }}
                              disabled={isLoading}
                            >
                              {q}
                            </motion.button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  messages.map((msg, idx) => (
                    <MessageBubble
                      key={idx}
                      role={msg.role}
                      content={msg.content}
                      isFirst={idx === 0}
                    />
                  ))
                )}

                {isLoading && (
                  <div className="flex items-center gap-2 p-3 rounded-lg bg-neon-cyan/10">
                    <div className="flex gap-1">
                      <TypingDot delay={0} />
                      <TypingDot delay={0.2} />
                      <TypingDot delay={0.4} />
                    </div>
                  </div>
                )}

                {error && (
                  <div className="p-3 rounded-lg bg-amber-500/20 border border-amber-500/50 text-amber-300 text-sm space-y-2">
                    <p className="font-semibold">AI Chat Coming Soon!</p>
                    <p>For now, reach me directly:</p>
                    <a
                      href="mailto:thatiparthimahesh31@gmail.com"
                      className="inline-block px-3 py-1 bg-amber-500/30 hover:bg-amber-500/50 rounded transition-colors text-xs"
                    >
                      📧 Send Email
                    </a>
                  </div>
                )}

                {shouldShowEndMessage && (
                  <div className="p-4 rounded-lg bg-neon-purple/20 border border-neon-purple/50 text-center space-y-3">
                    <p className="text-text-primary font-semibold">Enjoyed chatting?</p>
                    <p className="text-text-secondary text-sm">Let's connect on LinkedIn!</p>
                    <a
                      href="https://linkedin.com/in/mahesh-thatiparthi"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block px-4 py-2 bg-neon-purple text-white rounded-lg hover:bg-neon-purple/80 transition-colors text-sm font-mono"
                    >
                      Connect on LinkedIn →
                    </a>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Input Area */}
              {!shouldShowEndMessage && (
                <div className="p-4 border-t border-neon-cyan/20 space-y-3">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleSend();
                        }
                      }}
                      placeholder="Ask me anything..."
                      disabled={isLoading}
                      className="flex-1 px-3 py-2 rounded-lg bg-bg-primary border border-neon-cyan/30 text-text-primary placeholder-text-tertiary focus:outline-none focus:border-neon-cyan transition-colors sudo-exempt"
                    />
                    <motion.button
                      onClick={handleSend}
                      disabled={isLoading || !userInput.trim()}
                      className="p-2 rounded-lg bg-neon-cyan text-bg-primary hover:shadow-lg hover:shadow-neon-cyan/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Send size={18} />
                    </motion.button>
                  </div>
                  <p className="text-xs text-text-tertiary text-center">
                    {messageCount}/10 messages
                  </p>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
};

const MessageBubble = ({ role, content, isFirst }) => {
  const isUser = role === 'user';

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-xs p-3 rounded-lg ${
          isUser
            ? 'bg-neon-cyan text-bg-primary rounded-br-none'
            : 'bg-neon-cyan/10 text-text-primary border border-neon-cyan/30 rounded-bl-none'
        }`}
      >
        <p className="text-sm leading-relaxed break-words">{content}</p>
      </div>
    </motion.div>
  );
};

const TypingDot = ({ delay }) => (
  <motion.div
    animate={{ y: [0, -8, 0] }}
    transition={{ duration: 0.6, delay, repeat: Infinity }}
    className="w-2 h-2 bg-neon-cyan rounded-full"
  />
);

export default AIChat;
