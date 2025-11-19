'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  type: 'user' | 'assistant';
  content: string;
  actions?: Array<{
    label: string;
    action: string;
    url?: string;
    category?: string;
  }>;
  timestamp: Date;
}

export default function NaturalLanguageSearch() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState<any>({});
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages]);

  // Focus input on mount without scrolling the page (prevents jump on tab switch)
  useEffect(() => {
    if (inputRef.current && typeof inputRef.current.focus === 'function') {
      try {
        // Some browsers support preventScroll option
        // @ts-ignore - older TS lib may not have the option typed
        inputRef.current.focus({ preventScroll: true });
      } catch {
        const { scrollX, scrollY } = window;
        inputRef.current.focus();
        window.scrollTo(scrollX, scrollY);
      }
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/nl-search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          query: input,
          context 
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to process query');
      }

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: data.response,
        actions: data.actions,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, assistantMessage]);
      
      // Update context for follow-up questions
      if (data.context) {
        setContext(data.context);
      }

    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'assistant',
        content: error instanceof Error 
          ? error.message 
          : 'Sorry, I had trouble understanding that. Could you rephrase?',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleAction = (action: any) => {
    if (action.action === 'navigate' && action.url) {
      // Open ward/detail pages in new tab to preserve chat history
      window.open(action.url, '_blank');
    }
    // Add more action handlers as needed
  };

  const exampleQueries = [
    "How is my ward performing compared to others?",
    "What road work happened in HSR Layout?",
    "Compare Koramangala and Indiranagar",
    "Show me drainage work in the last 6 months"
  ];

  const handleExampleClick = (query: string) => {
    setInput(query);
    inputRef.current?.focus();
  };

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Chat Container */}
      <div className="bg-canvas rounded-lg shadow-lg border border-border overflow-hidden">
        
        {/* Header - Sticky */}
        <div className="sticky top-0 z-10 bg-ink text-canvas p-4 shadow-md border-b border-border">
          <h3 className="text-lg font-display font-semibold">Ask About Your Locality</h3>
          <p className="text-sm text-ink-light/70 font-mono">Ask me anything about work orders, spending, or ward performance</p>
        </div>

        {/* Messages Area */}
        <div className="h-[500px] overflow-y-auto p-4 space-y-4 bg-paper scroll-pt-4">
          
          {messages.length === 0 && (
            <div className="text-center py-12">
              <div className="inline-block p-4 bg-white rounded-full mb-4 border border-border shadow-sm">
                <svg className="w-8 h-8 text-ink" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
                </svg>
              </div>
              <h4 className="text-lg font-display font-semibold text-ink mb-2">Start a Conversation</h4>
              <p className="text-ink-light font-sans mb-6">Try asking one of these:</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-2xl mx-auto">
                {exampleQueries.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleExampleClick(query)}
                    className="p-3 bg-canvas border border-border rounded-lg hover:border-accent hover:bg-white transition text-left text-sm"
                  >
                    <span className="text-ink font-mono text-xs">{query}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-lg p-4 ${
                  message.type === 'user'
                    ? 'bg-ink text-canvas'
                    : 'bg-white border border-border text-ink'
                }`}
              >
                {message.type === 'user' ? (
                  <div className="whitespace-pre-wrap font-sans">{message.content}</div>
                ) : (
                  <div className="prose prose-sm max-w-none prose-headings:font-display prose-p:font-sans prose-headings:mt-3 prose-headings:mb-2 prose-p:my-2 prose-li:my-1">
                    <ReactMarkdown 
                      components={{
                        p: ({node, ...props}) => <p className="mb-2 last:mb-0" {...props} />,
                        ul: ({node, ...props}) => <ul className="mb-2 ml-4 list-disc" {...props} />,
                        ol: ({node, ...props}) => <ol className="mb-2 ml-4 list-decimal" {...props} />,
                        strong: ({node, ...props}) => <strong className="font-bold text-ink" {...props} />,
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                )}
                
                {message.actions && message.actions.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-border space-y-2">
                    {message.actions.map((action, idx) => (
                      <button
                        key={idx}
                        onClick={() => handleAction(action)}
                        className="block w-full px-4 py-2 bg-paper hover:bg-paper-hover text-ink rounded-md text-sm font-mono transition flex items-center justify-between group"
                      >
                        <span>{action.label}</span>
                        <span className="text-xs opacity-60 group-hover:translate-x-1 transition-transform">↗</span>
                      </button>
                    ))}
                  </div>
                )}

                <div className={`text-xs mt-2 font-mono ${message.type === 'user' ? 'text-ink-light/50' : 'text-ink-light'}`}>
                  {message.timestamp.toLocaleTimeString()}
                </div>
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-white border border-border rounded-lg p-4">
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-ink rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                  <div className="w-2 h-2 bg-ink rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                  <div className="w-2 h-2 bg-ink rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <form onSubmit={handleSubmit} className="p-4 bg-canvas border-t border-border">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about work orders, spending, or ward performance..."
              className="flex-1 px-4 py-3 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent font-sans bg-paper text-ink"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="px-6 py-3 bg-accent text-white rounded-lg hover:bg-ink disabled:bg-paper-hover disabled:text-ink-light disabled:cursor-not-allowed transition font-medium font-mono"
            >
              {isLoading ? 'Thinking...' : 'Ask'}
            </button>
          </div>
          
          {context.ward && (
            <div className="mt-2 text-xs text-ink-light font-mono">
              💬 Context: Talking about {context.ward}
            </div>
          )}
        </form>
      </div>

      {/* Info Banner */}
      <div className="mt-4 p-3 bg-paper border border-border rounded-lg">
        <div className="flex items-start gap-2">
          <svg className="w-5 h-5 text-accent flex-shrink-0 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
          </svg>
          <p className="text-sm text-ink font-sans">
            <strong>Powered by AI</strong> - I can answer questions about all 243 wards, compare areas, 
            filter by categories, and explain spending patterns. Ask naturally!
          </p>
        </div>
      </div>
    </div>
  );
}
