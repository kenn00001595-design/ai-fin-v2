import { BotIcon, UserIcon } from 'lucide-react';
import type { Message } from '../types';
import ThinkingProcess from './ThinkingProcess';
import ChartRenderer from './ChartRenderer';

interface MessageBubbleProps {
  message: Message;
  onAction?: (value: string) => void;
}

export default function MessageBubble({ message, onAction }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  if (isUser) {
    return (
      <div data-cmp="MessageBubble" className="flex justify-end gap-2.5 px-4 py-2">
        <div className="max-w-[72%] bg-primary text-primary-foreground px-3.5 py-2.5 rounded-sm text-[15px] leading-relaxed">
          {message.content}
        </div>
        <div className="w-7 h-7 rounded-sm bg-secondary flex items-center justify-center shrink-0 mt-0.5">
          <UserIcon className="w-3.5 h-3.5 text-secondary-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div data-cmp="MessageBubble" className="flex gap-2.5 px-4 py-2">
      <div className="w-7 h-7 rounded-sm bg-primary flex items-center justify-center shrink-0 mt-0.5">
        <BotIcon className="w-3.5 h-3.5 text-primary-foreground" />
      </div>
      <div className="flex-1 min-w-0 max-w-[88%]">
        {/* Thinking process */}
        {message.thinking && message.thinking.length > 0 && (
          <div className="mb-3 bg-accent rounded-sm p-3">
            <div className="text-[15px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">分析过程</div>
            <ThinkingProcess steps={message.thinking} />
          </div>
        )}
        {/* Text content */}
        {message.content && (
          <div className="bg-card border border-border rounded-sm px-3.5 py-2.5 text-[15px] text-foreground leading-relaxed">
            {message.content}
          </div>
        )}
        {/* Action buttons */}
        {message.actions && message.actions.length > 0 && (
          <div className="mt-2 flex gap-2">
            {message.actions.map(action => (
              <button
                key={action.value}
                onClick={() => onAction?.(action.value)}
                className="px-3 py-1.5 text-sm border rounded-sm hover:bg-primary hover:text-primary-foreground hover:border-primary transition-colors"
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
        {/* Chart result */}
        {message.chart && message.thinkingDone && (
          <div className="mt-2 bg-card border border-border rounded-sm px-3.5 py-3">
            <ChartRenderer chart={message.chart} />
          </div>
        )}
      </div>
    </div>
  );
}
