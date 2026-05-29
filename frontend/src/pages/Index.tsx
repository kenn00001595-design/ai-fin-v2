import { useState, useRef, useEffect } from 'react';
import { SparklesIcon, DatabaseIcon, TrendingUpIcon, BarChart2Icon, PieChartIcon, TableIcon } from 'lucide-react';
import type { ChartType, Message, ThinkingStep } from '../types';
import { EXAMPLE_QUERIES, MOCK_THINKING, MOCK_RESPONSES, DEFAULT_RESPONSE } from '../data/mockData';
import MessageBubble from '../components/MessageBubble';
import ChatInput from '../components/ChatInput';

let msgCounter = 0;
const uid = () => `msg-${++msgCounter}-${Date.now()}`;

const CHART_ICONS = {
  line: TrendingUpIcon,
  bar: BarChart2Icon,
  pie: PieChartIcon,
  horizontalBar: BarChart2Icon,
  table: TableIcon,
};

export default function Index() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isThinking, setIsThinking] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [queryContext, setQueryContext] = useState<{
    lastQueryId?: string;
    lastChartType?: ChartType;
    lastQuery?: string;
  } | null>(null);
  const pendingQueryRef = useRef<string | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const detectIntent = (text: string): 'query' | 'greeting' | 'thanks' | 'unrelated' => {
    const t = text.toLowerCase().trim();
    if (/^(你好|您好|hi|hello|hey)$/i.test(t) || t.startsWith('你好') || t.startsWith('您好')) return 'greeting';
    if (/谢谢|感谢|多谢|thanks/i.test(t)) return 'thanks';
    if (/天气|新闻|股票|游戏|电影|音乐/.test(t)) return 'unrelated';
    return 'query';
  };

  const detectFollowUp = (text: string, context: { lastQueryId?: string } | null): { type: 'mom_yoy' | 'chart_switch' | 'top_n' | null, newType?: ChartType, n?: number } => {
    if (!context || !context.lastQueryId) return { type: null };
    const t = text.toLowerCase().trim();
    if (/环比|同比/.test(t)) return { type: 'mom_yoy' };
    if (/换成|切换|改为|改成/.test(t)) {
      if (/折线|线图/.test(t)) return { type: 'chart_switch', newType: 'line' as ChartType };
      if (/柱状|柱形|bar/.test(t)) return { type: 'chart_switch', newType: 'bar' as ChartType };
      if (/饼图|pie/.test(t)) return { type: 'chart_switch', newType: 'pie' as ChartType };
      if (/条形|横向/.test(t)) return { type: 'chart_switch', newType: 'horizontalBar' as ChartType };
    }
    if (/前(\d+|一两三四五六七八九)|只看/.test(t)) {
      const match = t.match(/前(\d+|一两三四五六七八九)/);
      const numMap: Record<string, number> = { '一': 1, '二': 2, '三': 3, '四': 4, '五': 5, '六': 6, '七': 7, '八': 8, '九': 9 };
      const n = match ? (numMap[match[1]] || parseInt(match[1])) : 3;
      return { type: 'top_n', n };
    }
    return { type: null };
  };

  const simulateThinking = async (userText: string, followUpOpts?: { followUpKey?: string; baseQueryId?: string }) => {
    setIsThinking(true);
    setShowWelcome(false);

    // Determine which mock response to use
    const matchedExample = followUpOpts?.followUpKey ? undefined : EXAMPLE_QUERIES.find(eq => userText.includes(eq.text) || eq.text.includes(userText));
    const chartData = followUpOpts?.followUpKey ? MOCK_RESPONSES[followUpOpts.followUpKey] : (matchedExample ? MOCK_RESPONSES[matchedExample.id] : DEFAULT_RESPONSE);

    const assistantId = uid();

    // Use per-query thinking steps when available
    const stepsTemplate = followUpOpts?.followUpKey ? MOCK_THINKING[followUpOpts.followUpKey] : ((matchedExample && MOCK_THINKING[matchedExample.id]) || MOCK_THINKING.q1);
    const initialSteps: ThinkingStep[] = stepsTemplate.map(s => ({
      ...s, status: 'pending' as ThinkingStep['status']
    }));

    setMessages(prev => [...prev, {
      id: assistantId,
      role: 'assistant',
      content: '',
      thinking: initialSteps,
      thinkingDone: false,
    }]);

    // Progress through steps
    for (let i = 0; i < stepsTemplate.length; i++) {
      await new Promise(r => setTimeout(r, 350));
      setMessages(prev => prev.map(m => {
        if (m.id !== assistantId) return m;
        const updated = (m.thinking || []).map((s, idx) => ({
          ...s,
          status: idx < i ? 'done' as const :
                  idx === i ? 'active' as const : 'pending' as const,
        }));
        return { ...m, thinking: updated };
      }));

      await new Promise(r => setTimeout(r, 300));
      setMessages(prev => prev.map(m => {
        if (m.id !== assistantId) return m;
        const updated = (m.thinking || []).map((s, idx) => ({
          ...s,
          status: idx <= i ? 'done' as const : 'pending' as const,
        }));
        return { ...m, thinking: updated };
      }));
    }

    // Show result — inject real insight into step 6
    await new Promise(r => setTimeout(r, 500));
    setMessages(prev => prev.map(m => {
      if (m.id !== assistantId) return m;
      const updatedSteps = (m.thinking || []).map(s =>
        s.id === 6 ? { ...s, detail: `AI 洞察：${chartData.insight}` } : s
      );
      return {
        ...m,
        thinking: updatedSteps,
        thinkingDone: true,
        chart: chartData,
      };
    }));

    setIsThinking(false);
    setQueryContext({
      lastQueryId: followUpOpts?.baseQueryId || matchedExample?.id,
      lastChartType: chartData.type,
      lastQuery: userText,
    });
    console.log('[AI Copilot] query completed:', userText, chartData.type);
  };

  const handleSend = (text: string) => {
    if (isThinking) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    const intent = detectIntent(trimmed);

    const greetingText = `你好！我是 AI 数据助手，可以帮你查询销售数据。试试问我：\n${EXAMPLE_QUERIES.slice(0, 3).map(q => q.text).join('\n')}`;
    const thanksText = '不客气！有什么数据想查询吗？试试问我：各地区销售额是多少？';
    const unrelatedText = `我专注于销售数据分析，暂时无法回答这个问题。试试这样问我：\n${EXAMPLE_QUERIES.slice(0, 3).map(q => q.text).join('\n')}`;

    if (intent === 'greeting') {
      const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
      const assistMsg: Message = { id: uid(), role: 'assistant', content: greetingText };
      setMessages(prev => [...prev, userMsg, assistMsg]);
      setShowWelcome(false);
      return;
    }

    if (intent === 'thanks') {
      const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
      const assistMsg: Message = { id: uid(), role: 'assistant', content: thanksText };
      setMessages(prev => [...prev, userMsg, assistMsg]);
      setShowWelcome(false);
      return;
    }

    if (intent === 'unrelated') {
      const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
      const assistMsg: Message = { id: uid(), role: 'assistant', content: unrelatedText };
      setMessages(prev => [...prev, userMsg, assistMsg]);
      setShowWelcome(false);
      return;
    }

    const followUp = detectFollowUp(trimmed, queryContext);
    if (followUp.type && queryContext?.lastQueryId) {
      const baseId = queryContext.lastQueryId;
      let followUpKey: string | null = null;

      if (followUp.type === 'mom_yoy') {
        followUpKey = `${baseId}_followup_mom`;
      } else if (followUp.type === 'chart_switch') {
        followUpKey = `${baseId}_followup_linechart`;
      } else if (followUp.type === 'top_n') {
        followUpKey = `${baseId}_followup_top3`;
      }

      if (followUpKey && MOCK_RESPONSES[followUpKey]) {
        const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
        setMessages(prev => [...prev, userMsg]);
        setShowWelcome(false);
        console.log('[AI Copilot] follow-up detected:', trimmed);
        simulateThinking(trimmed, { followUpKey, baseQueryId: queryContext.lastQueryId });
        return;
      }
    }

    const isFollowUpPattern = /(环比|同比|换成|切换|改为|改成|前[一二两三四五六七八九\d]|只看)/.test(trimmed);
    if (isFollowUpPattern && !queryContext?.lastQueryId) {
      const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
      const assistMsg: Message = { id: uid(), role: 'assistant', content: '请先查询数据，然后可以使用"那环比呢？""换成折线图""只看前三名"等追问来进行深入分析。' };
      setMessages(prev => [...prev, userMsg, assistMsg]);
      setShowWelcome(false);
      return;
    }

    const userMsg: Message = { id: uid(), role: 'user', content: trimmed };
    setMessages(prev => [...prev, userMsg]);

    if (queryContext !== null) {
      const conflictMsg: Message = {
        id: uid(),
        role: 'assistant',
        content: `检测到您之前已查询过「${queryContext.lastQuery || ''}」，当前查询是否要继续分析还是开启新话题？`,
        actions: [
          { label: '继续查询', value: 'continue' },
          { label: '开启新话题', value: 'new_topic' },
        ],
      };
      setMessages(prev => [...prev, conflictMsg]);
      pendingQueryRef.current = trimmed;
      setShowWelcome(false);
      return;
    }

    console.log('[AI Copilot] user query:', trimmed);
    simulateThinking(trimmed);
  };

  const handleAction = (actionValue: string) => {
    if (actionValue === 'new_topic') {
      setQueryContext(null);
    }
    setMessages(prev => prev.filter(m => !m.actions || m.actions.length === 0));
    if (pendingQueryRef.current) {
      const q = pendingQueryRef.current;
      pendingQueryRef.current = null;
      simulateThinking(q);
    }
  };

  return (
    <div data-cmp="Index" className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="shrink-0 border-b border-border px-6 py-3.5 flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary rounded-sm flex items-center justify-center">
            <SparklesIcon className="w-4 h-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold text-foreground tracking-tight">AI 财务 BP Copilot</span>
        </div>
        <div className="h-4 w-px bg-border mx-1" />
        <span className="text-[15px] text-muted-foreground">你提问，AI 查数、出图、写洞察</span>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span className="text-[15px] text-muted-foreground">数据已连接</span>
        </div>
      </header>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto">
        {/* Welcome section */}
        <div className={`transition-all duration-300 overflow-hidden ${showWelcome ? 'max-h-[600px] opacity-100' : 'max-h-0 opacity-0'}`}>
          <div className="px-6 py-8 border-b border-border">
            <div className="max-w-2xl mx-auto">
              <h1 className="text-xl font-semibold text-foreground mb-1">你好，财务 BP</h1>
              <p className="text-sm text-muted-foreground mb-6">输入查询 → AI 理解意图 → 自动生成图表和洞察</p>

              {/* Example questions */}
              <div className="mb-6">
                <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">示例问题</div>
                <div className="space-y-2">
                  {EXAMPLE_QUERIES.map(q => {
                    const Icon = CHART_ICONS[q.chartType] || BarChart2Icon;
                    return (
                      <button
                        key={q.id}
                        onClick={() => handleSend(q.text)}
                        className="w-full text-left flex items-center gap-3 px-3.5 py-2.5 border border-border rounded-sm hover:border-primary hover:bg-accent transition-all group"
                      >
                        <Icon className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
                        <span className="text-sm text-foreground">{q.text}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Data scope */}
              <div className="flex items-start gap-2 p-3 bg-accent rounded-sm border border-border">
                <DatabaseIcon className="w-3.5 h-3.5 text-primary mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-semibold text-foreground mb-0.5">数据范围</div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    覆盖电子商务销售数据，含订单信息、商品明细、销售目标等；支持按地区、产品、时间、订单状态等多维度分析。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Message list */}
        <div className="py-3">
          {messages.map(msg => (
            <MessageBubble key={msg.id} message={msg} onAction={handleAction} />
          ))}
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      <ChatInput
        onSend={handleSend}
        disabled={isThinking}
        quickExamples={EXAMPLE_QUERIES}
      />

      {/* Footer */}
      <footer className="shrink-0 border-t border-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <DatabaseIcon className="w-3 h-3 text-muted-foreground" />
          <span className="text-[15px] text-muted-foreground">数据范围：电子商务销售数据 · 订单 / 商品 / 销售目标</span>
        </div>
      </footer>
    </div>
  );
}
