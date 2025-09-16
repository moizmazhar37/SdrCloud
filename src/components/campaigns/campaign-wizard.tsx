
'use client';

import * as React from 'react';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { ArrowLeft, ArrowRight, Check as CheckIcon, PlusCircle, Trash2, Bot, Megaphone, Target, Mail, MessageSquare, Phone, Video, FileText, Settings, Database, Edit, Star, Upload, Loader2 } from 'lucide-react';
import { Checkbox } from '../ui/checkbox';
import { Textarea } from '../ui/textarea';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { createCampaign, uploadFile } from '@/lib/data';
import type { Campaign, VideoTemplate, LandingPageTemplate, CampaignDocument } from '@/lib/types';
import { useRole } from '@/hooks/use-role';
import { getVideoTemplates, getLandingPageTemplates } from '@/lib/data';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Switch } from '../ui/switch';
import { Separator } from '../ui/separator';

const activityScoreSchema = z.object({
  activity: z.string(),
  score: z.number(),
});

const engagementThresholdSchema = z.object({
  low: z.number(),
  medium: z.number(),
  high: z.number(),
});

const triggerAssetSchema = z.object({
  source: z.string().url({ message: "Please enter a valid URL." }),
  trigger: z.string().min(1, "Please select a trigger."),
});

const documentSchema = z.object({
    name: z.string(),
    path: z.string(),
});

const campaignSchema = z.object({
  campaignName: z.string().min(3, 'Campaign name must be at least 3 characters.'),
  campaignDescription: z.string().min(1, 'Please select a target audience.'),
  trainingText: z.string().optional(),
  
  channels: z.object({
    email: z.boolean().default(true),
    sms: z.boolean().default(true),
    voice: z.boolean().default(true),
  }),
  firstContactWith: z.enum(['email', 'sms', 'voice']).default('email'),
  firstOutreachTraining: z.string().optional(),
  
  creativeTools: z.object({
      video: z.boolean().default(false),
      landingPage: z.boolean().default(false),
  }),
  videoEngagementLevel: z.string().optional(),
  landingPageEngagementLevel: z.string().optional(),
  videoTemplate: z.string().optional(),
  landingPageTemplate: z.string().optional(),
  
  triggerBasedAssets: z.array(triggerAssetSchema).optional(),

  maxTouchesPerDay: z.number().default(6),
  maxCallsPerDay: z.number().default(2),
  maxNewSmsConversationsPerDay: z.number().default(2),
  maxEmailsPerDay: z.number().default(2),
  maxTotalTouchesPerWeek: z.number().min(1).default(20),
  respectTimezone: z.boolean().default(true),
  allowedHoursStart: z.string().default('9:00 AM'),
  allowedHoursEnd: z.string().default('5:00 PM'),
  minWaitTimeAfterEmailReply: z.number().min(0).default(60),
  minWaitTimeAfterSmsReply: z.number().min(0).default(5),
  
  activityScores: z.array(activityScoreSchema),
  engagementThresholds: engagementThresholdSchema,

  agentName: z.string().min(1, 'AI Agent name is required.'),
  monthlyCreditLimit: z.number().min(0, 'Credit limit must be a positive number.'),
  assignedUserEmail: z.string().email('Please enter a valid email for the assigned user.'),
  voiceModel: z.string().min(1, 'Please select a voice model.'),
  maxActiveProspects: z.number().min(1).default(100),
  autoReplaceProspects: z.boolean().default(true),
  autoPauseBounceRate: z.number().min(0).max(100).default(5),
  autoPauseOnNegativeSentiment: z.boolean().default(true),


  prospectDataSource: z.string().default('google-sheets'),
  agentTrainingUrls: z.array(z.object({ value: z.string().url({ message: "Please enter a valid URL." }) })).optional(),
  documents: z.array(documentSchema).optional(),
  goalAchievedAction: z.string().default('move-to-another-campaign'),
  moveToCampaignId: z.string().optional(),
  prospectOptsOutAction: z.string().default('remove-and-alert'),
});

type CampaignFormValues = z.infer<typeof campaignSchema>;

