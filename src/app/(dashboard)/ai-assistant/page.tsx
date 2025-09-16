
'use client';

import * as React from 'react';
import { Bot, User, Send, Loader2 } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import { useRole } from '@/hooks/use-role';
import { handleAskAIAssistant } from '@/lib/actions/prospects';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'bot';
}

export default function AIAssistantPage() {
    const { userProfile } = useRole();
    const [messages, setMessages] = React.useState<Message[]>([]);
    const [input, setInput] = React.useState('');
    const [isLoading, setIsLoading] = React.useState(false);
    const scrollAreaRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        if(scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { id: `user-${Date.now()}`, text: input, sender: 'user' };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const result = await handleAskAIAssistant(input);
            const botMessage: Message = { id: `bot-${Date.now()}`, text: result.answer, sender: 'bot' };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            const errorMessage: Message = { id: `bot-error-${Date.now()}`, text: "Sorry, I'm having trouble connecting right now. Please try again later.", sender: 'bot' };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full w-full max-w-4xl mx-auto">
            <header className="mb-4 text-center">
                 <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 mb-4 ring-4 ring-primary/20">
                    <Bot className="h-8 w-8 text-primary" />
                </div>
                <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
                <p className="text-muted-foreground mt-1">
                    Ask me anything about the platform. How to create campaigns, manage prospects, and more.
                </p>
            </header>
            <main className="flex-1 flex flex-col border rounded-lg bg-card overflow-hidden">
                <ScrollArea className="flex-1 p-4" ref={scrollAreaRef}>
                    <div className="space-y-6">
                        {messages.map((message) => (
                            <div key={message.id} className={cn('flex items-start gap-3', message.sender === 'user' ? 'justify-end' : '')}>
                                {message.sender === 'bot' && (
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback><Bot /></AvatarFallback>
                                    </Avatar>
                                )}
                                <div className={cn(
                                    'max-w-xs md:max-w-md lg:max-w-lg px-4 py-2.5 rounded-2xl', 
                                    message.sender === 'user' ? 'bg-primary text-primary-foreground rounded-br-none' : 'bg-muted rounded-bl-none'
                                )}>
                                    <p className="text-sm whitespace-pre-wrap">{message.text}</p>
                                </div>
                                 {message.sender === 'user' && userProfile && (
                                    <Avatar className="h-8 w-8">
                                        <AvatarImage src={userProfile.avatarUrl} alt={userProfile.name || ''} data-ai-hint="person" />
                                        <AvatarFallback>{userProfile.name?.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                                    </Avatar>
                                )}
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex items-start gap-3">
                                <Avatar className="h-8 w-8">
                                    <AvatarFallback><Bot /></AvatarFallback>
                                </Avatar>
                                <div className="px-4 py-3 rounded-2xl bg-muted rounded-bl-none">
                                    <Loader2 className="h-5 w-5 animate-spin" />
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>
                <form onSubmit={handleSendMessage} className="border-t p-4 bg-card">
                    <div className="relative">
                        <Input
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="Ask a question..."
                            className="pr-12"
                            disabled={isLoading}
                        />
                        <Button type="submit" size="icon" className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8" disabled={isLoading || !input.trim()}>
                            <Send className="h-4 w-4" />
                        </Button>
                    </div>
                </form>
            </main>
        </div>
    );
}
