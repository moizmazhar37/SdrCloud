
'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Eye } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ContactPreview } from '@/components/website/contact-preview';
import { getContactPageContent, updateContactPageContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm } from 'react-hook-form';

const contactPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  contactInfo: z.object({
    address: z.string().min(1, 'Address is required.'),
    generalEmail: z.string().email('Please enter a valid email.'),
    salesEmail: z.string().email('Please enter a valid email.'),
    phone: z.string().min(1, 'Phone number is required.'),
  }),
});

export type ContactPageFormValues = z.infer<typeof contactPageSchema>;

export function ContactEditor({ content }: { content: ContactPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();

  const form = useForm<ContactPageFormValues>({
    resolver: zodResolver(contactPageSchema),
    defaultValues: content,
  });
  
  React.useEffect(() => {
    setBreadcrumbs([
        { label: 'Website CMS', href: '/website-cms' },
        { label: 'Contact', href: '/website-cms/contact' },
    ]);
  }, [setBreadcrumbs]);

  const formData = form.watch();

  const onSubmit = async (values: ContactPageFormValues) => {
    try {
      await updateContactPageContent(values);
      toast({ title: 'Contact Page Updated', description: 'Your changes have been saved.' });
    } catch(error) {
      console.error("Failed to update contact page:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Failed to save changes.' });
    }
  };
  
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Contact Page Content</h1>
                    <p className="text-muted-foreground mt-1">
                      Manage the content and contact details for your contact page.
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
                            <CardHeader><CardTitle>Contact Information</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <FormField control={form.control} name="contactInfo.address" render={({ field }) => (<FormItem><FormLabel>Office Address</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="contactInfo.generalEmail" render={({ field }) => (<FormItem><FormLabel>General Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="contactInfo.salesEmail" render={({ field }) => (<FormItem><FormLabel>Sales Email</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={form.control} name="contactInfo.phone" render={({ field }) => (<FormItem><FormLabel>Phone Number</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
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
                                    <ContactPreview {...formData} />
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
