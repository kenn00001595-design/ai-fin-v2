import { SendIcon, ZapIcon } from 'lucide-react';
import { useState } from 'react';
import type { ExampleQuery } from '../types';

interface ChatInputProps {
  onSend?: (text: string) => void;
  disabled?: boolean;
  quickExamples?: ExampleQuery[];
}

export default function ChatInput({
  onSend = () => {},
  disabled = false,
  quickExamples = [],
}: ChatInputProps) {
  const [value, setValue] = useState('');
  const [showEmptyError, setShowEmptyError] = useState(false);

  const handleSend = () => {
    const text = value.trim();
    if (!text) {
      if (!disabled) setShowEmptyError(true);
      return;
    }
    if (disabled) return;
    onSend(text);
    setValue('');
    setShowEmptyError(false);
  };

  const handleKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div data-cmp="ChatInput" className="border-t border-border bg-background px-4 pt-3 pb-4">
      {/* Quick examples */}
      <div className="flex flex-wrap gap-1.5 mb-2.5">
        <span className="flex items-center gap-1 text-xs text-muted-foreground mr-1">
          <ZapIcon className="w-3 h-3" />
          快捷提问
        </span>
        {quickExamples.map(ex => (
          <button
            key={ex.id}
            onClick={() => { if (!disabled) onSend(ex.text); }}
            className="px-2.5 py-1 text-xs border border-border rounded-sm hover:border-primary hover:text-primary transition-colors text-foreground bg-background disabled:opacity-40"
            disabled={disabled}
          >
            {ex.text}
          </button>
        ))}
      </div>
      {/* Input row */}
      <div className="flex gap-2 items-end border border-border rounded-sm focus-within:border-primary transition-colors bg-background">
        <textarea
          value={value}
          onChange={e => { setValue(e.target.value); setShowEmptyError(false); }}
          onKeyDown={handleKey}
          placeholder={`例如"各地区销售额是多少"…`}
          rows={2}
          disabled={disabled}
          className="flex-1 resize-none text-sm px-3 pt-2.5 pb-2 bg-transparent outline-none placeholder:text-muted-foreground text-foreground disabled:opacity-50"
        />
        <button
          onClick={handleSend}
          disabled={disabled || !value.trim()}
          className="m-1.5 p-2 bg-primary text-primary-foreground rounded-sm disabled:opacity-40 hover:opacity-90 transition-opacity shrink-0"
        >
          <SendIcon className="w-4 h-4" />
        </button>
      </div>
      {showEmptyError && (
        <div className="text-red-500 text-xs mt-1">请输入查询内容</div>
      )}
    </div>
  );
}
