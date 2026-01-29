import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { X, Send, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Message {
  id: string;
  role: 'assistant' | 'user';
  content: string;
}

interface SymptomChatbotProps {
  bodyPartId: string;
  bodyPartName: string;
  gender: 'male' | 'female';
  onClose: () => void;
}

const symptomQuestions = [
  "How would you describe the discomfort? Is it sharp, dull, burning, or throbbing?",
  "When did you first notice this symptom?",
  "On a scale of 1-10, how would you rate the intensity?",
  "Does movement or activity make it worse?",
  "Have you had any recent injuries or strain in this area?",
  "Is this a recurring issue, or is it new?",
  "Are you experiencing any other symptoms like fever, fatigue, or swelling?",
];

const SymptomChatbot: React.FC<SymptomChatbotProps> = ({
  bodyPartId,
  bodyPartName,
  gender,
  onClose,
}) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [riskLevel, setRiskLevel] = useState<'low' | 'medium' | 'high' | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial message
    setMessages([
      {
        id: '1',
        role: 'assistant',
        content: `I understand you're experiencing some concern with your ${bodyPartName.toLowerCase()}. Let me ask you a few questions to better understand your symptoms and provide guidance.\n\n${symptomQuestions[0]}`,
      },
    ]);
  }, [bodyPartName]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const analyzeResponses = () => {
    // Simple risk analysis based on responses
    const allResponses = messages
      .filter((m) => m.role === 'user')
      .map((m) => m.content.toLowerCase());
    
    const highRiskKeywords = ['severe', 'intense', '9', '10', 'unbearable', 'fever', 'swelling', 'injury'];
    const mediumRiskKeywords = ['moderate', 'recurring', 'worse', '6', '7', '8', 'dull'];
    
    let highRiskCount = 0;
    let mediumRiskCount = 0;

    allResponses.forEach((response) => {
      if (highRiskKeywords.some((kw) => response.includes(kw))) highRiskCount++;
      if (mediumRiskKeywords.some((kw) => response.includes(kw))) mediumRiskCount++;
    });

    if (highRiskCount >= 2) return 'high';
    if (highRiskCount >= 1 || mediumRiskCount >= 2) return 'medium';
    return 'low';
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    const nextIndex = currentQuestionIndex + 1;

    if (nextIndex < symptomQuestions.length) {
      setTimeout(() => {
        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: symptomQuestions[nextIndex],
          },
        ]);
        setCurrentQuestionIndex(nextIndex);
      }, 500);
    } else {
      // Analysis complete
      setTimeout(() => {
        const risk = analyzeResponses();
        setRiskLevel(risk);
        setIsComplete(true);
        
        const recommendations = {
          low: "Based on your responses, the symptoms appear to be mild. You may want to monitor the area, rest, and use over-the-counter remedies if needed. If symptoms persist beyond a week, consider consulting a healthcare provider.",
          medium: "Based on your responses, the symptoms suggest a moderate concern. We recommend scheduling an appointment with a healthcare provider within the next few days for a proper evaluation.",
          high: "Based on your responses, the symptoms indicate a significant concern that needs prompt attention. We strongly recommend seeking medical care as soon as possible, or visiting an urgent care facility.",
        };

        setMessages((prev) => [
          ...prev,
          {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `Thank you for answering all the questions. Here's my assessment:\n\n**Risk Level: ${risk.charAt(0).toUpperCase() + risk.slice(1)}**\n\n${recommendations[risk]}\n\n⚠️ **Disclaimer:** This tool does not provide medical diagnosis. It offers AI-assisted health guidance only. Always consult a qualified healthcare professional for medical advice.`,
          },
        ]);
      }, 500);
    }
  };

  const getRiskIcon = () => {
    switch (riskLevel) {
      case 'low':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'medium':
        return <AlertCircle className="w-5 h-5 text-amber-500" />;
      case 'high':
        return <AlertTriangle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getRiskColor = () => {
    switch (riskLevel) {
      case 'low':
        return 'bg-green-50 border-green-200 text-green-700';
      case 'medium':
        return 'bg-amber-50 border-amber-200 text-amber-700';
      case 'high':
        return 'bg-red-50 border-red-200 text-red-700';
      default:
        return '';
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-background lg:relative lg:border-l lg:border-border/50">
      {/* Header - Desktop: sticky, Mobile: fixed */}
      <div className="flex-shrink-0 border-b border-border/50 bg-background p-4 lg:p-5">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-foreground">Symptom Assessment</h3>
            <p className="text-sm text-muted-foreground mt-1">
              {bodyPartName} • {gender.charAt(0).toUpperCase() + gender.slice(1)}
            </p>
          </div>
          <Button 
            variant="ghost" 
            size="icon" 
            onClick={onClose}
            className="flex-shrink-0 ml-2"
          >
            <X className="w-5 h-5" />
          </Button>
        </div>
        
        {riskLevel && (
          <div className={cn("mt-3 flex items-center gap-2 px-3 py-2 rounded-lg border font-medium text-sm", getRiskColor())}>
            {getRiskIcon()}
            <span>Risk Level: {riskLevel.charAt(0).toUpperCase() + riskLevel.slice(1)}</span>
          </div>
        )}
      </div>
      
      {/* Messages Container - Scrollable */}
      <div className="flex-1 overflow-y-auto p-4 lg:p-5 space-y-4 min-h-0">
        {messages.map((message) => (
          <div
            key={message.id}
            className={cn(
              "flex",
              message.role === 'user' ? 'justify-end' : 'justify-start'
            )}
          >
            <div
              className={cn(
                "max-w-[85%] lg:max-w-[90%] rounded-2xl px-4 py-3 text-sm break-words",
                message.role === 'user'
                  ? 'bg-cyan-500 text-white rounded-br-md'
                  : 'bg-muted text-foreground rounded-bl-md'
              )}
            >
              <div className="whitespace-pre-wrap">{message.content}</div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Area - Fixed at bottom */}
      <div className="flex-shrink-0 border-t border-border/50 bg-background p-4 lg:p-5">
        {!isComplete && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex gap-2"
          >
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your response..."
              className="flex-1 text-sm"
              autoFocus
            />
            <Button 
              type="submit" 
              size="icon" 
              disabled={!input.trim()}
              className="flex-shrink-0"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        )}
        
        {isComplete && (
          <Button onClick={onClose} className="w-full" variant="default">
            Close Assessment
          </Button>
        )}
      </div>
    </div>
  );
};

export default SymptomChatbot;
