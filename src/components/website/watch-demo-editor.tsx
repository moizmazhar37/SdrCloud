
'use client';
import * as React from 'react';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Eye, PlusCircle, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { WatchDemoPreview } from '@/components/website/watch-demo-preview';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { updateWatchDemoPageContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import type { WatchDemoPageFormValues } from '@/lib/types';


const videoSchema = z.object({
  id: z.number(),
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  duration: z.string().min(1, 'Duration is required.'),
  image: z.string().url('Please enter a valid image URL.'),
  imageHint: z.string().optional(),
  videoUrl: z.string().url('Please enter a valid video URL.'),
});

const watchDemoPageSchema = z.object({
  gate: z.object({
    title: z.string().min(1, 'Gate title is required.'),
    subtitle: z.string().min(1, 'Gate subtitle is required.'),
  }),
  videos: z.array(videoSchema),
});


export function WatchDemoEditor({ content }: { content: WatchDemoPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();
  
   React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Website CMS', href: '/website-cms' },
      { label: 'Watch Demo', href: '/website-cms/watch-demo' },
    ]);
  }, [setBreadcrumbs]);


  const form = useForm<WatchDemoPageFormValues>({
    resolver: zodResolver(watchDemoPageSchema),
    defaultValues: content,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'videos',
  });

  const formData = form.watch();

  const onSubmit = async (values: WatchDemoPageFormValues) => {
    try {
        await updateWatchDemoPageContent(values);
        toast({ title: 'Watch Demo Page Updated', description: 'Your changes have been saved.' });
    } catch (error) {
        console.error('Failed to update page:', error);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not save changes.' });
    }
  };

  const handleAddNew = () => {
    append({ 
        id: Date.now(),
        title: 'New Demo Video',
        description: 'A short description of what this video is about.',
        duration: '0:00',
        image: 'https://placehold.co/500x300.png',
        videoUrl: '#',
    });
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Watch Demo Page Content</h1>
                    <p className="text-muted-foreground mt-1">
                      Manage the lead capture form and the video library for this page.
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
                            <CardHeader><CardTitle>Lead Capture Gate</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="gate.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="gate.subtitle" render={({ field }) => (<FormItem><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle>Video Library</CardTitle>
                                <CardDescription>Manage the videos available in the demo library.</CardDescription>
                            </CardHeader>
                             <CardContent className="space-y-4">
                                {fields.map((field, index) => (
                                <Card key={field.id}>
                                    <CardHeader>
                                    <div className="flex justify-between items-center">
                                        <CardTitle className="text-base">Video #{index + 1}</CardTitle>
                                        <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button type="button" variant="destructive" size="sm">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                                </Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>This will permanently delete this video.</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => remove(index)}>Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                    <FormField control={form.control} name={`videos.${index}.title`} render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={form.control} name={`videos.${index}.description`} render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <div className="grid grid-cols-2 gap-4">
                                        <FormField control={form.control} name={`videos.${index}.duration`} render={({ field }) => (<FormItem><FormLabel>Duration (e.g., 2:45)</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name={`videos.${index}.videoUrl`} render={({ field }) => (<FormItem><FormLabel>Video URL</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    </div>
                                     <FormField control={form.control} name={`videos.${index}.image`} render={({ field }) => (<FormItem><FormLabel>Thumbnail Image URL</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                     <FormField control={form.control} name={`videos.${index}.imageHint`} render={({ field }) => (<FormItem><FormLabel>Image AI Hint</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    </CardContent>
                                </Card>
                                ))}
                                <Button type="button" variant="outline" onClick={handleAddNew}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add New Video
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
                                    <WatchDemoPreview {...formData} />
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
