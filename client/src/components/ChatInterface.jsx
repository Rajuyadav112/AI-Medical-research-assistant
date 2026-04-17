import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';
import { Send, User as UserIcon, Bot, Loader2, ArrowRight } from 'lucide-react';

export default function ChatInterface({ conversationId }) {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Determine the initial empty message sent during init
    const runInitialQuery = async () => {
      setLoading(true);
      try {
        const res = await axios.post('http://localhost:5000/api/chat/message', {
          conversationId,
          text: '' // Triggers the default query provided in init
        });
        setMessages([
          { role: 'assistant', content: res.data.response, sources: res.data.sources, expandedQuery: res.data.expandedQuery }
        ]);
      } catch (err) {
        console.error(err);
        setMessages([{ role: 'assistant', content: 'An error occurred while fetching your primary research.' }]);
      } finally {
        setLoading(false);
      }
    };
    runInitialQuery();
  }, [conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await axios.post('http://localhost:5000/api/chat/message', {
        conversationId,
        text: userMsg.content
      });
      setMessages(prev => [
        ...prev, 
        { role: 'assistant', content: res.data.response, sources: res.data.sources, expandedQuery: res.data.expandedQuery }
      ]);
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'assistant', content: 'An error occurred.' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-slate-50 relative">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
        {messages.map((msg, idx) => (
          <div key={idx} className={`flex gap-4 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border border-blue-200">
                <Bot className="w-5 h-5 text-blue-600" />
              </div>
            )}
            
            <div className={`max-w-[85%] rounded-2xl px-5 py-4 ${
              msg.role === 'user' 
                ? 'bg-blue-600 text-white rounded-tr-none shadow-md shadow-blue-500/20' 
                : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-sm'
            }`}>
              {msg.role === 'user' ? (
                <p>{msg.content}</p>
              ) : (
                <div className="prose prose-slate prose-sm max-w-none">
                  <ReactMarkdown>{msg.content}</ReactMarkdown>
                  
                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-6 pt-4 border-t border-slate-100">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Sources Utilized</p>
                      <div className="space-y-2">
                        {msg.sources.map((src, i) => (
                          <div key={i} className="text-xs bg-slate-50 p-2 rounded-lg border border-slate-100">
                            <strong>[{i+1}] {src.source}:</strong> {src.title} 
                            {src.url && <a href={src.url.startsWith('http') ? src.url : `https://doi.org/${src.url}`} target="_blank" rel="noreferrer" className="text-blue-500 ml-1 hover:underline flex inline-flex items-center gap-0.5">Link <ArrowRight className="w-3 h-3" /></a>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {msg.expandedQuery && (
                    <div className="mt-2 text-[10px] text-slate-400 font-mono">
                      Deep search executed: "{msg.expandedQuery}"
                    </div>
                  )}
                </div>
              )}
            </div>

            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center shrink-0">
                <UserIcon className="w-5 h-5 text-slate-600" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-4">
            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 border border-blue-200">
              <Bot className="w-5 h-5 text-blue-600" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none px-5 py-4 shadow-sm flex items-center gap-3">
              <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
              <span className="text-sm text-slate-500 font-medium tracking-wide">Synthesizing research...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200">
        <form onSubmit={handleSend} className="relative max-w-4xl mx-auto flex items-end gap-2">
          <textarea 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSend(e);
              }
            }}
            placeholder="Ask a follow-up medical research question..."
            className="w-full resize-none rounded-2xl border border-slate-200 pl-4 pr-12 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500/50 bg-slate-50 transition-all max-h-32 min-h-[52px]"
            rows={1}
          />
          <button 
            type="submit"
            disabled={loading || !input.trim()}
            className="absolute right-2 bottom-2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="text-center text-[10px] text-slate-400 mt-2">
          Curalink provides research insights, not medical advice. Consult a healthcare professional.
        </p>
      </div>
    </div>
  );
}
