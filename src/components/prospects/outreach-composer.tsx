

'use client';

import { useState } from 'react';
import type { Prospect } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Sparkles, Send, Paperclip, Link as LinkIcon, Mail, MessageSquare, Phone } from 'lucide-react';
import { handleGenerateMessage, handleOptimizeMessage } from '@/lib/actions/prospects';
import { updateProspect } from '@/lib/data';
import { useRouter } from 'next/navigation';

type OutreachComposerProps = {
  prospect: Prospect;
};

export default function OutreachComposer({ prospect }: OutreachComposerProps) {
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<'email' | 'sms' | 'voice'>('email');
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const onGenerate = async () => {
    setIsLoading(true);
    try {
      const result = await handleGenerateMessage({
        prospectProfile: `${prospect.name}, ${prospect.title} at ${prospect.company}`,
        interactionHistory: prospect.interactionHistory.map(i => i.description).join('\n'),
        campaignGoals: 'Book a demo for our new product.',
        messageType: channel,
      });
      if(result.message) {
        setMessage(result.message);
        toast({ title: 'Message Generated', description: 'AI has crafted a personalized message.' });
      } else {
        throw new Error("Failed to generate message");
      }
    } catch (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'Could not generate message.' });
    } finally {
      setIsLoading(false);
    }
  };
  
  const onOptimize = async () => {
    if (!message) {
        toast({ variant: 'destructive', title: 'Error', description: 'Please enter a message to optimize.' });
        return;
    }
    setIsLoading(true);
    try {
        const result = await handleOptimizeMessage({
            prospectId: prospect.id,
            engagementData: {
                ...prospect.engagementData,
                interactionHistory: prospect.interactionHistory.map(i => i.description)
            },
            currentMessage: message,
            currentChannel: channel,
        });

        if (result.optimizedMessage) {
            setMessage(result.optimizedMessage);
            setChannel(result.recommendedChannel as 'email' | 'sms' | 'voice');
            toast({ title: 'Message Optimized', description: `Channel switched to ${result.recommendedChannel} for better engagement.` });
        } else {
            throw new Error("Failed to optimize message");
        }
    } catch (error) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not optimize message.' });
    } finally {
      setIsLoading(false);
    }
  };
  
  const onSend = async () => {
    setIsLoading(true);
    try {
      const newInteraction = {
        id: `int-${Date.now()}`,
        type: channel,
        timestamp: new Date().toISOString(),
        description: `Sent ${channel}: "${message.substring(0, 50)}..."`,
        icon: channel === 'email' ? 'Mail' : channel === 'sms' ? 'MessageSquare' : 'Phone',
        details: { message }
      };

      const updatedHistory = [newInteraction, ...prospect.interactionHistory];
      await updateProspect(prospect.id, { interactionHistory: updatedHistory, lastContacted: new Date().toISOString() });
      
      toast({ title: `${channel.charAt(0).toUpperCase() + channel.slice(1)} Sent!`, description: 'The interaction has been logged in the timeline.' });
      setMessage('');
      router.refresh();
    } catch (error) {
       toast({ variant: 'destructive', title: 'Error', description: 'Could not send the message.' });
    } finally {
       setIsLoading(false);
    }
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>Manually Trigger AI Outreach</CardTitle>
        <CardDescription>Craft a specific message and have the AI agent send it immediately. You can use the AI to help write or refine your message.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid gap-2">
            <Label htmlFor="channel">Channel</Label>
            <Select value={channel} onValueChange={(value) => setChannel(value as 'email' | 'sms' | 'voice')}>
            <SelectTrigger id="channel" className="w-[180px]">
                <SelectValue placeholder="Select channel" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="email">Email</SelectItem>
                <SelectItem value="sms">SMS</SelectItem>
                <SelectItem value="voice">Voice Script</SelectItem>
            </SelectContent>
            </Select>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="message">Message</Label>
          <Textarea
            id="message"
            placeholder={`I wish ${prospect.agentName} would say...`}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={8}
          />
        </div>
        <div className="flex flex-col gap-4">
            <div className="flex flex-wrap gap-2">
                <Button onClick={onGenerate} disabled={isLoading} variant="outline" size="sm">
                    <Wand2 className="mr-2 h-4 w-4" />
                    {isLoading ? 'Generating...' : 'Generate with AI'}
                </Button>
                <Button onClick={onOptimize} disabled={isLoading || !message} variant="outline" size="sm">
                    <Sparkles className="mr-2 h-4 w-4" />
                    {isLoading ? 'Optimizing...' : 'Refine with AI'}
                </Button>
                <Button variant="outline" size="sm" disabled><Paperclip className="mr-2 h-4 w-4" /> Attach File</Button>
                <Button variant="outline" size="sm" disabled><LinkIcon className="mr-2 h-4 w-4" /> Insert Link</Button>
            </div>
            <Button onClick={onSend} disabled={isLoading || !message} size="lg">
              <Send className="mr-2 h-4 w-4" />
              Send from {prospect.agentName}
            </Button>
        </div>
      </CardContent>
    </Card>
  );
}
