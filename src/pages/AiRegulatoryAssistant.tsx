import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Markdown from 'react-markdown';
import {
  Sparkles,
  Send,
  Bot,
  User,
  Copy,
  Check,
  RotateCcw,
  BookOpen,
  FileText,
  ShieldCheck,
  AlertTriangle,
  Lightbulb
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export const AiRegulatoryAssistant: React.FC = () => {
  const { token } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `### Welcome to the AQAS Medical Physics & AERB Copilot

I am your statutory regulatory expert grounded in:
* **AERB Safety Code for Medical Diagnostic X-ray Equipment (AERB/SC/MED-2 Rev. 1)**
* **AERB eLORA Portal Licensing Workflows** (Type Approval, Site Layout Approval, RSO Level-II/III Approvals)
* **BARC Personnel Monitoring Standards** (TLD badge doses, occupational limits)
* **Radiation Protection Calculations** (HVL/TVL, lead glass equivalences, primary/secondary barrier attenuation)

Ask any technical or regulatory question or select one of the suggested prompts below.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const presetPrompts = [
    'Calculate lead glass thickness for 120 kVp CT console window',
    'Draft official reply to AERB for eLORA renewal delay',
    'HVL troubleshooting: beam measured 1.9 mm Al at 80 kVp (below 2.3 limit)',
    'Lead apron crack condemnation criteria under IEC 61331-3',
    'Radiation dose limits for radiation workers vs public'
  ];

  const handleSend = async (textToSend?: string) => {
    const query = (textToSend || inputText).trim();
    if (!query || isLoading) return;

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/ai/regulatory-assist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ prompt: query })
      });

      if (res.ok) {
        const data = await res.json();
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        const errData = await res.json();
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: 'ai',
            text: `Error: ${errData.error || 'Failed to query assistant'}`,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
          }
        ]);
      }
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: `Network error connecting to Medical Physics engine: ${err.message}`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'ai',
        text: `### AQAS Medical Physics Copilot Ready\n\nHow may I assist your radiation safety or regulatory dossier today?`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div id="ai-regulatory-assistant" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
      
      {/* Header Banner */}
      <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-xs mb-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-100 text-teal-900 border border-teal-300">
                Phase 6 • Gemini 3.8 Flash
              </span>
              <span className="text-xs text-gray-500 font-medium">AERB SC/MED-2 & BARC Knowledge Core</span>
            </div>
            <h1 className="text-2xl font-black text-gray-900 mt-1.5 flex items-center gap-2.5">
              <Sparkles className="w-7 h-7 text-teal-700" />
              Medical Physics & AERB Regulatory AI Copilot
            </h1>
            <p className="text-sm text-gray-600 mt-1 max-w-3xl">
              Instant medical physics advice, shielding calculations, statutory correspondence drafting, and clinical radiology troubleshooting.
            </p>
          </div>

          <button
            onClick={handleClear}
            className="px-3 py-1.5 border border-gray-300 hover:bg-gray-50 text-gray-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 self-start md:self-auto"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset Chat
          </button>
        </div>

        {/* Suggested Quick Chips */}
        <div className="mt-5 pt-4 border-t border-gray-100">
          <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-1">
            <Lightbulb className="w-3.5 h-3.5 text-amber-500" />
            Recommended Prompts
          </p>
          <div className="flex flex-wrap gap-2">
            {presetPrompts.map((prompt, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(prompt)}
                disabled={isLoading}
                className="text-xs font-medium px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-gray-800 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-900 transition-colors text-left"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="bg-white border border-gray-200 rounded-2xl shadow-xs flex flex-col h-[560px]">
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg) => {
            const isAi = msg.sender === 'ai';
            return (
              <div key={msg.id} className={`flex gap-3.5 ${isAi ? 'items-start' : 'items-start flex-row-reverse'}`}>
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    isAi ? 'bg-teal-800 text-white' : 'bg-slate-700 text-white'
                  }`}
                >
                  {isAi ? <Bot className="w-5 h-5" /> : <User className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-2xl rounded-2xl p-4 text-xs ${
                    isAi
                      ? 'bg-slate-50/80 border border-slate-200 text-gray-800 shadow-xs'
                      : 'bg-teal-800 text-white shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className={`text-[10px] font-bold ${isAi ? 'text-teal-800' : 'text-teal-200'}`}>
                      {isAi ? 'AQAS Medical Physics AI' : 'Lead Engineer'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] ${isAi ? 'text-gray-400' : 'text-teal-300'}`}>
                        {msg.timestamp}
                      </span>
                      {isAi && (
                        <button
                          onClick={() => handleCopy(msg.id, msg.text)}
                          className="text-gray-400 hover:text-gray-600 p-0.5 rounded"
                          title="Copy text"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {isAi ? (
                    <div className="markdown-body prose prose-xs max-w-none leading-relaxed">
                      <Markdown>{msg.text}</Markdown>
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap font-medium">{msg.text}</p>
                  )}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div className="flex gap-3.5 items-start">
              <div className="w-8 h-8 rounded-xl bg-teal-800 text-white flex items-center justify-center shrink-0 animate-pulse">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs text-gray-500 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-teal-600 animate-bounce"></div>
                <div className="w-2 h-2 rounded-full bg-teal-600 animate-bounce [animation-delay:0.2s]"></div>
                <div className="w-2 h-2 rounded-full bg-teal-600 animate-bounce [animation-delay:0.4s]"></div>
                <span className="ml-1 font-medium">Consulting AERB Safety Code & Medical Physics Engine...</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="p-4 border-t border-gray-200 bg-slate-50/50 rounded-b-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-3"
          >
            <input
              type="text"
              placeholder="Ask an AERB regulatory, shielding calculation, or QA tolerance question..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              disabled={isLoading}
              className="flex-1 px-4 py-2.5 text-xs border border-gray-300 rounded-xl bg-white focus:ring-2 focus:ring-teal-700 outline-hidden"
            />

            <button
              type="submit"
              disabled={isLoading || !inputText.trim()}
              className="px-4 py-2.5 bg-teal-800 hover:bg-teal-900 disabled:opacity-50 text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 shadow-xs transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Ask AI</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
