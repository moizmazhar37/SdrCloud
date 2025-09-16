
'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, useFormContext } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Eye, PlusCircle, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PricingPreview } from '@/components/website/pricing-preview';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { updatePricingPageContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { PricingPageFormValues } from '@/lib/types';

const pricingTierSchema = z.object({
  name: z.string().min(1, 'Tier name is required.'),
  tierLabel: z.string().optional(),
  monthlyPrice: z.number().min(0),
  minAgents: z.number().min(1),
  maxAgents: z.number().min(1),
  creditsPerAgent: z.number().min(0),
  description: z.string().min(1, 'Description is required.'),
  features: z.array(z.object({ value: z.string().min(1, 'Feature cannot be empty.') })),
  cta: z.string().min(1, 'CTA text is required.'),
});

const pricingPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  tiers: z.array(pricingTierSchema),
});

const FeatureList = ({ tierIndex }: { tierIndex: number }) => {
    const { control } = useFormContext(); // Use context to access form
    const { fields, append, remove } = useFieldArray({
      control,
      name: `tiers.${tierIndex}.features`,
    });

    return (
      <div className="space-y-2">
        <FormLabel>Features</FormLabel>
        {fields.map((field, index) => (
          <FormField
            key={field.id}
            control={control}
            name={`tiers.${tierIndex}.features.${index}.value`}
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormControl><Input {...field} /></FormControl>
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
                <FormMessage />
              </FormItem>
            )}
          />
        ))}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => append({ value: '' })}
        >
          <PlusCircle className="mr-2 h-4 w-4" /> Add Feature
        </Button>
      </div>
    );
  };


export function PricingEditor({ content }: { content: PricingPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();
  
  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Website CMS', href: '/website-cms' },
      { label: 'Pricing', href: '/website-cms/pricing' },
    ]);
  }, [setBreadcrumbs]);

  const form = useForm<PricingPageFormValues>({
    resolver: zodResolver(pricingPageSchema),
    defaultValues: content,
  });
  
  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'tiers',
  });

  const formData = form.watch();

  const onSubmit = async (values: PricingPageFormValues) => {
    try {
        const dataToSave = {
            ...values,
            tiers: values.tiers.map(t => ({
                ...t,
                features: t.features.map(f => f.value)
            }))
        };
        await updatePricingPageContent(dataToSave as any);
        toast({ title: 'Pricing Page Updated', description: 'Your changes have been saved.' });
    } catch (error) {
        console.error('Failed to update page:', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save changes.' });
    }
  };

  const handleAddNew = () => {
    append({ 
        name: 'New Tier',
        monthlyPrice: 0,
        minAgents: 1,
        maxAgents: 9,
        creditsPerAgent: 1000,
        description: 'A great plan for new teams.',
        features: [{value: 'Core Feature 1'}, {value: 'Core Feature 2'}],
        cta: 'Get Started'
    });
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Pricing Page Content</h1>
                    <p className="text-muted-foreground mt-1">
                      Manage the content and pricing tiers for your public pricing page.
                    </p>
                </div>
                <div className='flex gap-2'>
                    <Button variant="outline" onClick={() => setShowPreview(!showPreview)} type="button">
                        <Eye className="mr-2"/>
                        {showPreview ? 'Hide' : 'Show'} Preview
                    </Button>
                    <Button type="submit">Save All Changes</Button>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden pt-4">
                <div className="h-full lg:col-span-1">
                   <ScrollArea className="h-full pr-6">
                     <div className="space-y-6">
                        <Card>
                            <CardHeader><CardTitle>Hero Section</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="hero.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="hero.subtitle" render={({ field }) => (<FormItem><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle>Pricing Tiers</CardTitle>
                                <CardDescription>Manage your pricing plans.</CardDescription>
                            </CardHeader>
                             <CardContent className="space-y-4">
                                {fields.map((field, index) => (
                                <Card key={field.id} className="bg-muted p-4">
                                    <div className="flex justify-between items-center">
                                        <CardTitle className="text-base">Tier #{index + 1}</CardTitle>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button type="button" variant="destructive" size="sm">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader><AlertDialogTitle>Are you sure?</AlertDialogTitle><AlertDialogDescription>This will permanently delete this tier.</AlertDialogDescription></AlertDialogHeader>
                                                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => remove(index)}>Delete</AlertDialogAction></AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                    <div className="space-y-4 mt-4">
                                        <FormField control={form.control} name={`tiers.${index}.name`} render={({ field }) => (<FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name={`tiers.${index}.description`} render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        <div className="grid grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`tiers.${index}.monthlyPrice`} render={({ field }) => (<FormItem><FormLabel>Monthly Price</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name={`tiers.${index}.creditsPerAgent`} render={({ field }) => (<FormItem><FormLabel>Credits / Agent</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`tiers.${index}.minAgents`} render={({ field }) => (<FormItem><FormLabel>Min Agents</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name={`tiers.${index}.maxAgents`} render={({ field }) => (<FormItem><FormLabel>Max Agents</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                        <FormField control={form.control} name={`tiers.${index}.cta`} render={({ field }) => (<FormItem><FormLabel>CTA Button Text</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        <FeatureList tierIndex={index} />
                                    </div>
                                </Card>
                                ))}
                                <Button type="button" variant="outline" onClick={handleAddNew}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add New Tier
                                </Button>
                            </CardContent>
                        </Card>
                      </div>
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 h-[calc(100vh-6rem)]">
                            <Card className="h-full bg-muted rounded-lg overflow-hidden">
                                <div className="h-full bg-white">
                                    <PricingPreview {...formData} />
                                </div>
                            </Card>
                        </div>
                    </div>
                )}
            </div>
        </div>
      </form>
    </Form>
  );
}
