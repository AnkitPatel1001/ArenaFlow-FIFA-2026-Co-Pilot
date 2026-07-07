import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Languages, Globe } from 'lucide-react';
import { AIEngine } from '../services/aiEngine';
import type { ChatMessage } from '../services/aiEngine';

export const FanAssistant: React.FC = () => {
  // Chat state
  const [chatLang, setChatLang] = useState<string>('en');
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "Hello! I am ArenaFlow, your AI Stadium Assistant for the FIFA World Cup 2026. I can help you with gate locations, transportation, accessibility ramps, restroom lines, food options, or tournament rules. Ask me anything!",
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Translation state
  const [sourceText, setSourceText] = useState<string>('');
  const [translatedText, setTranslatedText] = useState<string>('');
  const [sourceLang, setSourceLang] = useState<string>('en');
  const [targetLang, setTargetLang] = useState<string>('es');
  const [isTranslating, setIsTranslating] = useState<boolean>(false);

  // Auto scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  // Adjust welcome message based on language select
  const handleChatLangChange = async (lang: string) => {
    setChatLang(lang);
    setIsTyping(true);
    const welcome = await AIEngine.translateText(
      "Hello! I am ArenaFlow, your AI Stadium Assistant for the FIFA World Cup 2026. How can I help you today?",
      lang
    );
    setMessages([
      {
        id: `welcome-${lang}`,
        sender: 'ai',
        text: welcome,
        timestamp: new Date(),
        language: lang
      }
    ]);
    setIsTyping(false);
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim()) return;
    
    // Prevent sending overflow messages defensively
    const truncatedText = text.substring(0, 500);

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: 'user',
      text: truncatedText,
      timestamp: new Date()
    };

    // Keep history bounded to 50 entries to optimize DOM and memory footprint
    setMessages(prev => [...prev, userMsg].slice(-50));
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await AIEngine.askStadiumAssistant(truncatedText, chatLang);
      const aiMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: response,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, aiMsg].slice(-50));
    } catch (err) {
      console.error(err);
    } finally {
      setIsTyping(false);
    }
  };

  const handleTranslate = async () => {
    if (!sourceText.trim()) return;
    setIsTranslating(true);
    try {
      const result = await AIEngine.translateText(sourceText, targetLang);
      setTranslatedText(result);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  const suggestions = [
    { label: "📍 Near Gate Capacity?", query: "Which gate is closest and what is the wait time?" },
    { label: "♿ Wheelchair Access?", query: "Are there accessible ramps and elevators near Section 112?" },
    { label: "🍔 Halal & Vegan Food?", query: "Where can I find Halal and Vegan food options in the stadium?" },
    { label: "🚌 Commuting Info?", query: "What transit shuttles or trains are running back to town?" }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
      
      {/* Introduction Banner */}
      <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
        <Globe size={28} style={{ color: 'var(--color-ops)' }} />
        <div>
          <h2 style={{ fontSize: '22px', color: '#fff', fontFamily: 'var(--font-header)', fontWeight: 700 }}>
            GenAI Multilingual Assistant Hub
          </h2>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
            Communicate effortlessly with stadium staff and get real-time tournament details in your native language.
          </p>
        </div>
      </div>

      <div className="flex-row">
        {/* Chat Assistant Panel */}
        <div className="flex-col-7">
          <div className="chat-container">
            <div className="chat-header">
              <div className="chat-header-info">
                <div className="chat-status-dot" />
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 600 }}>ArenaFlow Concierge</h4>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>Online • Local Knowledge Engine</p>
                </div>
              </div>
              <div>
                <select 
                  className="lang-select" 
                  value={chatLang}
                  onChange={(e) => handleChatLangChange(e.target.value)}
                >
                  <option value="en">English (EN)</option>
                  <option value="es">Español (ES)</option>
                  <option value="fr">Français (FR)</option>
                </select>
              </div>
            </div>

            <div className="chat-messages">
              {messages.map((msg) => (
                <div key={msg.id} className={`message-bubble ${msg.sender}`}>
                  <div>{msg.text}</div>
                  <div className="message-timestamp">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="message-bubble ai" style={{ display: 'flex', gap: '5px', padding: '12px 20px' }}>
                  <span style={{ animation: 'bounce 1s infinite', animationDelay: '0s' }}>•</span>
                  <span style={{ animation: 'bounce 1s infinite', animationDelay: '0.2s' }}>•</span>
                  <span style={{ animation: 'bounce 1s infinite', animationDelay: '0.4s' }}>•</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Suggestions */}
            <div className="chat-suggestions">
              {suggestions.map((s, idx) => (
                <button
                  key={idx}
                  className="suggestion-pill"
                  onClick={() => handleSendMessage(s.query)}
                >
                  {s.label}
                </button>
              ))}
            </div>

            <div className="chat-input-area" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                <input
                  type="text"
                  id="chat-stadium-input"
                  className="chat-input"
                  maxLength={500}
                  aria-label="Ask a question about stadium directions or guidelines"
                  placeholder={chatLang === 'es' ? 'Hazme una pregunta (máx 500 carac.)...' : chatLang === 'fr' ? 'Posez-moi une question (max 500 carac.)...' : 'Ask about the stadium (max 500 chars)...'}
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(inputValue)}
                />
                <button 
                  type="button"
                  className="chat-send-btn"
                  aria-label="Send message to AI assistant"
                  onClick={() => handleSendMessage(inputValue)}
                >
                  <Send size={16} />
                </button>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '11px', color: 'var(--text-muted)' }}>
                <span>{500 - inputValue.length} characters remaining</span>
              </div>
            </div>
          </div>
        </div>

        {/* Translation Simulator Panel */}
        <div className="glass-card flex-col-5" style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          <h3 className="panel-title">
            <Languages size={18} style={{ color: 'var(--color-pitch)' }} />
            Dynamic Translation Desk
          </h3>
          <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: '1.4' }}>
            Simulate a real-time conversation between a fan and a volunteer. Translate speech or text logs dynamically into 8 different World Cup languages.
          </p>

          <div className="translation-box" style={{ marginTop: '10px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Input Language</span>
              <select 
                className="lang-select"
                value={sourceLang}
                onChange={(e) => setSourceLang(e.target.value)}
              >
                <option value="en">English</option>
                <option value="es">Español (Spanish)</option>
                <option value="fr">Français (French)</option>
                <option value="de">Deutsch (German)</option>
                <option value="ja">日本語 (Japanese)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="pt">Português (Portuguese)</option>
              </select>
            </div>
            <textarea
              id="translation-src-textarea"
              className="translation-textarea"
              maxLength={500}
              aria-label="Enter text to translate"
              placeholder="Type to translate (e.g. 'Excuse me, where is Section 120?') [Max 500 chars]"
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '11px', color: 'var(--text-muted)', marginTop: '-5px' }}>
              <span>{500 - sourceText.length} characters remaining</span>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <button 
              className="btn-primary" 
              style={{ width: '100%', background: 'var(--color-pitch)' }}
              onClick={handleTranslate}
              disabled={isTranslating || !sourceText.trim()}
            >
              <Sparkles size={16} />
              {isTranslating ? 'Translating...' : 'Translate Output'}
            </button>
          </div>

          <div className="translation-box">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--text-secondary)' }}>Target Language</span>
              <select 
                className="lang-select"
                value={targetLang}
                onChange={(e) => setTargetLang(e.target.value)}
              >
                <option value="es">Español (Spanish)</option>
                <option value="en">English</option>
                <option value="fr">Français (French)</option>
                <option value="de">Deutsch (German)</option>
                <option value="ja">日本語 (Japanese)</option>
                <option value="hi">हिन्दी (Hindi)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="pt">Português (Portuguese)</option>
              </select>
            </div>
            <textarea
              className="translation-textarea"
              readOnly
              placeholder="Translation will appear here..."
              value={translatedText}
            />
          </div>
        </div>
      </div>
      
      {/* Bounce keyframe helper style */}
      <style>{`
        @keyframes bounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
};
export default FanAssistant;
