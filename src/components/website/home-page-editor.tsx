

'use client';

import * as React from 'react';
import { useForm, useFieldArray, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Eye, PlusCircle, Trash2, Upload, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { HomePreview } from '@/components/website/home-preview';
import { updateHomePageContent } from '@/lib/data/client-data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import type { HomePageFormValues } from '@/lib/types';
import { uploadFile } from '@/lib/firebase/storage';

const urlOrRelativePath = z.string().refine(value => {
    if (!value) return true; // Allow empty string
    try {
        new URL(value);
        return true;
    } catch {
        return /^\/([a-zA-Z0-9-._~:/?#[\]@!$&'()*+,;=%]*|)$/.test(value);
    }
}, {
    message: 'Please enter a valid URL or a relative path starting with /',
});

const testimonialSchema = z.object({
  quote: z.string().min(1, 'Quote is required.'),
  name: z.string().min(1, 'Name is required.'),
  title: z.string().min(1, 'Title is required.'),
  avatar: z.string().url('Please provide a valid URL.'),
});

const homePageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    cta1: z.string().min(1, 'CTA text is required.'),
    cta1_link: urlOrRelativePath,
    cta2: z.string().min(1, 'CTA text is required.'),
    cta2_link: urlOrRelativePath,
    image: z.string().url('Please provide an image URL.'),
  }),
  features: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
      title: z.string().min(1, 'Title is required.'),
      description: z.string().min(1, 'Description is required.'),
    })).min(3).max(3),
  }),
  howItWorks: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    image: z.string().url('Please provide an image URL.'),
    steps: z.array(z.object({
      title: z.string().min(1, 'Title is required.'),
      description: z.string().min(1, 'Description is required.'),
    })).min(3).max(3),
  }),
  omniChannel: z.object({
      title: z.string().min(1, 'Title is required.'),
      subtitle: z.string().min(1, 'Subtitle is required.'),
      items: z.array(z.object({
          label: z.string().min(1, 'Label is required.')
      })).min(6).max(6),
      singleViewTitle: z.string().min(1, 'Title is required.'),
      singleViewSubtitle: z.string().min(1, 'Subtitle is required.'),
      singleViewImage: z.string().url('Please provide an image URL.'),
  }),
  testimonials: z.array(testimonialSchema),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    cta1_text: z.string().min(1, 'Button text is required.'),
    cta1_link: urlOrRelativePath,
    cta2_text: z.string().min(1, 'Button text is required.'),
    cta2_link: urlOrRelativePath,
  }),
});

const ImageUploader = ({ fieldName, control, watch, setValue, label }: { fieldName: any, control: any, watch: any, setValue: any, label: string }) => {
    
    const { toast } = useToast();
    const imageUrl = watch(fieldName);
    const [uploadType, setUploadType] = React.useState<'url' | 'upload'>('url');
    const [isUploading, setIsUploading] = React.useState(false);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (!file) return;

        setIsUploading(true);
        toast({ title: 'Uploading image...', description: file.name });

        try {
            const filePath = `cms/images/${Date.now()}-${file.name}`;
            const downloadURL = await uploadFile(file, filePath);
            setValue(fieldName, downloadURL, { shouldValidate: true });
            toast({ title: 'Upload successful!', description: 'Image URL has been updated.' });
        } catch (error) {
            console.error('Upload failed:', error);
            toast({ variant: 'destructive', title: 'Upload failed', description: 'Could not upload the image.' });
        } finally {
            setIsUploading(false);
            if(fileInputRef.current) fileInputRef.current.value = '';
        }
    };

    return (
        <FormItem>
            <FormLabel>{label}</FormLabel>
            <div className="flex items-center gap-4">
                <img src={imageUrl || "https://placehold.co/100x60.png"} alt="Image preview" width={100} height={60} className="rounded-md border object-cover bg-muted" />
                <div className="flex-1 space-y-2">
                    <RadioGroup value={uploadType} onValueChange={(value) => setUploadType(value as 'url' | 'upload')}>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="url" id={`${fieldName}-url`} />
                            <FormLabel htmlFor={`${fieldName}-url`} className="font-normal">Image URL</FormLabel>
                        </div>
                        <div className="flex items-center space-x-2">
                            <RadioGroupItem value="upload" id={`${fieldName}-upload`} />
                            <FormLabel htmlFor={`${fieldName}-upload`} className="font-normal">Upload Image</FormLabel>
                        </div>
                    </RadioGroup>

                    {uploadType === 'url' ? (
                        <FormField control={control} name={fieldName} render={({ field }) => (
                            <FormControl><Input {...field} placeholder="Paste image URL" disabled={isUploading} /></FormControl>
                        )} />
                    ) : (
                        <>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" disabled={isUploading} />
                            <Button type="button" variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                                {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
                                {isUploading ? 'Uploading...' : 'Choose a file...'}
                            </Button>
                        </>
                    )}
                </div>
            </div>
             <FormField control={control} name={fieldName} render={() => <FormMessage />} />
        </FormItem>
    )
}

