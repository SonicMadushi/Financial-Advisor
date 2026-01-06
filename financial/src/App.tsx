import { useState, useRef, useEffect } from 'react'
import './App.css'
import { createSession, sendChatMessage, generateSessionId } from './api'

// Message interface
interface Message {
  id: string;
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

// Session management
const USER_ID = 'madushi';

function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: `Hello! I'm your AI Financial Advisor. I can help you manage your finances, track your goals, and provide insights about your portfolio. How can I assist you today?`,
      sender: 'bot',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [isInitialized, setIsInitialized] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initialize session on component mount
  useEffect(() => {
    const initializeSession = async () => {
      try {
        const newSessionId = generateSessionId();
        setSessionId(newSessionId);

        const initialState = {
          name: 'Financial Advisor User',
          user_id: USER_ID,
          initialized: true
        };

        const result = await createSession(USER_ID, newSessionId, initialState);
        if ('error' in result) {
          console.error('Failed to create session:', result.error);
          setMessages(prev => [...prev, {
            id: Date.now().toString(),
            text: 'Sorry, I\'m having trouble connecting to the server. Please try again later.',
            sender: 'bot',
            timestamp: new Date()
          }]);
          return;
        }

        setIsInitialized(true);
      } catch (error) {
        console.error('Session initialization error:', error);
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          text: 'Sorry, I\'m having trouble connecting to the server. Please try again later.',
          sender: 'bot',
          timestamp: new Date()
        }]);
      }
    };

    initializeSession();
  }, []);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !isInitialized || !sessionId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputValue,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    const messageToSend = inputValue;
    setInputValue('');
    setIsTyping(true);

    try {
      const response = await sendChatMessage(USER_ID, sessionId, messageToSend);

      if ('error' in response) {
        // Handle API error
        const errorMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: `Sorry, I encountered an error: ${response.error}. Please try again.`,
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, errorMessage]);
      } else {
        // Handle successful response - extract text from the first message
        const botResponseText = response.messages.length > 0
          ? response.messages[0].content.parts[0]?.text || 'No response content'
          : 'No response from server';

        const botMessage: Message = {
          id: (Date.now() + 1).toString(),
          text: botResponseText,
          sender: 'bot',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
      }
    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: 'Sorry, I\'m having trouble connecting to the server. Please try again.',
        sender: 'bot',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const resetSession = async () => {
    setMessages([
      {
        id: '1',
        text: `Hello! I'm your AI Financial Advisor. I can help you manage your finances, track your goals, and provide insights about your portfolio. How can I assist you today?`,
        sender: 'bot',
        timestamp: new Date()
      }
    ]);
    setIsInitialized(false);

    try {
      const newSessionId = generateSessionId();
      setSessionId(newSessionId);

      const initialState = {
        name: 'Financial Advisor User',
        user_id: USER_ID,
        initialized: true
      };

      const result = await createSession(USER_ID, newSessionId, initialState);
      if ('error' in result) {
        console.error('Failed to create session:', result.error);
        setMessages(prev => [...prev, {
          id: Date.now().toString(),
          text: 'Sorry, I\'m having trouble connecting to the server. Please try again later.',
          sender: 'bot',
          timestamp: new Date()
        }]);
        return;
      }

      setIsInitialized(true);
    } catch (error) {
      console.error('Session reset error:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: 'Sorry, I\'m having trouble connecting to the server. Please try again later.',
        sender: 'bot',
        timestamp: new Date()
      }]);
    }
  };

  const toggleMinimized = () => {
    if (isMinimized) {
      // When opening the chatbot, create a new session
      resetSession();
    }
    setIsMinimized(!isMinimized);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const suggestions = [
    "What's my total balance?",
    "How is my portfolio doing?",
    "Show me my financial goals",
    "What accounts do I have?"
  ];

  return (
    <>
      {isMinimized ? (
        <div className="chatbot-minimized">
          <button
            className="chatbot-toggle"
            onClick={toggleMinimized}
            title="Open Financial Advisor"
          >
            🤖
          </button>
        </div>
      ) : (
        <div className="chatbot-container">
          <header className="chatbot-header">
            <div className="header-content">
              <h1>🤖 AI Financial Advisor</h1>
              <p>Your personal finance assistant</p>
            </div>
            <button
              className="minimize-button"
              onClick={toggleMinimized}
              title="Minimize chat"
            >
              −
            </button>
          </header>

      <div className="chat-messages">
        {messages.map(message => (
          <div key={message.id} className={`message ${message.sender}`}>
            {message.sender === 'bot' && (
              <div className="bot-avatar">🤖</div>
            )}
            <div className="message-content">
              {message.text.split('\n').map((line, index) => (
                <div key={index}>{line}</div>
              ))}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="typing-indicator">
            <div className="bot-avatar">🤖</div>
            <div className="message-content">
              <span>AI Advisor is typing</span>
              <div className="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="quick-suggestions">
        {suggestions.map((suggestion, index) => (
          <button
            key={index}
            className="suggestion-button"
            onClick={() => handleSuggestionClick(suggestion)}
          >
            {suggestion}
          </button>
        ))}
      </div>

      <div className="chat-input-container">
        <textarea
          className="chat-input"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Ask me about your finances..."
          rows={1}
          style={{ height: 'auto', minHeight: '20px' }}
          onInput={(e) => {
            const target = e.target as HTMLTextAreaElement;
            target.style.height = 'auto';
            target.style.height = target.scrollHeight + 'px';
          }}
        />
        <button
          className="send-button"
          onClick={handleSendMessage}
          disabled={!inputValue.trim() || isTyping || !isInitialized}
        >
          📤
        </button>
      </div>
    </div>
    )}
    </>
  );
}

export default App;
