import {Send} from 'lucide-react';
import {memo, useState, type FormEvent} from 'react';
import type {ChatMessage} from '../types';

interface MentorChatViewProps {
  messages: ChatMessage[];
  isSending: boolean;
  aiNotice: string | null;
  onSendMessage: (rawMessage: string) => Promise<boolean>;
}

/**
 * AI Career Mentor conversational interface with validated input and resilient error handling.
 */
export const MentorChatView = memo(function MentorChatView({
  messages,
  isSending,
  aiNotice,
  onSendMessage,
}: MentorChatViewProps) {
  const [draft, setDraft] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const sent = await onSendMessage(draft);
    if (sent) {
      setDraft('');
    }
  };

  return (
    <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">AI Career Mentor</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ask for study schedules, project ideas, or resume feedback tailored to your roadmap.
        </p>
      </div>

      {aiNotice && (
        <div
          role="alert"
          className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
        >
          {aiNotice}
        </div>
      )}

      <div
        aria-label="Mentor conversation"
        className="mt-5 max-h-96 space-y-3 overflow-y-auto rounded-lg border border-slate-100 bg-slate-50 p-4"
      >
        {messages.map((message) => {
          const isUser = message.role === 'user';
          return (
            <div key={message.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-xl rounded-lg px-4 py-2.5 text-sm whitespace-pre-line ${
                  isUser
                    ? 'bg-blue-700 text-white'
                    : message.isError
                      ? 'border border-amber-200 bg-amber-50 text-amber-950'
                      : 'border border-slate-200 bg-white text-slate-800'
                }`}
              >
                {message.content}
              </div>
            </div>
          );
        })}

        {isSending && (
          <p className="text-xs text-slate-500" aria-live="polite">
            Mentor is drafting a response...
          </p>
        )}
      </div>

      <form onSubmit={(event) => void handleSubmit(event)} className="mt-4 flex gap-2">
        <label htmlFor="mentor-chat-input" className="sr-only">
          Ask your AI career mentor
        </label>
        <input
          id="mentor-chat-input"
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder="Ask about internships, skill gaps, or study plans..."
          className="flex-1 rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
        />
        <button
          type="submit"
          disabled={isSending}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          <span>Send</span>
        </button>
      </form>
    </section>
  );
});

export default MentorChatView;
