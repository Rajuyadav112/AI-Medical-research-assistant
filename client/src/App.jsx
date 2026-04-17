import { useState } from 'react';
import ChatInterface from './components/ChatInterface';
import StructuredInput from './components/StructuredInput';
import { Bot } from 'lucide-react';

function App() {
  const [conversationId, setConversationId] = useState(null);

  const handleInit = (id) => {
    setConversationId(id);
  };

  return (
    <div className="min-h-screen flex flex-col pt-10 px-4 pb-10 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-50 via-white to-slate-100">
      <header className="fixed top-0 inset-x-0 h-16 bg-white/70 backdrop-blur-md border-b border-slate-200 z-50 flex items-center px-6">
        <div className="flex items-center gap-2 max-w-4xl w-full mx-auto">
          <Bot className="w-8 h-8 text-blue-600" />
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600" style={{fontFamily: "'Outfit', sans-serif"}}>Curalink</h1>
          <span className="text-sm font-medium px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 ml-2">Medical Assistant</span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto mt-16 mt-[calc(4rem+20px)] flex flex-col relative bg-white shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden border border-slate-100 min-h-[600px]">
        {!conversationId ? (
          <StructuredInput onInit={handleInit} />
        ) : (
          <ChatInterface conversationId={conversationId} />
        )}
      </main>
    </div>
  );
}

export default App;
