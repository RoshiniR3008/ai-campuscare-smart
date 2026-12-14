import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bot,
  Cpu,
  PlusCircle,
  Send,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { generateChatResponse } from '../services/aiEngine';
import RichText from './RichText';

const QUICK_PROMPTS = [
  'Eduroam Wi-Fi keeps disconnecting in Block B during lab',
  'Check status of ticket CC-1048',
  'Show my active tickets',
  'What are Central Library hours & shuttle times?',
  'AC is blowing warm air in North Residence Hall Room 214',
];

export default function AiAssistantView({
  user,
  tickets,
  chatHistory,
  onUpdateChatHistory,
  onCreateDraftFromChat,
  onSelectTicket,
  onNavigate,
}) {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isTyping]);

  const sendPrompt = (text) => {
    const clean = text.trim();
    if (!clean || isTyping) return;

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: clean,
      timestamp: new Date().toISOString(),
    };

    const nextWithUser = [...chatHistory, userMsg];
    onUpdateChatHistory(nextWithUser);
    setInput('');
    setIsTyping(true);

    setTimeout(() => {
      const result = generateChatResponse({
        query: clean,
        user,
        tickets,
      });

      const aiMsg = {
        id: `a-${Date.now()}`,
        role: 'ai',
        text: result.text,
        action: result.action || null,
        timestamp: new Date().toISOString(),
      };
      onUpdateChatHistory([...nextWithUser, aiMsg]);
      setIsTyping(false);
    }, 420);
  };

  const handleActionClick = (action) => {
    if (!action) return;
    if (action.type === 'create_ticket') {
      onCreateDraftFromChat(action.draft);
    } else if (action.type === 'view_ticket') {
      onSelectTicket(action.ticketId);
    } else if (action.type === 'navigate') {
      onNavigate(action.view);
    }
  };

  const handleClear = () => {
    onUpdateChatHistory([
      {
        id: `welcome-${Date.now()}`,
        role: 'ai',
        text: `Conversation cleared. How can I assist you today, **${user.name.split(' ')[0]}**?`,
        timestamp: new Date().toISOString(),
      },
    ]);
  };

  return (
    <div className="chat-shell animate-enter">
      {/* Main Conversational Panel */}
      <div className="card chat-card">
        <div className="card-header" style={{ background: '#0a1628', color: '#fff' }}>
          <div className="card-title" style={{ color: '#fff' }}>
            <Bot size={20} color="#38bdf8" />
            <span>CampusCare Smart AI Engine</span>
            <span
              className="ai-chip"
              style={{ marginLeft: '6px', background: 'rgba(56, 189, 248, 0.2)', color: '#38bdf8' }}
            >
              Local Rule-Based AI • Zero API Keys
            </span>
          </div>
          <button
            type="button"
            className="btn btn-sm"
            style={{ background: 'rgba(255,255,255,0.1)', color: '#e2e8f0' }}
            onClick={handleClear}
          >
            <Trash2 size={14} />
            <span>Reset Chat</span>
          </button>
        </div>

        <div className="chat-messages">
          {chatHistory.map((msg) => (
            <div key={msg.id} className={`chat-bubble-row ${msg.role}`}>
              <div className={`chat-avatar ${msg.role}`}>
                {msg.role === 'ai' ? <Bot size={17} /> : user.avatarInitials}
              </div>
              <div className={`chat-bubble ${msg.role}`}>
                <RichText text={msg.text} />
                {msg.action && (
                  <div style={{ marginTop: '11px' }}>
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      onClick={() => handleActionClick(msg.action)}
                    >
                      {msg.action.type === 'create_ticket' ? (
                        <PlusCircle size={14} />
                      ) : (
                        <ArrowRight size={14} />
                      )}
                      <span>{msg.action.label}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="chat-bubble-row ai">
              <div className="chat-avatar ai">
                <Bot size={17} />
              </div>
              <div className="chat-bubble ai" style={{ display: 'flex', gap: '6px', alignItems: 'center', padding: '14px 18px' }}>
                {[0, 150, 300].map((delay) => (
                  <span
                    key={delay}
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: '#2563eb',
                      animation: `typingBounce 1.1s infinite ${delay}ms`,
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <form
          className="chat-input-bar"
          onSubmit={(e) => {
            e.preventDefault();
            sendPrompt(input);
          }}
        >
          <input
            className="form-control"
            placeholder="Describe any campus problem, ask about CC-1048, or ask for campus info..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn btn-primary" disabled={!input.trim() || isTyping}>
            <Send size={16} />
            <span>Ask AI</span>
          </button>
        </form>
      </div>

      {/* Right Side Prompt & Intelligence Panel */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="card">
          <div className="card-header">
            <div className="card-title">
              <Sparkles size={17} color="#2563eb" />
              <span>Try Quick Prompts</span>
            </div>
          </div>
          <div className="card-body" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="btn btn-outline"
                style={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  whiteSpace: 'normal',
                  fontSize: '0.81rem',
                  lineHeight: 1.4,
                  padding: '10px 12px',
                }}
                onClick={() => sendPrompt(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="ai-panel">
          <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 700, color: '#0a1628' }}>
              <Cpu size={17} color="#2563eb" />
              <span>Static Client-Side AI</span>
            </div>
            <p style={{ fontSize: '0.81rem', color: '#475569', lineHeight: 1.55 }}>
              Runs 100% inside your browser using CampusCare&apos;s intelligent rule-based triage engine. No paid
              API keys, no server timeouts, and full privacy on GitHub Pages.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
