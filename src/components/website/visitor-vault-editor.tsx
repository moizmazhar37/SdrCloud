
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Eye } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { VisitorVaultPreview } from '@/components/website/visitor-vault-preview';
import { updateVisitorVaultPageContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import type { VisitorVaultPageFormValues } from '@/lib/types';


const visitorVaultPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    cta1_text: z.string().min(1, 'Button text is required.'),
    cta1_link: z.string().url('Please enter a valid URL.'),
    cta2_text: z.string().min(1, 'Button text is required.'),
    cta2_link: z.string().url('Please enter a valid URL.'),
  }),
  howItWorks: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
    })),
  }),
  features: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
    })),
  }),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    buttonText: z.string().min(1, 'Button text is required.'),
    buttonLink: z.string().url('Please enter a valid URL.'),
  }),
});


const EditorAccordion = ({ control, form }: { control: any, form: any }) => {
    return (
        <Accordion type="multiple" defaultValue={['hero']} className="w-full">
            <AccordionItem value="hero">
                <AccordionTrigger>Hero Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                            <FormField control={control} name="hero.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="hero.subtitle" render={({ field }) => (<FormItem><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                             <div className="grid grid-cols-2 gap-4">
                                <FormField control={control} name="hero.cta1_text" render={({ field }) => (<FormItem><FormLabel>Button 1 Text</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={control} name="hero.cta1_link" render={({ field }) => (<FormItem><FormLabel>Button 1 Link</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <FormField control={control} name="hero.cta2_text" render={({ field }) => (<FormItem><FormLabel>Button 2 Text</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={control} name="hero.cta2_link" render={({ field }) => (<FormItem><FormLabel>Button 2 Link</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="howItWorks">
                <AccordionTrigger>How It Works Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                            <FormField control={control} name="howItWorks.title" render={({ field }) => (<FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="howItWorks.subtitle" render={({ field }) => (<FormItem><FormLabel>Section Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                             {form.getValues('howItWorks.items').map((_: any, index: number) => (
                                <Card key={index} className="p-4 bg-muted">
                                    <FormLabel>Step #{index + 1}</FormLabel>
                                    <FormField control={control} name={`howItWorks.items.${index}.title`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={control} name={`howItWorks.items.${index}.description`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                </Card>
                            ))}
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="features">
                <AccordionTrigger>Features Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                            <FormField control={control} name="features.title" render={({ field }) => (<FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="features.subtitle" render={({ field }) => (<FormItem><FormLabel>Section Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                             {form.getValues('features.items').map((_: any, index: number) => (
                                <Card key={index} className="p-4 bg-muted">
                                    <FormLabel>Feature #{index + 1}</FormLabel>
                                    <FormField control={control} name={`features.items.${index}.title`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={control} name={`features.items.${index}.description`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                </Card>
                            ))}
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="finalCta">
                <AccordionTrigger>Final CTA Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                            <FormField control={control} name="finalCta.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                             <FormField control={control} name="finalCta.subtitle" render={({ field }) => (<FormItem><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="finalCta.buttonText" render={({ field }) => (<FormItem><FormLabel>Button Text</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="finalCta.buttonLink" render={({ field }) => (<FormItem><FormLabel>Button Link</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    )
}

export function VisitorVaultEditor({ content }: { content: VisitorVaultPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();

  const form = useForm<VisitorVaultPageFormValues>({
    resolver: zodResolver(visitorVaultPageSchema),
    defaultValues: content,
  });

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Website CMS', href: '/website-cms' },
      { label: 'Visitor Vault', href: '/website-cms/visitor-vault' },
    ]);
  }, [setBreadcrumbs]);

  const formData = form.watch();

  async function onSubmit(values: VisitorVaultPageFormValues) {
    try {
        await updateVisitorVaultPageContent(values);
        toast({
            title: 'Page Updated',
            description: 'Your changes have been saved successfully.',
        });
    } catch(error) {
        console.error("Failed to update page:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to save changes. Please try again.',
        });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Visitor Vault Page</h1>
                    <p className="text-muted-foreground mt-1">
                    Manage the content for your public-facing page.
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
                     <EditorAccordion control={form.control} form={form} />
                      <div className="py-4">
                        <Button type="submit">Save All Changes</Button>
                     </div>
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 h-[calc(100vh-6rem)]">
                            <Card className="h-full bg-muted rounded-lg overflow-hidden">
                                <div className="h-full bg-white">
                                    <VisitorVaultPreview {...formData} />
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
