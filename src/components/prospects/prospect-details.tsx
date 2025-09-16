
'use client';

import * as React from 'react';
import { notFound } from 'next/navigation';
import ProspectHeader from '@/components/prospects/prospect-header';
import EngagementTimeline from '@/components/prospects/engagement-timeline';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { Prospect } from '@/lib/types';
import { Mail, MessageSquare, Phone, MousePointerClick, Flame, Calendar, Info, FileText, Ticket, Bot, Trash2, Loader2, ExternalLink, Link as LinkIcon, CheckCircle } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import OutreachComposer from '@/components/prospects/outreach-composer';
import { handleSummarizeActivity, handleGenerateHvoLandingPage } from '@/lib/actions/prospects';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { ProspectPageSkeleton } from '@/components/prospects/prospect-page-skeleton';
import { getProspect, updateProspect, getCampaign } from '@/lib/data';
import { useToast } from '@/hooks/use-toast';

const iconMap: { [key: string]: LucideIcon } = {
  Mail,
  MessageSquare,
  Phone,
  MousePointerClick,
  FileText,
  Ticket,
  Info,
  Calendar,
  Bot,
};

const getIconName = (icon: LucideIcon | string): string => {
  if (typeof icon === 'string') {
    return icon;
  }
  const a = (icon as any);
  if (a.displayName) return a.displayName;

  const key = Object.keys(iconMap).find(key => iconMap[key] === icon);
  return key || 'Info';
};

const scoringRules = {
    'Email opened.': 5,
    'Clicked link to personalized landing page.': 10,
    'Agent sent follow-up SMS about the case study.': 2,
    'Agent sent email with "Acme Corp Case Study" attached.': 8,
    'Viewed personalized video on landing page.': 15,
    'Had 5-minute call with agent.': 20,
    'Agent left voicemail about integration capabilities.': 7,
    'Filled out "Contact Us" form on landing page.': 25,
    'default': 3,
};

type ScoringEvent = {
    item: string;
    score: number;
}

const generateScoringBreakdown = (interactions: Prospect['interactionHistory']): ScoringEvent[] => {
    const breakdown: ScoringEvent[] = [];
    const interactionDescriptions = new Set<string>();

    interactions.forEach(interaction => {
        if (!interactionDescriptions.has(interaction.description)) {
            const scoreKey = Object.keys(scoringRules).find(key => interaction.description.includes(key.replace('.', ''))) || 'default';
            const score = scoringRules[scoreKey as keyof typeof scoringRules];
            breakdown.push({ item: interaction.description, score: score });
            interactionDescriptions.add(interaction.description);
        }
    });

    return breakdown;
};

