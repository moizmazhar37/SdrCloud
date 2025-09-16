
'use client';

import * as React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, ArrowRight, Check, Video, Database, Film, Bot, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SceneEditor } from './scene-editor';

const videoSectionSchema = z.object({
  id: z.string(),
  type: z.enum(['static_url', 'dynamic_url', 'upload_image', 'upload_video']),
  source: z.string().optional(),
  sourceType: z.enum(['static_url', 'dynamic_url', 'upload']).optional(),
  duration: z.number().min(1, "Duration must be at least 1 second"),
  scroll: z.boolean().default(false),
  audioType: z.enum(['prompt', 'upload']).default('prompt'),
  audioSource: z.string().optional(),
  useEmbeddedAudio: z.boolean().default(false),
});

const videoTemplateSchema = z.object({
  name: z.string().min(3, 'Template name is required.'),
  category: z.string().min(1, 'Category is required.'),
  dataSheetUrl: z.string().min(1, { message: 'Please select a data source.'}),
  sections: z.array(videoSectionSchema),
});

type VideoTemplateFormValues = z.infer<typeof videoTemplateSchema>;

const steps = [
  { id: 'setup', name: 'Setup', icon: Video, fields: ['name', 'category'] },
  { id: 'data', name: 'Connect Data', icon: Database, fields: ['dataSheetUrl'] },
  { id: 'scenes', name: 'Build Scenes', icon: Film, fields: ['sections'] },
  { id: 'audio', name: 'Configure Audio', icon: Bot },
  { id: 'review', name: 'Review & Save', icon: CheckCircle },
];

const dataConnections = [
    { id: 'sheet-1', name: 'Q4 Prospect List (Google Sheet)', url: 'https://docs.google.com/spreadsheets/d/1...' },
    { id: 'sheet-2', name: 'New Inbound Leads (Google Sheet)', url: 'https://docs.google.com/spreadsheets/d/2...' },
    { id: 'sheet-3', name: 'Tech Industry Prospects (Google Sheet)', url: 'https://docs.google.com/spreadsheets/d/3...' },
    { id: 'sheet-4', name: 'Post-Demo Follow-ups (Google Sheet)', url: 'https://docs.google.com/spreadsheets/d/4...' },
    { id: 'sheet-5', name: 'Website Visitors (Google Sheet)', url: 'https://docs.google.com/spreadsheets/d/5...' },
    { id: 'salesforce-1', name: 'Salesforce Connection', url: 'salesforce' },
    { id: 'hubspot-1', name: 'HubSpot Connection', url: 'hubspot' },
];

export function VideoTemplateWizard() {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [previousStep, setPreviousStep] = React.useState(0);
  const { toast } = useToast();
  const router = useRouter();

  const methods = useForm<VideoTemplateFormValues>({
    resolver: zodResolver(videoTemplateSchema),
    defaultValues: {
      name: '',
      category: '',
      dataSheetUrl: '',
      sections: [],
    },
  });

  const nextStep = async () => {
    const fields = steps[currentStep].fields;
    const isValid = fields ? await methods.trigger(fields as any) : true;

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

  function onSubmit(values: VideoTemplateFormValues) {
    console.log(values);
    toast({
      title: 'Template Saved!',
      description: `The video template "${values.name}" has been created.`,
    });
    router.push('/templates');
  }
  
  const delta = currentStep - previousStep;

  return (
    <FormProvider {...methods}>
      <div className="flex flex-col gap-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create a New Video Template</h1>
          <p className="text-muted-foreground mt-1">This wizard will guide you through creating a new reusable video template.</p>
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
                <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', methods.formState.isSubmitSuccessful || currentStep > index ? 'bg-green-500 text-white' : currentStep === index ? 'bg-primary-foreground text-primary' : 'bg-muted-foreground/20 text-muted-foreground')}>
                  {methods.formState.isSubmitSuccessful || currentStep > index ? <Check className="h-5 w-5" /> : <step.icon className="h-5 w-5" />}
                </div>
                <div>
                  <p className="text-sm font-medium">{step.name}</p>
                  <p className={cn("text-xs", currentStep === index ? "text-primary-foreground/80" : "text-muted-foreground")}>{`Step ${index + 1}`}</p>
                </div>
              </button>
            ))}
          </nav>

          <div className="md:col-span-3">
            <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-6">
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
                        </CardHeader>
                        <CardContent className="space-y-6">
                             {currentStep === 0 && (
                                <>
                                  <FormField control={methods.control} name="name" render={({ field }) => ( <FormItem><FormLabel>Template Name</FormLabel><FormControl><Input {...field} placeholder="e.g., Q4 Follow-up Video" /></FormControl><FormMessage /></FormItem> )} />
                                  <FormField control={methods.control} name="category" render={({ field }) => ( <FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger></FormControl><SelectContent><SelectItem value="startup">Startup</SelectItem><SelectItem value="enterprise">Enterprise</SelectItem><SelectItem value="saas">SaaS</SelectItem></SelectContent></Select><FormMessage /></FormItem> )} />
                                </>
                            )}
                            {currentStep === 1 && (
                                <>
                                 <FormField
                                    control={methods.control}
                                    name="dataSheetUrl"
                                    render={({ field }) => (
                                        <FormItem>
                                        <FormLabel>Data Source</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a connected data source..." />
                                            </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                            {dataConnections.map(conn => (
                                                <SelectItem key={conn.id} value={conn.url}>{conn.name}</SelectItem>
                                            ))}
                                            </SelectContent>
                                        </Select>
                                        <FormDescription>Select from your connected data sources like Google Sheets, Salesforce, or HubSpot.</FormDescription>
                                        <FormMessage />
                                        </FormItem>
                                    )}
                                    />
                                </>
                            )}
                             {currentStep === 2 && (
                               <SceneEditor />
                            )}
                            {currentStep === 3 && (
                                <div><p>Audio Configuration coming soon.</p></div>
                            )}
                             {currentStep === 4 && (
                                <div><p>Review your template details here before saving.</p></div>
                            )}
                        </CardContent>
                    </motion.div>
                 </AnimatePresence>
              </Card>
            </form>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-4">
            {currentStep > 0 && <Button type="button" onClick={prevStep} variant="outline"><ArrowLeft className="mr-2"/> Previous</Button>}
            {currentStep < steps.length - 1 && <Button type="button" onClick={nextStep}>Next <ArrowRight className="ml-2"/></Button>}
            {currentStep === steps.length - 1 && <Button type="submit" onClick={methods.handleSubmit(onSubmit)}>Save Template</Button>}
        </div>
      </div>
    </FormProvider>
  );
}
