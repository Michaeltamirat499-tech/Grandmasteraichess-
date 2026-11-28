import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { Send, MessageSquare, Smile, Flag, Handshake } from 'lucide-react';

interface ChatPanelProps {
  messages: ChatMessage[];
  currentUserId: string;
  onSendMessage: (text: string) => void;
  onResign?: () => void;
  onOfferDraw?: () => void;
  gameStatus?: string;
  isMultiplayer?: boolean;
}

const QUICK_CHAT_MESSAGES = [
  'Good luck, have fun! 🤝',
  'Nice move! 👏',
  'Thanks for the game! ♟️',
  'Oops! 😅',
  'Checkmate incoming! ⚔️',
  'Rematch? 🔄',
];

export const ChatPanel: React.FC<ChatPanelProps> = ({
  messages,
  currentUserId,
  onSendMessage,
  onResign,
  onOfferDraw,
  gameStatus,
  isMultiplayer = false,
}) => {
  const [inputText, setInputText] = useState('');
  const [showQuickPhrases, setShowQuickPhrases] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handleQuickSend = (phrase: string) => {
    onSendMessage(phrase);
    setShowQuickPhrases(false);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl flex flex-col h-full overflow-hidden shadow-xl">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-amber-400" />
          <h3 className="font-semibold text-slate-200 text-sm">Live Match Chat</h3>
        </div>

        {isMultiplayer && gameStatus === 'in_progress' && (
          <div className="flex items-center gap-1.5">
            {onOfferDraw && (
              <button
                onClick={onOfferDraw}
                title="Offer Draw"
                className="px-2 py-1 text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg flex items-center gap-1 border border-slate-700 transition-colors cursor-pointer"
              >
                <Handshake className="w-3.5 h-3.5 text-blue-400" />
                <span>Draw</span>
              </button>
            )}
            {onResign && (
              <button
                onClick={onResign}
                title="Resign Game"
                className="px-2 py-1 text-xs bg-red-950/40 hover:bg-red-900/50 text-red-300 rounded-lg flex items-center gap-1 border border-red-800/50 transition-colors cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5 text-red-400" />
                <span>Resign</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 p-3 overflow-y-auto space-y-2.5 min-h-[140px]">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs text-center py-6">
            <Smile className="w-6 h-6 mb-1 opacity-50" />
            <p>No messages yet.</p>
            <p className="text-[11px] text-slate-600">Say hi or tap a quick reaction below!</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUserId;
            if (msg.isSystem) {
              return (
                <div key={msg.id} className="text-center my-1.5">
                  <span className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800/80 text-amber-300/90 border border-slate-700/60 inline-block">
                    {msg.text}
                  </span>
                </div>
              );
            }

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
              >
                <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                  {msg.senderName}
                </span>
                <div
                  className={`px-3 py-1.5 rounded-2xl max-w-[82%] text-xs break-words leading-relaxed shadow-xs ${
                    isMe
                      ? 'bg-amber-600 text-amber-50 rounded-tr-xs'
                      : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-tl-xs'
                  }`}
                >
                  {msg.text}
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Reactions Bar */}
      {showQuickPhrases && (
        <div className="p-2 bg-slate-950/90 border-t border-slate-800 flex flex-wrap gap-1">
          {QUICK_CHAT_MESSAGES.map((phrase, i) => (
            <button
              key={i}
              onClick={() => handleQuickSend(phrase)}
              className="text-[11px] px-2 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition-colors cursor-pointer"
            >
              {phrase}
            </button>
          ))}
        </div>
      )}

      {/* Input Field */}
      <form onSubmit={handleSend} className="p-2 bg-slate-950/60 border-t border-slate-800 flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setShowQuickPhrases(!showQuickPhrases)}
          className={`p-2 rounded-xl transition-colors cursor-pointer ${
            showQuickPhrases ? 'bg-amber-500/20 text-amber-400' : 'text-slate-400 hover:text-slate-200 bg-slate-800'
          }`}
          title="Quick phrases"
        >
          <Smile className="w-4 h-4" />
        </button>
        <input
          type="text"
          value={inputText ?? ''}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Type match message..."
          className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500"
        />
        <button
          type="submit"
          disabled={!inputText.trim()}
          className="p-2 bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:hover:bg-amber-500 text-slate-950 rounded-xl font-bold transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