const steps = [
  { id: 'campaign', name: 'Campaign Details', icon: Megaphone, fields: ['campaignName', 'campaignDescription', 'trainingText'] },
  { id: 'assets', name: 'Campaign Assets & Channels', icon: Settings, fields: ['channels', 'firstContactWith', 'creativeTools', 'videoTemplate', 'landingPageTemplate', 'videoEngagementLevel', 'landingPageEngagementLevel', 'triggerBasedAssets'] },
  { id: 'rules', name: 'Outreach Rules', icon: Target, fields: ['maxTouchesPerDay', 'maxCallsPerDay', 'maxNewSmsConversationsPerDay', 'maxEmailsPerDay', 'maxTotalTouchesPerWeek', 'respectTimezone', 'allowedHoursStart', 'allowedHoursEnd', 'minWaitTimeAfterEmailReply', 'minWaitTimeAfterSmsReply'] },
  { id: 'scoring', name: 'Scoring & Engagement', icon: Star, fields: ['activityScores', 'engagementThresholds'] },
  { id: 'agent', name: 'Add Your First Agent to this Campaign', icon: Bot, fields: ['agentName', 'monthlyCreditLimit', 'assignedUserEmail', 'voiceModel', 'maxActiveProspects', 'autoReplaceProspects', 'autoPauseBounceRate', 'autoPauseOnNegativeSentiment'] },
  { id: 'training', name: 'Data & Training', icon: Database, fields: ['prospectDataSource', 'agentTrainingUrls', 'documents', 'goalAchievedAction', 'moveToCampaignId', 'prospectOptsOutAction'] },
];

const elevenLabsVoices = [
    { id: 'Adam', name: 'ElevenLabs: Adam' },
    { id: 'Antoni', name: 'ElevenLabs: Antoni' },
    { id: 'Arnold', name: 'ElevenLabs: Arnold' },
    { id: 'Bella', name: 'ElevenLabs: Bella' },
    { id: 'Brian', name: 'ElevenLabs: Brian' },
    { id: 'Domi', name: 'ElevenLabs: Domi' },
    { id: 'Elli', name: 'ElevenLabs: Elli' },
    { id: 'Josh', name: 'ElevenLabs: Josh' },
    { id: 'Rachel', name: 'ElevenLabs: Rachel' },
    { id: 'Sam', name: 'ElevenLabs: Sam' },
    { id: 'Serena', name: 'ElevenLabs: Serena' },
];

const campaignGoals = [
    'Book a Meeting', 'Qualify a Lead', 'Collect Contact Information', 'Gather Feedback or Reviews',
    'Drive Website Traffic', 'Engage Cold Prospects', 'Follow Up on Inbound Interest', 'Send Product or Service Information',
    'Schedule a Demo or Tour', 'Upsell an Existing Customer', 'Cross-Sell Complementary Products', 'Re-Engage Dormant Leads',
    'Promote a Limited-Time Offer or Discount', 'Confirm Event Attendance or RSVP', 'Encourage Profile Claim or Account Creation',
    'Drive Registration to a Webinar or Class', 'Collect Required Documents or Forms', 'Recruit Partners or Affiliates',
    'Distribute Surveys or Assessments', 'Educate or Onboard New Users'
];

const engagementLevels = ['No', 'Low', 'Medium', 'High'];

const defaultActivityScores = [
  { activity: 'Email Opened', score: 2 },
  { activity: 'Email Replied', score: 10 },
  { activity: 'Link Clicked (Email/SMS)', score: 5 },
  { activity: 'SMS Replied', score: 8 },
  { activity: 'Phone Call (per minute)', score: 1 },
  { activity: 'Video Started', score: 3 },
  { activity: 'Video Completed', score: 10 },
  { activity: 'Landing Page Viewed', score: 7 },
  { activity: 'Form Submitted', score: 20 },
];

interface CampaignWizardProps {
    allCampaigns: Campaign[];
}

