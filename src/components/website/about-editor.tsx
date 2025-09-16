
'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Eye } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AboutPreview } from '@/components/website/about-preview';
import { updateAboutPageContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm } from 'react-hook-form';
import type { AboutPageFormValues } from '@/lib/types';


const aboutPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  mission: z.object({
    title: z.string().min(1, 'Title is required.'),
    description: z.string().min(1, 'Description is required.'),
    image: z.string().url('Please provide an image URL.'),
    imageHint: z.string().optional(),
  }),
  coreValues: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
      title: z.string().min(1, 'Title is required.'),
      description: z.string().min(1, 'Description is required.'),
    })),
  }),
});

export function AboutEditor({ content }: { content: AboutPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();

  const form = useForm<AboutPageFormValues>({
    resolver: zodResolver(aboutPageSchema),
    defaultValues: content,
  });
  
  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Website CMS', href: '/website-cms' },
      { label: 'About Page', href: '/website-cms/about' },
    ]);
  }, [setBreadcrumbs]);

  const formData = form.watch();

  async function onSubmit(values: AboutPageFormValues) {
    try {
        await updateAboutPageContent(values);
        toast({
            title: 'About Page Updated',
            description: 'Your changes have been saved successfully.',
        });
    } catch(error) {
        console.error("Failed to update about page:", error);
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
                    <h1 className="text-3xl font-bold tracking-tight">About Page Content</h1>
                    <p className="text-muted-foreground mt-1">
                    Manage the content for your public-facing about page.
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
                        <Accordion type="multiple" defaultValue={['hero']} className="w-full">
                            <AccordionItem value="hero">
                                <AccordionTrigger>Hero Section</AccordionTrigger>
                                <AccordionContent>
                                    <Card className="border-0 shadow-none">
                                        <CardContent className="pt-6 space-y-4">
                                            <FormField control={form.control} name="hero.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="hero.subtitle" render={({ field }) => (<FormItem><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        </CardContent>
                                    </Card>
                                </AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="mission">
                                <AccordionTrigger>Mission Section</AccordionTrigger>
                                <AccordionContent>
                                    <Card className="border-0 shadow-none">
                                        <CardContent className="pt-6 space-y-4">
                                            <FormField control={form.control} name="mission.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="mission.description" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={6} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="mission.image" render={({ field }) => (<FormItem><FormLabel>Image URL</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="mission.imageHint" render={({ field }) => (<FormItem><FormLabel>Image AI Hint</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        </CardContent>
                                    </Card>
                                </AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="core-values">
                                <AccordionTrigger>Core Values Section</AccordionTrigger>
                                <AccordionContent>
                                    <Card className="border-0 shadow-none">
                                        <CardContent className="pt-6 space-y-4">
                                            <FormField control={form.control} name="coreValues.title" render={({ field }) => (<FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="coreValues.subtitle" render={({ field }) => (<FormItem><FormLabel>Section Subtitle</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            {form.getValues('coreValues.items')?.map((_: any, index: number) => (
                                                <Card key={index} className="p-4 bg-muted">
                                                    <FormLabel>Value #{index + 1}</FormLabel>
                                                    <FormField control={form.control} name={`coreValues.items.${index}.title`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name={`coreValues.items.${index}.description`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                </Card>
                                            ))}
                                        </CardContent>
                                    </Card>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                        <div className="py-4">
                           <Button type="submit">Save Changes</Button>
                        </div>
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 h-[calc(100vh-12rem)]">
                            <Card className="h-full bg-muted rounded-lg overflow-hidden">
                                <div className="h-full bg-white">
                                    <AboutPreview {...formData} />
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
