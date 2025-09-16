
'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { PlusCircle, Trash2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { FaqPreview } from '@/components/website/faq-preview';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { updateFaqPageContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm, useFieldArray } from 'react-hook-form';

const faqItemSchema = z.object({
  question: z.string().min(5, 'Question must be at least 5 characters long.'),
  answer: z.string().min(10, 'Answer must be at least 10 characters long.'),
});

const faqPageSchema = z.object({
  faqs: z.array(faqItemSchema),
});

export type FaqPageFormValues = z.infer<typeof faqPageSchema>;

export function FaqEditor({ content }: { content: FaqPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();

  const form = useForm<FaqPageFormValues>({
    resolver: zodResolver(faqPageSchema),
    defaultValues: content,
  });
  
  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Website CMS', href: '/website-cms' },
      { label: 'FAQ', href: '/website-cms/faq' },
    ]);
  }, [setBreadcrumbs]);

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'faqs',
  });

  const formData = form.watch();

  const onSubmit = async (values: FaqPageFormValues) => {
    try {
        await updateFaqPageContent(values);
        toast({ title: 'FAQs Updated', description: 'Your changes have been saved.' });
    } catch (error) {
        console.error("Failed to update FAQ page:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to save changes. Please try again.',
        });
    }
  };

  const handleAddNew = () => {
    append({ question: '', answer: '' });
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">FAQ Management</h1>
                    <p className="text-muted-foreground mt-1">
                      Add, edit, or delete questions for your public FAQ page.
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
                   <ScrollArea className="h-[calc(100vh-12rem)] pr-6">
                     <div className="space-y-4">
                        {fields.map((field, index) => (
                          <Card key={field.id}>
                            <CardHeader>
                              <div className="flex justify-between items-center">
                                <CardTitle>Question #{index + 1}</CardTitle>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button
                                        type="button"
                                        variant="destructive"
                                        size="sm"
                                        >
                                        <Trash2 className="mr-2 h-4 w-4" /> Delete
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action will permanently delete this FAQ item.
                                            </AlertDialogDescription>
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
                              <FormField
                                control={form.control}
                                name={`faqs.${index}.question`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Question</FormLabel>
                                    <FormControl>
                                      <Input {...field} placeholder="What is...?" />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`faqs.${index}.answer`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Answer (supports HTML)</FormLabel>
                                    <FormControl>
                                      <Textarea {...field} rows={6} placeholder="Your answer here..." />
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </CardContent>
                          </Card>
                        ))}
                        <Button type="button" variant="outline" onClick={handleAddNew}>
                          <PlusCircle className="mr-2 h-4 w-4" /> Add New FAQ
                        </Button>
                      </div>
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 h-[calc(100vh-6rem)]">
                            <Card className="h-full bg-muted rounded-lg overflow-hidden">
                                <div className="h-full bg-white">
                                    <FaqPreview {...formData} />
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