export function CampaignWizard({ allCampaigns }: CampaignWizardProps) {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [previousStep, setPreviousStep] = React.useState(0);
  const [videoTemplates, setVideoTemplates] = React.useState<VideoTemplate[]>([]);
  const [landingPageTemplates, setLandingPageTemplates] = React.useState<LandingPageTemplate[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const { setBreadcrumbs } = useBreadcrumbs();
  const router = useRouter();
  const { userProfile } = useRole();
  
  React.useEffect(() => {
    async function fetchTemplates() {
        const [videoData, lpData] = await Promise.all([
            getVideoTemplates(),
            getLandingPageTemplates()
        ]);
        setVideoTemplates(videoData);
        setLandingPageTemplates(lpData);
    }
    fetchTemplates();
  }, []);

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Campaigns', href: '/campaigns' },
      { label: 'New', href: '/campaigns/new' },
    ]);
  }, [setBreadcrumbs]);

  const form = useForm<CampaignFormValues>({
    resolver: zodResolver(campaignSchema),
    defaultValues: {
      campaignName: '',
      campaignDescription: undefined,
      trainingText: '',
      channels: { email: true, sms: true, voice: true },
      firstContactWith: 'email',
      firstOutreachTraining: '',
      creativeTools: { video: false, landingPage: false },
      videoTemplate: undefined,
      landingPageTemplate: undefined,
      videoEngagementLevel: 'Medium',
      landingPageEngagementLevel: 'High',
      triggerBasedAssets: [],
      maxTouchesPerDay: 6,
      maxCallsPerDay: 2,
      maxNewSmsConversationsPerDay: 2,
      maxEmailsPerDay: 2,
      maxTotalTouchesPerWeek: 20,
      respectTimezone: true,
      allowedHoursStart: '9:00 AM',
      allowedHoursEnd: '5:00 PM',
      minWaitTimeAfterEmailReply: 60,
      minWaitTimeAfterSmsReply: 5,
      activityScores: defaultActivityScores,
      engagementThresholds: { low: 10, medium: 25, high: 50 },
      agentName: 'Sales AI Agent',
      monthlyCreditLimit: 2000,
      assignedUserEmail: '',
      voiceModel: 'Bella',
      maxActiveProspects: 100,
      autoReplaceProspects: true,
      autoPauseBounceRate: 5,
      autoPauseOnNegativeSentiment: true,
      prospectDataSource: 'google-sheets',
      agentTrainingUrls: [{ value: '' }],
      documents: [],
      goalAchievedAction: 'move-to-another-campaign',
      moveToCampaignId: undefined,
      prospectOptsOutAction: 'remove-and-alert',
    },
  });

  const { fields: trainingUrlFields, append: appendTrainingUrl, remove: removeTrainingUrl } = useFieldArray({
    name: "agentTrainingUrls",
    control: form.control,
  });

   const { fields: assetFields, append: appendAsset, remove: removeAsset } = useFieldArray({
    name: "triggerBasedAssets",
    control: form.control,
  });

  const { fields: documentFields, append: appendDocument, remove: removeDocument } = useFieldArray({
    name: "documents",
    control: form.control,
  });
  
  const creativeTools = form.watch('creativeTools');
  const firstContactMethod = form.watch('firstContactWith');
  const engagementThresholds = form.watch('engagementThresholds');
  const goalAction = form.watch('goalAchievedAction');

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0) {
      return;
    }
    const file = event.target.files[0];
    setIsUploading(true);
    toast({ title: 'Uploading document...', description: file.name });
    try {
      const filePath = `campaign-wizards/${userProfile?.id}/${Date.now()}-${file.name}`;
      const downloadURL = await uploadFile(file, filePath);
      appendDocument({ name: file.name, path: downloadURL });
      toast({ title: 'Upload successful!', description: `${file.name} has been added.` });
    } catch (error) {
      console.error("Upload failed:", error);
      toast({ variant: 'destructive', title: 'Upload failed', description: 'Could not upload the document.' });
    } finally {
      setIsUploading(false);
      if(fileInputRef.current) fileInputRef.current.value = '';
    }
  };


  const nextStep = async () => {
    const fieldsToValidate = steps[currentStep].fields;
    const isValid = fieldsToValidate ? await form.trigger(fieldsToValidate as any) : true;
    
    if (isValid) {
      if (currentStep < steps.length - 1) {
        setPreviousStep(currentStep);
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
        setPreviousStep(currentStep);
        setCurrentStep(currentStep - 1);
    }
  };

  async function onSubmit(values: CampaignFormValues) {
    const newCampaign: Omit<Campaign, 'id'> = {
        name: values.campaignName,
        goal: values.campaignDescription,
        status: 'Active',
        prospects: 0,
        conversionRate: 0,
        channels: values.channels,
        creativeTools: values.creativeTools,
        videoTemplate: values.videoTemplate,
        landingPageTemplate: values.landingPageTemplate,
        documents: values.documents,
        sellerName: 'Unassigned',
        companyName: userProfile?.companyName,
    };

    try {
        await createCampaign(newCampaign);
        toast({
            title: 'Campaign Created!',
            description: `The "${values.campaignName}" campaign has been successfully created.`,
        });
        router.push('/campaigns');
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'There was a problem creating the campaign. Please try again.',
        });
    }
  }
  
  const delta = currentStep - previousStep;

  return (
    <FormProvider {...form}>
    <div className="flex flex-col gap-8">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Create a Campaign</h1>
            <p className="text-muted-foreground mt-1">Follow the steps to configure your new sales campaign and AI agent.</p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <nav className="flex flex-col">
            {steps.map((step, index) => (
                <button
                key={step.id}
                onClick={() => setCurrentStep(index)}
                className={cn(
                    'flex items-center gap-3 p-3 text-left transition-colors rounded-lg',
                    currentStep === index ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                    index > 0 && 'border-t border-transparent',
                )}
                >
                <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', currentStep > index || form.formState.isSubmitSuccessful ? 'bg-green-500 text-white' : currentStep === index ? 'bg-primary-foreground text-primary' : 'bg-muted-foreground/20 text-muted-foreground')}>
                    {currentStep > index || form.formState.isSubmitSuccessful ? <CheckIcon className="h-5 w-5" /> : <step.icon className="h-5 w-5" />}
                </div>
                <div>
                    <p className="text-sm font-medium">{step.name}</p>
                    <p className={cn("text-xs", currentStep === index ? "text-primary-foreground/80" : "text-muted-foreground")}>{`Step ${index + 1}`}</p>
                </div>
                </button>
            ))}
            </nav>

            <div className="md:col-span-3">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Card>
                        <AnimatePresence initial={false} custom={delta}>
                            <motion.div
                                key={currentStep}
                                custom={delta}
                                initial={{ opacity: 0, x: delta > 0 ? 50 : -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: delta > 0 ? -50 : 50 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                            >
                                <CardHeader>
                                    <CardTitle>{steps[currentStep].name}</CardTitle>
                                    <CardDescription>
                                        { currentStep === 0 && "Define the name and primary goal of your campaign."}
                                        { currentStep === 1 && "Select the communication channels and creative tools the AI agent can use." }
                                        { currentStep === 2 && "Set daily limits for how many times the agent can contact an individual prospect."}
                                        { currentStep === 3 && "Define how prospect engagement is scored and what constitutes different levels of interest." }
                                        { currentStep === 4 && "Add your first agent here. If you need more than one agent in this campaign, you can clone this agent later."}
                                        { currentStep === 5 && "Provide data sources and training materials for your agent."}
                                    </CardDescription>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {currentStep === 0 && (
                                        <>
                                        <FormField control={form.control} name="campaignName" render={({ field }) => (<FormItem><FormLabel>Campaign Name</FormLabel><FormControl><Input {...field} placeholder="e.g., Q4 Enterprise Push" /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="campaignDescription" render={({ field }) => (
                                            <FormItem>
                                            <FormLabel>Campaign Goal</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl><SelectTrigger><SelectValue placeholder="Select a primary goal" /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                    {campaignGoals.map(goal => (
                                                        <SelectItem key={goal} value={goal}>{goal}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                            </FormItem>
                                        )}
                                        />
                                        <FormField
                                            control={form.control}
                                            name="trainingText"
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Campaign Training</FormLabel>
                                                    <FormControl>
                                                        <Textarea
                                                        placeholder="Provide specific instructions, talking points, or context for the AI agent..."
                                                        className="resize-y"
                                                        {...field}
                                                        rows={5}
                                                        />
                                                    </FormControl>
                                                    <FormDescription>
                                                        This text will be used to give the AI agent specific instructions for this campaign.
                                                    </FormDescription>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        </>
                                    )}

                                    {currentStep === 1 && (
                                        <div className="space-y-6">
                                            <FormItem>
                                                <FormLabel>Communication Channels</FormLabel>
                                                <FormDescription>Select which outreach methods the agent is allowed to use.</FormDescription>
                                                <div className="grid grid-cols-3 gap-4 pt-2">
                                                    <FormField control={form.control} name="channels.email" render={({ field }) => (<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel>Email</FormLabel></div></FormItem>)} />
                                                    <FormField control={form.control} name="channels.sms" render={({ field }) => (<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel>SMS</FormLabel></div></FormItem>)} />
                                                    <FormField control={form.control} name="channels.voice" render={({ field }) => (<FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4"><FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl><div className="space-y-1 leading-none"><FormLabel>Voice</FormLabel></div></FormItem>)} />
                                                </div>
                                            </FormItem>
                                             <FormField
                                                control={form.control}
                                                name="firstContactWith"
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>First Contact With</FormLabel>
                                                        <div className="flex items-center gap-2">
                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                <FormControl>
                                                                    <SelectTrigger className="w-[180px]">
                                                                        <SelectValue placeholder="Select channel..." />
                                                                    </SelectTrigger>
                                                                </FormControl>
                                                                <SelectContent>
                                                                    <SelectItem value="email">Email</SelectItem>
                                                                    <SelectItem value="sms">SMS</SelectItem>
                                                                    <SelectItem value="voice">Voice</SelectItem>
                                                                </SelectContent>
                                                            </Select>
                                                             <Dialog>
                                                                <DialogTrigger asChild>
                                                                    <Button variant="outline" type="button"><Edit className="mr-2 h-4 w-4" />Train First Outreach</Button>
                                                                </DialogTrigger>
                                                                <DialogContent>
                                                                    <DialogHeader>
                                                                        <DialogTitle>Train Initial {firstContactMethod.charAt(0).toUpperCase() + firstContactMethod.slice(1)} Outreach</DialogTitle>
                                                                        <DialogDescription>
                                                                            Provide guidance for the AI to generate the first outreach. Include key objectives, talking points, and desired tone, but avoid writing a full script.
                                                                        </DialogDescription>
                                                                    </DialogHeader>
                                                                    <FormField
                                                                        control={form.control}
                                                                        name="firstOutreachTraining"
                                                                        render={({ field }) => (
                                                                            <FormItem>
                                                                                <Textarea {...field} rows={10} placeholder="Objective: Book a 15-min demo.&#10;Key point: Mention their recent company funding.&#10;Tone: Casual and helpful.&#10;Instruction: Ask about their current process for X before pitching." />
                                                                            </FormItem>
                                                                        )}
                                                                    />
                                                                    <DialogFooter>
                                                                        <DialogTrigger asChild>
                                                                            <Button type="button">Save</Button>
                                                                        </DialogTrigger>
                                                                    </DialogFooter>
                                                                </DialogContent>
                                                            </Dialog>
                                                        </div>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            
                                            <FormItem>
                                                <FormLabel>Creative Tools</FormLabel>
                                                <FormDescription>Enable AI-powered content generation tools for this campaign.</FormDescription>
                                                <div className="space-y-4 pt-2">
                                                    <FormField control={form.control} name="creativeTools.video" render={({ field }) => (
                                                        <div className="p-4 border rounded-md space-y-4">
                                                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                                <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                                                <div className="space-y-1 leading-none"><FormLabel>AI Video Generation</FormLabel></div>
                                                            </FormItem>
                                                            {creativeTools.video && (
                                                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="pl-7 space-y-4">
                                                                    <FormField control={form.control} name="videoTemplate" render={({ field }) => (
                                                                        <FormItem>
                                                                            <FormLabel>Video Template</FormLabel>
                                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                                <FormControl><SelectTrigger><SelectValue placeholder="Select a video template..." /></SelectTrigger></FormControl>
                                                                                <SelectContent>
                                                                                    {videoTemplates.map(template => (
                                                                                        <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )} />
                                                                    <FormField control={form.control} name="videoEngagementLevel" render={({ field }) => (<FormItem><FormLabel>Only Send Video After Engagement</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select engagement level" /></SelectTrigger></FormControl><SelectContent>{engagementLevels.map(level => (<SelectItem key={level} value={level}>{level}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                                                                </motion.div>
                                                            )}
                                                        </div>
                                                    )} />
                                                </div>
                                                 <div className="space-y-4 pt-2">
                                                    <FormField control={form.control} name="creativeTools.landingPage" render={({ field }) => (
                                                        <div className="p-4 border rounded-md space-y-4">
                                                            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                                                                <FormControl><Checkbox checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                                                <div className="space-y-1 leading-none"><FormLabel>AI Landing Page</FormLabel></div>
                                                            </FormItem>
                                                            {creativeTools.landingPage && (
                                                                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }} className="pl-7 space-y-4">
                                                                    <FormField control={form.control} name="landingPageTemplate" render={({ field }) => (
                                                                        <FormItem>
                                                                            <FormLabel>Landing Page Template</FormLabel>
                                                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                                <FormControl><SelectTrigger><SelectValue placeholder="Select a landing page template..." /></SelectTrigger></FormControl>
                                                                                <SelectContent>
                                                                                    {landingPageTemplates.map(template => (
                                                                                        <SelectItem key={template.id} value={template.id}>{template.name}</SelectItem>
                                                                                    ))}
                                                                                </SelectContent>
                                                                            </Select>
                                                                            <FormMessage />
                                                                        </FormItem>
                                                                    )} />
                                                                    <FormField control={form.control} name="landingPageEngagementLevel" render={({ field }) => (<FormItem><FormLabel>Only Send Landing Page After Engagement</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select engagement level" /></SelectTrigger></FormControl><SelectContent>{engagementLevels.map(level => (<SelectItem key={level} value={level}>{level}</SelectItem>))}</SelectContent></Select><FormMessage /></FormItem>)} />
                                                                </motion.div>
                                                            )}
                                                        </div>
                                                    )} />
                                                </div>
                                            </FormItem>

                                            <div className="space-y-4 pt-4">
                                                <FormLabel>Trigger Based Assets</FormLabel>
                                                <FormDescription>
                                                    Upload documents or add URLs that the AI agent will send to prospects based on specific conversational triggers.
                                                </FormDescription>
                                                <Card className="p-4 bg-muted/50 border-dashed">
                                                    <div className="space-y-4">
                                                    {assetFields.map((field, index) => (
                                                        <div key={field.id} className="flex items-end gap-2 p-2 border rounded-md bg-background">
                                                            <FormField
                                                                control={form.control}
                                                                name={`triggerBasedAssets.${index}.source`}
                                                                render={({ field }) => (
                                                                    <FormItem className="flex-1">
                                                                        <FormLabel className="text-xs">Asset URL</FormLabel>
                                                                        <FormControl><Input {...field} placeholder="https://example.com/case-study.pdf" /></FormControl>
                                                                        <FormMessage />
                                                                    </FormItem>
                                                                )}
                                                            />
                                                            <FormField
                                                                control={form.control}
                                                                name={`triggerBasedAssets.${index}.trigger`}
                                                                render={({ field }) => (
                                                                    <FormItem className="flex-1">
                                                                        <FormLabel className="text-xs">When to send</FormLabel>
                                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                                            <FormControl><SelectTrigger><SelectValue placeholder="Select a trigger..." /></SelectTrigger></FormControl>
                                                                            <SelectContent>
                                                                                <SelectItem value="more_info">If prospect asks for more info</SelectItem>
                                                                                <SelectItem value="goal_achieved">When goal is achieved</SelectItem>
                                                                                <SelectItem value="remove_me">When prospect unsubscribes</SelectItem>
                                                                            </SelectContent>
                                                                        </Select>
                                                                        <FormMessage />
                                                                    </FormItem>
                                                                )}
                                                            />
                                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeAsset(index)}>
                                                                <Trash2 className="h-4 w-4 text-destructive" />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                    </div>
                                                    <Button type="button" variant="outline" size="sm" className="mt-4" onClick={() => appendAsset({ source: '', trigger: '' })}>
                                                        <PlusCircle className="mr-2 h-4 w-4" />
                                                        Add Asset
                                                    </Button>
                                                </Card>
                                            </div>
                                        </div>
                                    )}

                                    {currentStep === 2 && (
                                    <div className='space-y-6'>
                                        <FormField control={form.control} name="maxTouchesPerDay" render={({ field }) => (<FormItem><FormLabel>Max Touches / Prospect / Day</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <FormField control={form.control} name="maxEmailsPerDay" render={({ field }) => (<FormItem><FormLabel>Max Emails / Day</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="maxNewSmsConversationsPerDay" render={({ field }) => (<FormItem><FormLabel>Max New SMS Conversations / Day</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="maxCallsPerDay" render={({ field }) => (<FormItem><FormLabel>Max Calls / Day</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                        <FormField control={form.control} name="maxTotalTouchesPerWeek" render={({ field }) => (<FormItem><FormLabel>Max Total Touches / Prospect / Week</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="respectTimezone" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4"><div className="space-y-0.5"><FormLabel className="text-base">Respect Prospect's Local Timezone</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField control={form.control} name="allowedHoursStart" render={({ field }) => (<FormItem><FormLabel>Allowed Hours Start</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="allowedHoursEnd" render={({ field }) => (<FormItem><FormLabel>Allowed Hours End</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField control={form.control} name="minWaitTimeAfterEmailReply" render={({ field }) => (<FormItem><FormLabel>Min Wait After Email Reply (mins)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="minWaitTimeAfterSmsReply" render={({ field }) => (<FormItem><FormLabel>Min Wait After SMS Reply (mins)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                    </div>
                                    )}

                                    {currentStep === 3 && (
                                      <div className='space-y-6'>
                                        <div>
                                          <FormLabel>Activity Scoring</FormLabel>
                                          <FormDescription>Assign points for specific prospect actions. These scores determine engagement levels.</FormDescription>
                                          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                                            {form.getValues('activityScores').map((activity, index) => (
                                              <FormField
                                                key={index}
                                                control={form.control}
                                                name={`activityScores.${index}.score`}
                                                render={({ field }) => (
                                                  <FormItem className="flex items-center justify-between">
                                                    <FormLabel className="font-normal text-sm">{activity.activity}</FormLabel>
                                                    <FormControl>
                                                      <Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} className="w-20 h-8" />
                                                    </FormControl>
                                                  </FormItem>
                                                )}
                                              />
                                            ))}
                                          </div>
                                        </div>
                                        <Separator />
                                        <div>
                                          <FormLabel>Engagement Thresholds</FormLabel>
                                          <FormDescription>Define the total score ranges for each engagement level.</FormDescription>
                                          <div className="mt-4 space-y-4">
                                            <FormField
                                              control={form.control}
                                              name="engagementThresholds.low"
                                              render={({ field }) => (
                                                <FormItem>
                                                  <FormLabel className="flex justify-between">
                                                    <span>Low Engagement</span>
                                                    <span className="font-bold">0 - {field.value} pts</span>
                                                  </FormLabel>
                                                  <FormControl><Slider min={1} max={100} step={1} value={[field.value]} onValueChange={(value) => field.onChange(value[0])} /></FormControl>
                                                </FormItem>
                                              )}
                                            />
                                            <FormField
                                              control={form.control}
                                              name="engagementThresholds.medium"
                                              render={({ field }) => (
                                                <FormItem>
                                                  <FormLabel className="flex justify-between">
                                                    <span>Medium Engagement</span>
                                                     <span className="font-bold">{engagementThresholds.low + 1} - {field.value} pts</span>
                                                  </FormLabel>
                                                  <FormControl><Slider min={engagementThresholds.low + 1} max={100} step={1} value={[field.value]} onValueChange={(value) => field.onChange(value[0])} /></FormControl>
                                                </FormItem>
                                              )}
                                            />
                                            <FormField
                                              control={form.control}
                                              name="engagementThresholds.high"
                                              render={({ field }) => (
                                                <FormItem>
                                                   <FormLabel className="flex justify-between">
                                                    <span>High Engagement</span>
                                                     <span className="font-bold">{engagementThresholds.medium + 1} - {field.value} pts</span>
                                                  </FormLabel>
                                                  <FormControl><Slider min={engagementThresholds.medium + 1} max={200} step={1} value={[field.value]} onValueChange={(value) => field.onChange(value[0])} /></FormControl>
                                                </FormItem>
                                              )}
                                            />
                                          </div>
                                        </div>
                                      </div>
                                    )}

                                    {currentStep === 4 && (
                                    <>
                                        <FormField control={form.control} name="agentName" render={({ field }) => (<FormItem><FormLabel>AI Agent Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="monthlyCreditLimit" render={({ field }) => (
                                            <FormItem>
                                                <FormLabel>Monthly Credit Limit - {field.value.toLocaleString()} Credits</FormLabel>
                                                <FormControl><Slider min={0} max={5000} step={100} onValueChange={(value) => field.onChange(value[0])} defaultValue={[field.value]} /></FormControl>
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="assignedUserEmail" render={({ field }) => (<FormItem><FormLabel>Assigned User Email</FormLabel><FormControl><Input {...field} type="email" placeholder="sales.rep@example.com" /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="voiceModel" render={({ field }) => (
                                            <FormItem><FormLabel>Select Voice Model</FormLabel>
                                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                    <FormControl>
                                                        <SelectTrigger>
                                                            <SelectValue placeholder="Select Voice" />
                                                        </SelectTrigger>
                                                    </FormControl>
                                                    <SelectContent>
                                                        {elevenLabsVoices.map(voice => (
                                                            <SelectItem key={voice.id} value={voice.id}>
                                                                {voice.name}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                            <FormMessage />
                                            </FormItem>
                                        )} />
                                        <FormField control={form.control} name="maxActiveProspects" render={({ field }) => (<FormItem><FormLabel>Max Active Prospects in Session</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="autoReplaceProspects" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4"><div className="space-y-0.5"><FormLabel className="text-base">Auto-Replace Dropped Prospects</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                                        <FormField control={form.control} name="autoPauseBounceRate" render={({ field }) => (<FormItem><FormLabel>Auto-Pause Bounce Rate Threshold (%)</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="autoPauseOnNegativeSentiment" render={({ field }) => (<FormItem className="flex flex-row items-center justify-between rounded-lg border p-4"><div className="space-y-0.5"><FormLabel className="text-base">Auto-Pause on Negative Sentiment</FormLabel></div><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl></FormItem>)} />
                                    </>
                                    )}

                                    {currentStep === 5 && (
                                        <>
                                        <FormField control={form.control} name="prospectDataSource" render={({ field }) => (
                                            <FormItem><FormLabel>Connect to Prospect Data Source</FormLabel>
                                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                                                <SelectContent>
                                                <SelectItem value="google-sheets">Google Sheets</SelectItem>
                                                <SelectItem value="salesforce">Salesforce</SelectItem>
                                                <SelectItem value="hubspot">HubSpot</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            </FormItem>
                                        )} />
                                        <div className="space-y-2">
                                            <Label>Add URLs for AI Agent Training</Label>
                                            <FormDescription>Provide links to websites, product docs, or FAQs.</FormDescription>
                                            {trainingUrlFields.map((field, index) => (
                                                <FormField key={field.id} control={form.control} name={`agentTrainingUrls.${index}.value`} render={({ field }) => (
                                                    <FormItem className="flex items-center gap-2 mt-2">
                                                        <FormControl><Input {...field} placeholder="https://example.com/pricing" /></FormControl>
                                                        <Button type="button" variant="ghost" size="icon" onClick={() => removeTrainingUrl(index)} disabled={trainingUrlFields.length <= 1 && form.getValues(`agentTrainingUrls.${index}.value`) === ''}>
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                        <FormMessage />
                                                    </FormItem>
                                                )} />
                                            ))}
                                            <Button type="button" variant="outline" size="sm" className="mt-2" onClick={() => appendTrainingUrl({ value: "" })}>
                                                <PlusCircle className="mr-2 h-4 w-4" /> Add URL
                                            </Button>
                                        </div>
                                        <div className="space-y-2">
                                            <Label>Training Documents</Label>
                                            <FormDescription>Upload PDFs, Word documents, or text files for the agent to study.</FormDescription>
                                            <Card className="p-4 bg-muted/50 border-dashed">
                                                <div className="space-y-2">
                                                    {documentFields.map((field, index) => (
                                                        <div key={field.id} className="flex items-center justify-between p-2 rounded-md bg-background border">
                                                            <div className="flex items-center gap-2 text-sm overflow-hidden">
                                                                <FileText className="h-4 w-4 flex-shrink-0" />
                                                                <span className="truncate">{(field as CampaignDocument).name}</span>
                                                            </div>
                                                            <Button type="button" variant="ghost" size="icon" onClick={() => removeDocument(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                                        </div>
                                                    ))}
                                                    {documentFields.length === 0 && <p className="text-center text-xs text-muted-foreground py-2">No documents uploaded.</p>}
                                                </div>
                                                <input type="file" ref={fileInputRef} onChange={handleFileChange} disabled={isUploading} className="hidden" />
                                                <Button type="button" variant="outline" size="sm" className="w-full mt-4" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                                                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Upload className="mr-2 h-4 w-4" />}
                                                    {isUploading ? 'Uploading...' : 'Upload Document'}
                                                </Button>
                                            </Card>
                                        </div>
                                        <FormField control={form.control} name="goalAchievedAction" render={({ field }) => (
                                            <FormItem className="space-y-3">
                                                <FormLabel>When Goal is Achieved</FormLabel>
                                                <FormControl>
                                                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl><RadioGroupItem value="move-to-another-campaign" /></FormControl>
                                                            <FormLabel className="font-normal">Move to another campaign</FormLabel>
                                                        </FormItem>
                                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl><RadioGroupItem value="alert-and-remove" /></FormControl>
                                                            <FormLabel className="font-normal">Alert user & remove prospect</FormLabel>
                                                        </FormItem>
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        {goalAction === 'move-to-another-campaign' && (
                                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="pl-6">
                                                <FormField control={form.control} name="moveToCampaignId" render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Target Campaign</FormLabel>
                                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                            <FormControl><SelectTrigger><SelectValue placeholder="Select a campaign to move to..." /></SelectTrigger></FormControl>
                                                            <SelectContent>
                                                                {allCampaigns.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                                                            </SelectContent>
                                                        </Select>
                                                        <FormMessage />
                                                    </FormItem>
                                                )} />
                                            </motion.div>
                                        )}
                                        <FormField control={form.control} name="prospectOptsOutAction" render={({ field }) => (
                                            <FormItem className="space-y-3">
                                                <FormLabel>If Prospect Opts Out</FormLabel>
                                                <FormControl>
                                                    <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-1">
                                                        <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl><RadioGroupItem value="remove-and-alert" /></FormControl>
                                                            <FormLabel className="font-normal">Remove from this campaign and alert user</FormLabel>
                                                        </FormItem>
                                                         <FormItem className="flex items-center space-x-3 space-y-0">
                                                            <FormControl><RadioGroupItem value="remove-only" /></FormControl>
                                                            <FormLabel className="font-normal">Remove from this campaign only</FormLabel>
                                                        </FormItem>
                                                    </RadioGroup>
                                                </FormControl>
                                                <FormMessage />
                                            </FormItem>
                                        )} />
                                        </>
                                    )}
                                </CardContent>
                            </motion.div>
                        </AnimatePresence>
                    </Card>
                    </form>
                </Form>
            </div>
        </div>

        <div className="flex justify-end gap-3 mt-4">
            {currentStep > 0 && <Button type="button" onClick={prevStep} variant="outline"><ArrowLeft className="mr-2"/> Previous</Button>}
            {currentStep < steps.length - 1 && <Button type="button" onClick={nextStep}>Next <ArrowRight className="ml-2"/></Button>}
            {currentStep === steps.length - 1 && <Button type="submit" onClick={form.handleSubmit(onSubmit)}>Create Campaign</Button>}
        </div>
    </div>
    </FormProvider>
  );
}