export function ProspectDetails({ prospect: initialProspect }: { prospect: Prospect }) {
    const [prospect, setProspect] = React.useState<Prospect>(initialProspect);
    const [aiSummary, setAiSummary] = React.useState<{summary: string} | null>(null);
    const [loadingSummary, setLoadingSummary] = React.useState(true);
    const [isGeneratingHVO, setIsGeneratingHVO] = React.useState(false);
    const [removalReason, setRemovalReason] = React.useState('not-a-fit');
    const { toast } = useToast();

    React.useEffect(() => {
        setProspect(initialProspect);
    }, [initialProspect]);

    React.useEffect(() => {
        async function fetchSummary() {
            setLoadingSummary(true);
            try {
                const summary = await handleSummarizeActivity({
                    prospectId: prospect.id,
                    prospectName: prospect.name,
                    interactionHistory: prospect.interactionHistory.map(i => i.description),
                });
                setAiSummary(summary);
            } catch (error) {
                console.error("Failed to fetch AI summary:", error);
                setAiSummary({ summary: "Could not load AI summary at this time." });
            } finally {
                setLoadingSummary(false);
            }
        }
        fetchSummary();
    }, [prospect]);

    const handleUpdateStatus = async () => {
        const newStatus = removalReason === 'converted' ? 'Converted' : 'Not Interested';
        try {
            await updateProspect(prospect.id, { status: newStatus });
            toast({
                title: 'Prospect Status Updated',
                description: `${prospect.name} has been marked as '${newStatus}'.`,
            });
            // router.push('/prospects');
        } catch (e) {
            toast({
                variant: 'destructive',
                title: 'Error',
                description: 'Could not update the prospect status. Please try again.',
            });
        }
    }
    
    const onGenerateHVO = async () => {
        setIsGeneratingHVO(true);
        try {
            const campaign = await getCampaign(prospect.campaignId);
            if (!campaign) {
                throw new Error("Campaign not found");
            }
            const result = await handleGenerateHvoLandingPage({
                prospectName: prospect.name,
                prospectCompany: prospect.company,
                prospectTitle: prospect.title,
                campaignGoal: campaign.goal,
                companyName: campaign.companyName,
            });
            
            if (result.htmlContent) {
                const blob = new Blob([result.htmlContent], { type: 'text/html' });
                const url = URL.createObjectURL(blob);
                 toast({
                    title: "HVO Page Generated!",
                    description: "Your personalized landing page is ready.",
                    action: <Button asChild variant="secondary"><a href={url} target="_blank" rel="noopener noreferrer"><ExternalLink className="mr-2 h-4 w-4" />View Page</a></Button>,
                    duration: 10000,
                });
            } else {
                 throw new Error("Failed to generate HTML content");
            }

        } catch (e) {
             toast({
                variant: 'destructive',
                title: 'Error Generating Page',
                description: 'Could not create the HVO landing page. Please try again.',
            });
        } finally {
            setIsGeneratingHVO(false);
        }
    }

  const interactionsWithIcons = prospect.interactionHistory.map(interaction => ({
    ...interaction,
    icon: iconMap[interaction.icon as string] || Info,
  })).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  const scoringBreakdown = generateScoringBreakdown(prospect.interactionHistory);

  return (
    <div className="flex flex-col h-full">
      <ProspectHeader prospect={prospect} />
      <div className="grid gap-6 lg:grid-cols-3 mt-6">
        
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Overview</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Prospect Details */}
                        <div>
                            <h3 className="font-semibold text-lg mb-2">Prospect Details</h3>
                            <ul className="space-y-3 text-sm">
                                <li className="flex items-center gap-3">
                                    <Mail className="h-4 w-4 text-muted-foreground" />
                                    <a href={`mailto:${prospect.email}`} className="hover:text-primary transition-colors">
                                        {prospect.email}
                                    </a>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Phone className="h-4 w-4 text-muted-foreground" />
                                    <span>{prospect.phone}</span>
                                </li>
                                <li className="flex items-center gap-3">
                                    <Info className="h-4 w-4 text-muted-foreground" />
                                    <span>Assigned Agent: <span className="font-semibold">{prospect.agentName}</span></span>
                                </li>
                                <li className="pt-2">
                                     <div className="flex flex-wrap gap-2">
                                        <Button variant="outline" size="sm" onClick={onGenerateHVO} disabled={isGeneratingHVO}>
                                            {isGeneratingHVO ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LinkIcon className="mr-2 h-4 w-4" />}
                                            {isGeneratingHVO ? 'Generating...' : 'Generate HVO Page'}
                                        </Button>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                    Update Status
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Update Prospect Status</AlertDialogTitle>
                                                    <AlertDialogDescription>
                                                        This action will permanently change the status of this prospect. Select a reason below.
                                                    </AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <div className="py-4">
                                                    <RadioGroup defaultValue="not-a-fit" onValueChange={setRemovalReason}>
                                                         <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="converted" id="r1" />
                                                            <Label htmlFor="r1" className="flex items-center gap-2"><CheckCircle className="text-green-500"/>Mark as Converted</Label>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="not-a-fit" id="r2" />
                                                            <Label htmlFor="r2">Not a fit / Bad timing</Label>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="bad-contact" id="r3" />
                                                            <Label htmlFor="r3">Bad contact information</Label>
                                                        </div>
                                                        <div className="flex items-center space-x-2">
                                                            <RadioGroupItem value="other" id="r4" />
                                                            <Label htmlFor="r4">Other reason</Label>
                                                        </div>
                                                    </RadioGroup>
                                                </div>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={handleUpdateStatus}>Update Status</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                     </div>
                                </li>
                            </ul>
                        </div>
                        {/* Engagement & Status */}
                        <div>
                            <h3 className="font-semibold text-lg mb-2">Engagement & Status</h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Score</span>
                                    <Badge variant="secondary" className="text-base bg-green-100 text-green-800">{prospect.score}</Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Engagement Tier</span>
                                    <span className="font-semibold flex items-center gap-1"><Flame className="h-4 w-4 text-orange-500"/> Highly Engaged</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Status</span>
                                    <span className="font-semibold text-right">{prospect.status}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                    <span className="text-muted-foreground">Last Step</span>
                                    <span className="font-semibold text-right">{prospect.interactionHistory[0]?.description}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <Separator />
                    {/* AI Summary */}
                     <div>
                        <h3 className="font-semibold text-lg mb-2 flex items-center gap-2">
                           <Bot className="h-5 w-5 text-primary" /> What's going on with {prospect.name}?
                        </h3>
                         <div className="prose prose-sm max-w-none text-foreground">
                            <p className="text-muted-foreground">From {prospect.agentName}:</p>
                             {loadingSummary ? (
                                <Skeleton className="h-5 w-3/4" />
                             ) : (
                                <p>{aiSummary?.summary}</p>
                             )}
                        </div>
                    </div>
                </CardContent>
            </Card>

           <OutreachComposer prospect={prospect} />
           
             <Card>
                <CardHeader>
                    <CardTitle>Scoring Breakdown</CardTitle>
                    <CardDescription>Total: {prospect.score}</CardDescription>
                </CardHeader>
                <CardContent>
                   <ul className="space-y-2 text-sm text-muted-foreground list-disc pl-4">
                        {scoringBreakdown.map((item, index) => (
                            <li key={index}>
                                <span className="text-foreground">{item.item}:</span> <span className="font-semibold text-green-600">+{item.score}</span>
                            </li>
                        ))}
                    </ul>
                </CardContent>
            </Card>
        </div>

        {/* Right Column */}
        <div className="lg:col-span-1 space-y-6">
             <Card>
                <CardHeader>
                    <CardTitle>Timeline</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        <Separator />
                        <div className="bg-muted p-4 rounded-lg">
                            <Label htmlFor="add-note" className="text-sm font-medium">Add Details</Label>
                            <Textarea id="add-note" placeholder={`Add important information to train ${prospect.agentName}`} rows={3} className="mt-1"/>
                            <Button size="sm" className="mt-2">Add Note</Button>
                        </div>
                        <Separator />
                        <EngagementTimeline interactions={interactionsWithIcons} />
                    </div>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
