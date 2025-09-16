
'use server';

import {
  generatePersonalizedMessages,
  GeneratePersonalizedMessagesInput,
  GeneratePersonalizedMessagesOutput,
} from '@/ai/flows/generate-personalized-messages';
import {
  optimizeContentRealTime,
  OptimizeContentRealTimeInput,
  OptimizeContentRealTimeOutput,
} from '@/ai/flows/optimize-content-realtime';
import {
  summarizeProspectActivity,
  SummarizeProspectActivityInput,
  SummarizeProspectActivityOutput,
} from '@/ai/flows/summarize-prospect-activity';
import {
  askAIAssistant,
  AIAssistantInput,
  AIAssistantOutput,
} from '@/ai/flows/ai-assistant-flow';
import {
    generateHvoLandingPage,
    GenerateHvoLandingPageInput,
    GenerateHvoLandingPageOutput,
} from '@/ai/flows/generate-hvo-landing-page';

import { z } from 'zod';

const generateMessageSchema = z.object({
  prospectProfile: z.string(),
  interactionHistory: z.string(),
  campaignGoals: z.string(),
  messageType: z.enum(['email', 'sms', 'voice']),
});

const optimizeMessageSchema = z.object({
  prospectId: z.string(),
  engagementData: z.object({
    emailOpenRate: z.number(),
    clickThroughRate: z.number(),
    smsResponseRate: z.number(),
    voiceCallDuration: z.number(),
    preferredChannel: z.string(),
    interactionHistory: z.array(z.string()),
  }),
  currentMessage: z.string(),
  currentChannel: z.enum(['email', 'sms', 'voice']),
});

const summarizeActivitySchema = z.object({
  prospectId: z.string(),
  prospectName: z.string(),
  interactionHistory: z.array(z.string()),
});

const aiAssistantSchema = z.string().min(1, 'Question cannot be empty.');

const generateHvoLandingPageSchema = z.object({
  prospectName: z.string(),
  prospectCompany: z.string(),
  prospectTitle: z.string(),
  campaignGoal: z.string(),
  companyName: z.string(),
});


export async function handleGenerateMessage(
  data: GeneratePersonalizedMessagesInput
): Promise<GeneratePersonalizedMessagesOutput> {
  generateMessageSchema.parse(data);
  return await generatePersonalizedMessages(data);
}

export async function handleOptimizeMessage(
  data: OptimizeContentRealTimeInput
): Promise<OptimizeContentRealTimeOutput> {
  optimizeMessageSchema.parse(data);
  return await optimizeContentRealTime(data);
}

export async function handleSummarizeActivity(
  data: SummarizeProspectActivityInput
): Promise<SummarizeProspectActivityOutput> {
    summarizeActivitySchema.parse(data);
    return await summarizeProspectActivity(data);
}

export async function handleAskAIAssistant(
    question: AIAssistantInput
): Promise<AIAssistantOutput> {
    aiAssistantSchema.parse(question);
    return await askAIAssistant(question);
}

export async function handleGenerateHvoLandingPage(
  data: GenerateHvoLandingPageInput
): Promise<GenerateHvoLandingPageOutput> {
  generateHvoLandingPageSchema.parse(data);
  return await generateHvoLandingPage(data);
}
