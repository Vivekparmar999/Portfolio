import { FormEvent, Fragment, ReactNode, useEffect, useRef, useState } from 'react';
import { sendGTMEvent } from '@/helpers/helpers';

const API_URL = process.env.NEXT_PUBLIC_CHAT_API_URL?.replace(/\/$/, '');
const STORAGE_KEY = 'portfolio-chat';
// How many earlier messages are sent with each question so the bot understands follow-ups.
const HISTORY_LENGTH = 6;
const SUGGESTIONS = [
  'What is his current role?',
  'Which technologies does he know?',
  'Tell me about his projects',
  'How can I contact him?',
];

type Message = { role: 'user' | 'assistant'; content: string; error?: boolean };

// Renders **bold** and plain URLs without using dangerouslySetInnerHTML.
function renderText(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|https?:\/\/[^\s)]+)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (/^https?:\/\//.test(part)) {
      return (
        <a key={index} href={part} target="_blank" rel="noopener noreferrer" className="underline text-v9-pink break-all">
          {part}
        </a>
      );
    }
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      setMessages(JSON.parse(saved).messages ?? []);
    }
  }, []);

  useEffect(() => {
    if (messages.length) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages }));
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  if (!API_URL) return null;

  const send = async (text: string) => {
    const message = text.trim();
    if (!message || loading) return;
    // The conversation lives only in this browser tab; the server keeps nothing between requests.
    const history = messages
      .filter((item) => !item.error)
      .slice(-HISTORY_LENGTH)
      .map(({ role, content }) => ({ role, content }));
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content: message }]);
    setLoading(true);
    void sendGTMEvent('chat_message_sent');
    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(typeof data.detail === 'string' ? data.detail : 'Request failed');
      setMessages((prev) => [...prev, { role: 'assistant', content: data.response }]);
    } catch (error) {
      const detail = error instanceof Error && error.message !== 'Failed to fetch' ? error.message : '';
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: detail || 'Sorry, I cannot reach the assistant right now. Please try again later.', error: true },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-8 sm:right-8 z-50 flex flex-col items-end">
      {open && (
        <div
          role="dialog"
          aria-label="Ask about Vivek"
          className="mb-4 flex h-[70vh] max-h-[560px] w-[calc(100vw-2rem)] sm:w-96 flex-col rounded-lg border border-[#C889E6] bg-v9-secondary-black shadow-lg shadow-[#5904A8]"
        >
          <div className="flex items-center justify-between border-b border-gray-700 px-4 py-3">
            <div>
              <div className="font-medium">Ask about Vivek</div>
              <div className="text-xs text-v9-light-grey">AI answers from his portfolio and resume</div>
            </div>
            <button data-cursor={true} aria-label="Close chat" className="text-2xl leading-none text-v9-light-grey hover:text-white" onClick={() => setOpen(false)}>
              ×
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-3 text-sm">
            {messages.length === 0 && (
              <div className="space-y-2">
                <p className="text-v9-light-grey">Hi! Ask me anything about Vivek&apos;s experience, skills or projects.</p>
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    data-cursor={true}
                    onClick={() => void send(suggestion)}
                    className="block w-full rounded-md border border-gray-700 px-3 py-2 text-left text-v9-light-grey hover:border-[#C889E6] hover:text-white"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            )}
            {messages.map((message, index) => (
              <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] whitespace-pre-line rounded-lg px-3 py-2 ${
                    message.role === 'user' ? 'bg-[#5904A8] text-white' : 'bg-v9-primary-black text-v9-light-grey'
                  }`}
                >
                  {renderText(message.content)}
                </div>
              </div>
            ))}
            {loading && <div className="text-v9-light-grey animate-pulse">Thinking…</div>}
            <div ref={endRef} />
          </div>

          <form onSubmit={onSubmit} className="flex gap-2 border-t border-gray-700 p-3">
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={1000}
              placeholder="Type your question…"
              aria-label="Your question"
              className="min-w-0 flex-1 rounded-md bg-v9-primary-black px-3 py-2 text-sm text-white outline-none focus:ring-1 focus:ring-[#C889E6]"
            />
            <button
              type="submit"
              data-cursor={true}
              disabled={loading || !input.trim()}
              className="rounded-md bg-[#5904A8] px-3 py-2 text-sm text-white disabled:opacity-50"
            >
              Send
            </button>
          </form>
        </div>
      )}

      <button
        data-cursor={true}
        aria-label={open ? 'Close chat' : 'Open chat'}
        aria-expanded={open}
        onClick={() => {
          setOpen(!open);
          if (!open) void sendGTMEvent('chat_open_click');
        }}
        className="flex h-14 w-14 items-center justify-center rounded-full border-2 border-[#C889E6] bg-v9-secondary-black text-white shadow-lg shadow-[#5904A8] transition-transform hover:scale-105"
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
        </svg>
      </button>
    </div>
  );
}
