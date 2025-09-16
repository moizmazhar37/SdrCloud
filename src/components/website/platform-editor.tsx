


'use client';
import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Eye, Upload, Trash2, PlusCircle, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { PlatformPreview } from '@/components/website/platform-preview';
import { updatePlatformPageContent } from '@/lib/data/client-data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import type { PlatformPageFormValues } from '@/lib/types';
import { uploadFile } from '@/lib/data';


const platformPillarSchema = z.object({
    title: z.string().min(1, 'Title is required.'),
    description: z.string().min(1, 'Description is required.'),
    image: z.string().url('Please provide an image URL.'),
});

const coreFeatureSchema = z.object({
    title: z.string().min(1, 'Title is required.'),
    description: z.string().min(1, 'Description is required.'),
});

const platformPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  platformPillars: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(platformPillarSchema),
  }),
  coreFeatures: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(coreFeatureSchema),
  }),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    buttonText: z.string().min(1, 'Button text is required.'),
    buttonLink: z.string().url('Please enter a valid URL.'),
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
                <img src={imageUrl || "https://placehold.co/100x60.png"} alt="Image preview" width={100} height={60} className="rounded-md border object-cover bg-muted" data-ai-hint="abstract illustration" />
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

const EditorAccordion = ({ control, watch, form }: { control: any, watch: any, form: any }) => {
    const { fields: pillarFields, append: appendPillar, remove: removePillar } = useFieldArray({ control, name: 'platformPillars.items' });
    const { fields: featureFields, append: appendFeature, remove: removeFeature } = useFieldArray({ control, name: 'coreFeatures.items' });
    
    return (
        <Accordion type="multiple" defaultValue={['hero']} className="w-full">
            <AccordionItem value="hero">
                <AccordionTrigger>Hero Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                            <FormField control={control} name="hero.title" render={({ field }) => (<FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="hero.subtitle" render={({ field }) => (<FormItem><FormLabel>Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="platformPillars">
                <AccordionTrigger>Platform Pillars Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                            <FormField control={control} name="platformPillars.title" render={({ field }) => (<FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="platformPillars.subtitle" render={({ field }) => (<FormItem><FormLabel>Section Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                             {pillarFields.map((field, index) => (
                                <Card key={field.id} className="p-4 bg-muted">
                                    <div className="flex justify-between items-center mb-2">
                                        <FormLabel>Pillar #{index + 1}</FormLabel>
                                         <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button type="button" variant="ghost" size="icon" className="text-destructive h-7 w-7"><Trash2 className="h-4 w-4" /></Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>This action will permanently delete this platform pillar.</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => removePillar(index)}>Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                    <FormField control={control} name={`platformPillars.items.${index}.title`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={control} name={`platformPillars.items.${index}.description`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <div className="mt-2">
                                        <ImageUploader fieldName={`platformPillars.items.${index}.image`} control={control} watch={watch} setValue={form.setValue} label="Image" />
                                    </div>
                                </Card>
                            ))}
                            <Button type="button" variant="outline" onClick={() => appendPillar({ title: '', description: '', image: '' })}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add Pillar
                           </Button>
                        </CardContent>
                    </Card>
                </AccordionContent>
            </AccordionItem>

            <AccordionItem value="coreFeatures">
                <AccordionTrigger>Core Features Section</AccordionTrigger>
                <AccordionContent>
                    <Card className="border-0 shadow-none">
                        <CardContent className="pt-6 space-y-4">
                            <FormField control={control} name="coreFeatures.title" render={({ field }) => (<FormItem><FormLabel>Section Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                            <FormField control={control} name="coreFeatures.subtitle" render={({ field }) => (<FormItem><FormLabel>Section Subtitle</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                            {featureFields.map((field, index) => (
                                <Card key={field.id} className="p-4 bg-muted">
                                    <div className="flex justify-between items-center mb-2">
                                        <FormLabel>Core Feature #{index + 1}</FormLabel>
                                         <AlertDialog>
                                            <AlertDialogTrigger asChild>
                                                <Button type="button" variant="ghost" size="icon" className="text-destructive h-7 w-7"><Trash2 className="h-4 w-4" /></Button>
                                            </AlertDialogTrigger>
                                            <AlertDialogContent>
                                                <AlertDialogHeader>
                                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                    <AlertDialogDescription>This action will permanently delete this core feature.</AlertDialogDescription>
                                                </AlertDialogHeader>
                                                <AlertDialogFooter>
                                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                    <AlertDialogAction onClick={() => removeFeature(index)}>Delete</AlertDialogAction>
                                                </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                    </div>
                                    <FormField control={control} name={`coreFeatures.items.${index}.title`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                    <FormField control={control} name={`coreFeatures.items.${index}.description`} render={({ field }) => (<FormItem className="mt-2"><FormLabel className="text-xs">Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>)} />
                                </Card>
                            ))}
                             <Button type="button" variant="outline" onClick={() => appendFeature({ title: '', description: '' })}>
                                <PlusCircle className="mr-2 h-4 w-4" /> Add Core Feature
                           </Button>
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

export function PlatformEditor({ content }: { content: PlatformPageFormValues }) {
  const { toast } = useToast();
  const [showPreview, setShowPreview] = React.useState(true);
  const { setBreadcrumbs } = useBreadcrumbs();

  const form = useForm<PlatformPageFormValues>({
    resolver: zodResolver(platformPageSchema),
    defaultValues: content,
  });

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Settings', href: '/settings' },
      { label: 'Website CMS', href: '/settings/website' },
      { label: 'Platform Page', href: '/settings/website/platform' },
    ]);
  }, [setBreadcrumbs]);


  const formData = form.watch();

  async function onSubmit(values: PlatformPageFormValues) {
    try {
        await updatePlatformPageContent(values);
        toast({
            title: 'Platform Page Updated',
            description: 'Your changes have been saved successfully.',
        });
    } catch(error) {
        console.error("Failed to update platform page:", error);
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
                    <h1 className="text-3xl font-bold tracking-tight">Platform Page Content</h1>
                    <p className="text-muted-foreground mt-1">
                    Manage the content for your public-facing platform page.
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
                     <EditorAccordion control={form.control} watch={form.watch} form={form} />
                   </ScrollArea>
                </div>
                
                {showPreview && (
                    <div className="lg:col-span-1">
                        <div className="sticky top-20 h-[calc(100vh-6rem)]">
                            <Card className="h-full bg-muted rounded-lg overflow-hidden">
                                <div className="h-full bg-white">
                                    <PlatformPreview {...formData} />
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

