import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Bot, Send, Loader2, Sparkles, AlertCircle } from "lucide-react";
import { sendCopilotMessage, isCopilotConfigured, CopilotMessage } from "@/lib/copilot";
import { useStrategy } from "@/contexts/StrategyContext";
import { useToast } from "@/hooks/use-toast";

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const SYSTEM_PROMPT = `You are a strategic business advisor helping with organizational strategy execution. 
You have access to the user's strategy data including vision, values, focus areas, objectives, projects, and KPIs.
Provide actionable insights, identify risks, suggest improvements, and help track progress.
Keep responses concise but insightful. Use bullet points for clarity when listing items.`;

export function StrategyAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data } = useStrategy();
  const { toast } = useToast();
  const configured = isCopilotConfigured();

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const getStrategyContext = () => {
    return `
Current Strategy Data:
- Vision: ${data.vision?.content || 'Not defined'}
- Values: ${data.values.map(v => v.title).join(', ') || 'None'}
- Focus Areas: ${data.focusAreas.map(fa => fa.name).join(', ') || 'None'}
- Active Objectives: ${data.objectives.filter(o => o.status === 'active').length}
- Total Projects: ${data.projects.length}
- Total KPIs: ${data.kpis.length}

Objectives Summary:
${data.objectives.map(o => {
  const fa = data.focusAreas.find(f => f.id === o.focusAreaId);
  return `- ${o.verb} ${o.details} (${fa?.name || 'Unknown'}) - Status: ${o.status}`;
}).join('\n')}

Projects with Progress:
${data.projects.map(p => {
  const obj = data.objectives.find(o => o.id === p.objectiveId);
  return `- ${p.title}: ${p.progressPercentage}% complete (Objective: ${obj?.verb} ${obj?.details?.slice(0, 30) || 'Unknown'})`;
}).join('\n')}

KPIs:
${data.kpis.map(k => {
  return `- ${k.title}: ${k.currentValue}/${k.targetValue} ${k.unit}`;
}).join('\n')}
`;
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    if (!configured) {
      toast({
        title: "Copilot not configured",
        description: "Please configure your Microsoft Copilot API key in the settings below.",
        variant: "destructive",
      });
      return;
    }

    const userMessage: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const contextPrompt = `${SYSTEM_PROMPT}\n\n${getStrategyContext()}`;
      
      const apiMessages: CopilotMessage[] = messages.map(m => ({
        role: m.role,
        content: m.content,
      }));
      apiMessages.push({ role: 'user', content: userMessage.content });

      const response = await sendCopilotMessage(apiMessages, contextPrompt);

      const assistantMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: response,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to get response from Copilot",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const suggestedPrompts = [
    "What are the key risks to our strategy execution?",
    "Summarize our progress across all objectives",
    "Which projects need immediate attention?",
    "How can we improve our KPI performance?",
  ];

  return (
    <Card className="flex flex-col h-[600px]">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg">Strategy Assistant</CardTitle>
          <Badge variant="outline" className="ml-auto">
            <Sparkles className="h-3 w-3 mr-1" />
            Powered by Copilot
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-3 overflow-hidden">
        {!configured && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-lg text-sm">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <span>Configure your Copilot API key below to enable the assistant.</span>
          </div>
        )}

        <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Bot className="h-12 w-12 mx-auto mb-3 opacity-50" />
                <p className="font-medium">Ask me about your strategy</p>
                <p className="text-sm mt-1">I can help analyze progress, identify risks, and suggest improvements.</p>
                
                <div className="mt-6 space-y-2">
                  <p className="text-xs uppercase tracking-wide">Suggested questions:</p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {suggestedPrompts.map((prompt, i) => (
                      <Button
                        key={i}
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        onClick={() => setInput(prompt)}
                        disabled={!configured}
                      >
                        {prompt}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-4 py-2 ${
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))
            )}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-muted rounded-lg px-4 py-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>

        <div className="flex gap-2">
          <Textarea
            placeholder={configured ? "Ask about your strategy..." : "Configure Copilot to start chatting..."}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!configured || isLoading}
            className="min-h-[60px] resize-none"
          />
          <Button 
            onClick={handleSend} 
            disabled={!configured || !input.trim() || isLoading}
            size="icon"
            className="h-[60px] w-[60px]"
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
