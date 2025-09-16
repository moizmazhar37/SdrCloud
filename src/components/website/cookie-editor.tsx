
'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Eye, PlusCircle, Trash2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CookieBannerPreview } from '@/components/website/cookie-banner-preview';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Switch } from '@/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { updateCookieBannerContent } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useForm, useFieldArray } from 'react-hook-form';

const cookieCategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Category name is required.'),
  description: z.string().min(1, 'Description is required.'),
  isEditable: z.boolean().default(true),
  isEnabled: z.boolean().default(true),
});

const cookieBannerSchema = z.object({
  bannerStyle: z.enum(['bar', 'dialog', 'none']),
  position: z.enum(['bottom-left', 'bottom-center', 'bottom-right']),
  mainTitle: z.string().min(1, 'Title is required.'),
  mainDescription: z.string().min(1, 'Description is required.'),
  acceptButtonText: z.string().min(1, 'Button text is required.'),
  declineButtonText: z.string().min(1, 'Button text is required.'),
  manageButtonText: z.string().min(1, 'Button text is required.'),
  preferencesTitle: z.string().min(1, 'Title is required.'),
  preferencesDescription: z.string().min(1, 'Description is required.'),
  saveButtonText: z.string().min(1, 'Button text is required.'),
  cookieCategories: z.array(cookieCategorySchema),
});

export type CookieBannerFormValues = z.infer<typeof cookieBannerSchema>;

export function CookieEditor({ content }: { content: CookieBannerFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();
  
  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Website CMS', href: '/website-cms' },
      { label: 'Cookie Banner', href: '/website-cms/cookies' },
    ]);
  }, [setBreadcrumbs]);

  const form = useForm<CookieBannerFormValues>({
    resolver: zodResolver(cookieBannerSchema),
    defaultValues: content,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'cookieCategories',
  });

  const formData = form.watch();

  const onSubmit = async (values: CookieBannerFormValues) => {
    await updateCookieBannerContent(values);
    toast({ title: 'Cookie Settings Updated', description: 'Your changes have been saved.' });
  };

  const handleAddNewCategory = () => {
    append({ id: `c${Date.now()}`, name: '', description: '', isEditable: true, isEnabled: true });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Cookie Banner Management</h1>
                    <p className="text-muted-foreground mt-1">
                      Customize the content, appearance, and behavior of your cookie consent banner.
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
                        <Accordion type="multiple" defaultValue={['appearance', 'content', 'categories']} className="w-full">
                            <AccordionItem value="appearance">
                                <AccordionTrigger>Appearance</AccordionTrigger>
                                <AccordionContent>
                                    <Card className="border-0 shadow-none">
                                        <CardContent className="pt-6 space-y-4">
                                            <FormField control={form.control} name="bannerStyle" render={({ field }) => (<FormItem><FormLabel>Banner Style</FormLabel><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4"><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="bar" /></FormControl><FormLabel className="font-normal">Bar</FormLabel></FormItem><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="dialog" /></FormControl><FormLabel className="font-normal">Dialog</FormLabel></FormItem><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="none" /></FormControl><FormLabel className="font-normal">None (Disabled)</FormLabel></FormItem></RadioGroup><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="position" render={({ field }) => (<FormItem><FormLabel>Position (for Bar style)</FormLabel><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4"><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="bottom-left" /></FormControl><FormLabel className="font-normal">Bottom Left</FormLabel></FormItem><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="bottom-center" /></FormControl><FormLabel className="font-normal">Bottom Center</FormLabel></FormItem><FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="bottom-right" /></FormControl><FormLabel className="font-normal">Bottom Right</FormLabel></FormItem></RadioGroup><FormMessage /></FormItem>)} />
                                        </CardContent>
                                    </Card>
                                </AccordionContent>
                            </AccordionItem>
                             <AccordionItem value="content">
                                <AccordionTrigger>Content</AccordionTrigger>
                                <AccordionContent>
                                    <Card className="border-0 shadow-none">
                                        <CardHeader><CardTitle className="text-base">Main Banner</CardTitle></CardHeader>
                                        <CardContent className="space-y-4">
                                            <FormField control={form.control} name="mainTitle" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="mainDescription" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            <div className="grid grid-cols-3 gap-2">
                                                <FormField control={form.control} name="acceptButtonText" render={({ field }) => (<FormItem><FormLabel>Accept Button</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="declineButtonText" render={({ field }) => (<FormItem><FormLabel>Decline Button</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="manageButtonText" render={({ field }) => (<FormItem><FormLabel>Manage Button</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            </div>
                                        </CardContent>
                                        <CardHeader className="border-t pt-6"><CardTitle className="text-base">Preferences Dialog</CardTitle></CardHeader>
                                        <CardContent className="space-y-4">
                                             <FormField control={form.control} name="preferencesTitle" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                             <FormField control={form.control} name="preferencesDescription" render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                             <FormField control={form.control} name="saveButtonText" render={({ field }) => (<FormItem><FormLabel>Save Button</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                        </CardContent>
                                    </Card>
                                </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="categories">
                                <AccordionTrigger>Cookie Categories</AccordionTrigger>
                                <AccordionContent>
                                    <div className="space-y-4 pt-4">
                                        {fields.map((field, index) => (
                                            <Card key={field.id}>
                                                <CardHeader className="flex flex-row items-center justify-between">
                                                    <CardTitle className="text-base">Category #{index + 1}</CardTitle>
                                                    {field.isEditable && (
                                                         <AlertDialog>
                                                            <AlertDialogTrigger asChild>
                                                                <Button type="button" variant="ghost" size="icon" className="text-destructive h-7 w-7"><Trash2 className="h-4 w-4" /></Button>
                                                            </AlertDialogTrigger>
                                                            <AlertDialogContent>
                                                                <AlertDialogHeader>
                                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                                    <AlertDialogDescription>This action will permanently delete this cookie category.</AlertDialogDescription>
                                                                </AlertDialogHeader>
                                                                <AlertDialogFooter>
                                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                                    <AlertDialogAction onClick={() => remove(index)}>Delete</AlertDialogAction>
                                                                </AlertDialogFooter>
                                                            </AlertDialogContent>
                                                        </AlertDialog>
                                                    )}
                                                </CardHeader>
                                                <CardContent className="space-y-4">
                                                     <FormField control={form.control} name={`cookieCategories.${index}.name`} render={({ field }) => (<FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} disabled={!form.getValues(`cookieCategories.${index}.isEditable`)} /></FormControl><FormMessage /></FormItem>)} />
                                                     <FormField control={form.control} name={`cookieCategories.${index}.description`} render={({ field }) => (<FormItem><FormLabel>Description</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                     <FormField control={form.control} name={`cookieCategories.${index}.isEnabled`} render={({ field }) => (<FormItem className="flex items-center gap-2 space-y-0"><FormControl><Switch checked={field.value} onCheckedChange={field.onChange} disabled={!form.getValues(`cookieCategories.${index}.isEditable`)} /></FormControl><FormLabel className="font-normal">Enabled by Default</FormLabel></FormItem>)} />
                                                </CardContent>
                                            </Card>
                                        ))}
                                         <Button type="button" variant="outline" onClick={handleAddNewCategory}>
                                            <PlusCircle className="mr-2 h-4 w-4" /> Add New Category
                                        </Button>
                                    </div>
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 h-[calc(100vh-6rem)]">
                            <Card className="h-full bg-muted rounded-lg overflow-hidden flex items-center justify-center">
                                <CookieBannerPreview {...formData} />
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