const EditorAccordion = ({ control, watch, form, fields, append, remove }: { control: any, watch: any, form: any, fields: any, append: any, remove: any }) => {
    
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
                                <FormField control={control} name="hero.cta1" render={({ field }) => (<FormItem><FormLabel>Button 1 Text</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={control} name="hero.cta1_link" render={({ field }) => (<FormItem><FormLabel>Button 1 Link</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <FormField control={control} name="hero.cta2" render={({ field }) => (<FormItem><FormLabel>Button 2 Text</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                <FormField control={control} name="hero.cta2_link" render={({ field }) => (<FormItem><FormLabel>Button 2 Link</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            </div>
                            <ImageUploader fieldName="hero.image" control={control} watch={watch} setValue={form.setValue} label="Hero Image" />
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
                             {form.getValues('features.items')?.map((_: any, index: number) => (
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
            
            <AccordionItem value="howItWorks">
                <AccordionTrigger>How It Works Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                             <FormField control={control} name="howItWorks.title" render={({ field }) => (<FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                             <FormField control={control} name="howItWorks.subtitle" render={({ field }) => (<FormItem><FormLabel>Section Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                              <ImageUploader fieldName="howItWorks.image" control={control} watch={watch} setValue={form.setValue} label="Image" />
                             {form.getValues('howItWorks.steps')?.map((_: any, index: number) => (
                                <Card key={index} className="p-4 bg-muted">
                                    <FormLabel>Step #{index + 1}</FormLabel>
                                    <FormField control={control} name={`howItWorks.steps.${index}.title`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={control} name={`howItWorks.steps.${index}.description`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                </Card>
                            ))}
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
            
            <AccordionItem value="testimonials">
                <AccordionTrigger>Testimonials Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                           {fields.map((field: any, index: number) => (
                                <Card key={field.id} className="p-4 bg-muted">
                                    <div className="flex justify-between items-center mb-2">
                                        <FormLabel>Testimonial #{index + 1}</FormLabel>
                                        <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}>
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <FormField control={control} name={`testimonials.${index}.quote`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Quote</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={control} name={`testimonials.${index}.name`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={control} name={`testimonials.${index}.title`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <ImageUploader fieldName={`testimonials.${index}.avatar`} control={control} watch={watch} setValue={form.setValue} label="Avatar" />
                                </Card>
                           ))}
                           <Button type="button" variant="outline" onClick={() => append({ quote: '', name: '', title: '', avatar: '' })}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add Testimonial
                           </Button>
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>
        </Accordion>
    )
}

export function HomePageEditor({ content }: { content: HomePageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();
  
  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Settings', href: '/settings' },
      { label: 'Website CMS', href: '/settings/website' },
      { label: 'Home Page', href: '/settings/website/home' },
    ]);
  }, [setBreadcrumbs]);

  const form = useForm<HomePageFormValues>({
    resolver: zodResolver(homePageSchema),
    defaultValues: content,
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'testimonials',
  });

  const formData = form.watch();

  async function onSubmit(values: HomePageFormValues) {
    try {
        await updateHomePageContent(values);
        toast({
            title: 'Home Page Updated',
            description: 'Your changes have been saved successfully.',
        });
    } catch(error) {
        console.error("Failed to update home page:", error);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Failed to save changes. Please try again.',
        });
    }
  }

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="h-full">
        <div className="flex flex-col h-full">
            <div className="flex items-center justify-between pb-4 border-b">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Home Page Content</h1>
                    <p className="text-muted-foreground mt-1">
                    Manage the content for your public-facing home page.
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
                     <EditorAccordion control={form.control} watch={form.watch} form={form} fields={fields} append={append} remove={remove} />
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="h-full bg-muted rounded-lg overflow-hidden lg:col-span-1">
                        <div className="h-full bg-white">
                           <HomePreview {...formData} />
                        </div>
                    </div>
                )}
            </div>
        </div>
      </form>
    </FormProvider>
  );
}
