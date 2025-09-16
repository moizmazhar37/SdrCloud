
'use client';

import * as React from 'react';
import { useFormContext, useFieldArray, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, GripVertical, Trash2, Globe, Link, Image as ImageIcon, Video, Mic, Upload, Settings } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

type SceneType = 'static_url' | 'dynamic_url' | 'upload_image' | 'upload_video';

const sceneTypes = [
    { type: 'static_url', label: 'Static URL', icon: Globe },
    { type: 'dynamic_url', label: 'Dynamic URL', icon: Link },
    { type: 'upload_image', label: 'Upload Image', icon: ImageIcon },
    { type: 'upload_video', label: 'Upload Video Clip', icon: Video },
];

const mockDataFields = [
    { value: '{{prospect_website}}', label: 'Prospect Website' },
    { value: '{{linkedin_profile}}', label: 'LinkedIn Profile' },
    { value: '{{company_news_url}}', label: 'Company News URL' },
    { value: '{{company_logo_url}}', label: 'Company Logo URL' },
];


export function SceneEditor() {
  const { control, getValues } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({
    control,
    name: 'sections',
  });

  const addScene = (type: SceneType) => {
    let newScene: any = {
      id: `section-${Date.now()}`,
      type: type,
      duration: 10,
      scroll: false,
      audioType: 'prompt',
      audioSource: '',
    };

    switch (type) {
        case 'static_url':
            newScene.source = 'https://sdrcloud.ai';
            newScene.audioSource = `Hi {{prospect_name}}, I was just looking at your website and wanted to reach out...`;
            break;
        case 'dynamic_url':
            newScene.source = '{{prospect_website}}';
            newScene.audioSource = `I was just on {{prospect_website}} and noticed...`;
            break;
        case 'upload_image':
            newScene.sourceType = 'static_url';
            newScene.source = 'https://placehold.co/1280x720.png';
            newScene.audioSource = 'I thought this image might be relevant to our conversation...';
            break;
        case 'upload_video':
            newScene.sourceType = 'static_url';
            newScene.source = 'https://placehold.co/1280x720.png'; // Placeholder for video
            newScene.useEmbeddedAudio = true;
            newScene.audioSource = 'Here is a short clip I recorded for you...';
            break;
    }
    
    append(newScene);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      {/* Left side: Previews & Config */}
      <div className="md:col-span-3 space-y-4">
        {fields.length > 0 ? (
          fields.map((field, index) => (
             <Card key={field.id}>
              <CardHeader>
                <div className="flex justify-between items-center">
                    <CardTitle className="text-base">Section {index + 1}: { (field as any).type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) }</CardTitle>
                     <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                 {/* Static URL Input */}
                 {(field as any).type === 'static_url' && (
                   <FormField
                      control={control}
                      name={`sections.${index}.source`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Static URL</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                 )}
                 
                  {/* Dynamic URL Input */}
                 {(field as any).type === 'dynamic_url' && (
                    <FormField
                    control={control}
                    name={`sections.${index}.source`}
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Dynamic URL from Data Sheet</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select a data field..." />
                                </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                                {mockDataFields.map(dataField => (
                                    <SelectItem key={dataField.value} value={dataField.value}>{dataField.label}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                 )}
                 
                 {/* Upload Image Input */}
                 {(field as any).type === 'upload_image' && (
                    <div className="space-y-4">
                        <FormField
                            control={control}
                            name={`sections.${index}.sourceType`}
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Image Source Type</FormLabel>
                                <RadioGroup onValueChange={field.onChange} defaultValue={getValues(`sections.${index}.sourceType`)} className="flex gap-4">
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="static_url" /></FormControl><FormLabel className="font-normal">Static URL</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="dynamic_url" /></FormControl><FormLabel className="font-normal">Dynamic URL</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="upload" /></FormControl><FormLabel className="font-normal">Upload</FormLabel></FormItem>
                                </RadioGroup>
                            </FormItem>
                            )}
                        />
                        {getValues(`sections.${index}.sourceType`) === 'upload' ? (
                            <FormField
                                control={control}
                                name={`sections.${index}.source`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Upload Image</FormLabel>
                                        <FormControl><Input type="file" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ) : (
                             <FormField
                                control={control}
                                name={`sections.${index}.source`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Image URL or Data Field</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                        )}
                    </div>
                 )}

                 {/* Upload Video Input */}
                 {(field as any).type === 'upload_video' && (
                    <div className="space-y-4">
                        <FormField
                            control={control}
                            name={`sections.${index}.sourceType`}
                            render={({ field }) => (
                            <FormItem>
                                <FormLabel>Video Source Type</FormLabel>
                                <RadioGroup onValueChange={field.onChange} defaultValue={getValues(`sections.${index}.sourceType`)} className="flex gap-4">
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="static_url" /></FormControl><FormLabel className="font-normal">Static URL</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="dynamic_url" /></FormControl><FormLabel className="font-normal">Dynamic URL</FormLabel></FormItem>
                                    <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="upload" /></FormControl><FormLabel className="font-normal">Upload</FormLabel></FormItem>
                                </RadioGroup>
                            </FormItem>
                            )}
                        />
                         {getValues(`sections.${index}.sourceType`) === 'upload' ? (
                             <FormField
                                control={control}
                                name={`sections.${index}.source`}
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Upload Video</FormLabel>
                                        <FormControl><Input type="file" onChange={(e) => field.onChange(e.target.files?.[0])} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                         ) : (
                             <FormField
                                control={control}
                                name={`sections.${index}.source`}
                                render={({ field }) => (
                                    <FormItem>
                                    <FormLabel>Video URL or Data Field</FormLabel>
                                    <FormControl><Input {...field} /></FormControl>
                                    <FormMessage />
                                    </FormItem>
                                )}
                            />
                         )}
                         <FormField
                            control={control}
                            name={`sections.${index}.useEmbeddedAudio`}
                            render={({ field }) => (
                                <FormItem className="flex items-center gap-2 space-y-0">
                                    <FormControl><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                                    <FormLabel className="font-normal">Use embedded audio from video clip</FormLabel>
                                </FormItem>
                            )}
                        />
                    </div>
                 )}


                 {/* Duration & Scroll */}
                 <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={control}
                      name={`sections.${index}.duration`}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Duration (s)</FormLabel>
                          <FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    {((field as any).type === 'static_url' || (field as any).type === 'dynamic_url') && (
                        <FormField
                        control={control}
                        name={`sections.${index}.scroll`}
                        render={({ field }) => (
                            <FormItem className="flex flex-col">
                                <FormLabel>Scroll Page</FormLabel>
                                <FormControl className="mt-2"><Switch checked={field.value} onCheckedChange={field.onChange} /></FormControl>
                            </FormItem>
                        )}
                        />
                    )}
                 </div>

                {/* Audio Configuration */}
                {((field as any).type !== 'upload_video' || !getValues(`sections.${index}.useEmbeddedAudio`)) && (
                    <FormField
                        control={control}
                        name={`sections.${index}.audioType`}
                        render={({ field }) => (
                        <FormItem>
                            <FormLabel>Audio Source</FormLabel>
                            <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4">
                                <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="prompt" /></FormControl><FormLabel className="font-normal flex items-center gap-1"><Mic/> AI Prompt</FormLabel></FormItem>
                                <FormItem className="flex items-center space-x-2"><FormControl><RadioGroupItem value="upload" /></FormControl><FormLabel className="font-normal flex items-center gap-1"><Upload/> Upload File</FormLabel></FormItem>
                            </RadioGroup>
                        </FormItem>
                        )}
                    />
                )}
                 {((field as any).type !== 'upload_video' || !getValues(`sections.${index}.useEmbeddedAudio`)) && (
                    <FormField
                        control={control}
                        name={`sections.${index}.audioSource`}
                        render={({ field }) => (
                            <FormItem>
                            {getValues(`sections.${index}.audioType`) === 'prompt' ? (
                                <FormControl><Textarea {...field} rows={3} placeholder="Enter a script for the AI voice..." /></FormControl>
                            ) : (
                                <FormControl><Input type="file" {...field} /></FormControl>
                            )}
                            <FormMessage />
                            </FormItem>
                        )}
                    />
                 )}

              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="flex items-center justify-center h-64 border-dashed">
            <div className="text-center text-muted-foreground">
              <p>No scenes yet.</p>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="link">Add your first scene</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    {sceneTypes.map(scene => (
                        <DropdownMenuItem key={scene.type} onClick={() => addScene(scene.type)}>
                           <scene.icon className="mr-2 h-4 w-4" /> {scene.label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </Card>
        )}
         {fields.length > 0 && (
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full">
                        <PlusCircle className="mr-2 h-4 w-4" /> Add New Section
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56">
                    {sceneTypes.map(scene => (
                        <DropdownMenuItem key={scene.type} onClick={() => addScene(scene.type)}>
                        <scene.icon className="mr-2 h-4 w-4" /> {scene.label}
                        </DropdownMenuItem>
                    ))}
                </DropdownMenuContent>
            </DropdownMenu>
         )}
      </div>

      {/* Right side: Scene Timeline */}
      <div className="md:col-span-2 space-y-2">
         <Card className="p-4 bg-muted">
            <CardHeader className="p-0 text-center">
                <CardTitle className="text-lg">Video Preview & Timeline</CardTitle>
            </CardHeader>
            <CardContent className="p-0 mt-4">
                <div className="aspect-video bg-background rounded-md flex items-center justify-center text-muted-foreground">
                    <p>Preview</p>
                </div>
                <div className="mt-4 space-y-2">
                    {fields.map((field, index) => (
                        <div key={field.id} className="p-2 flex items-center gap-2 border rounded-md bg-background">
                            <GripVertical className="h-5 w-5 text-muted-foreground cursor-grab" />
                            <div className="flex-1">
                                <p className="font-semibold text-sm">Section {index + 1}: {(field as any).type.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}</p>
                                <p className="text-xs text-muted-foreground">
                                    {(field as any).duration}s | Audio: {getValues(`sections.${index}.audioType`)}
                                </p>
                            </div>
                            <Button variant="ghost" size="icon" className="h-7 w-7"><Settings className="h-4 w-4" /></Button>
                        </div>
                    ))}
                </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
