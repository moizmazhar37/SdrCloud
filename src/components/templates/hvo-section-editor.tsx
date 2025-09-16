
'use client';

import * as React from 'react';
import { useFormContext, useFieldArray, Controller } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, GripVertical, Trash2, Heading1, Heading2, Pilcrow, Video, Image as ImageIcon, Divide, Star, Users, MessageSquare, List, Link } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';

const sectionTypes = [
  { type: 'header', label: 'Header', icon: Heading1 },
  { type: 'hero', label: 'Hero', icon: Heading2 },
  { type: 'highlight_banner', label: 'Highlight Banner', icon: Pilcrow },
  { type: 'left_text_right_image', label: 'Left Text, Right Image', icon: ImageIcon },
  { type: 'right_text_left_image', label: 'Right Text, Left Image', icon: ImageIcon },
  { type: 'video', label: 'Video', icon: Video },
  { type: 'footer', label: 'Footer', icon: MessageSquare },
  { type: 'centered_cta', label: 'Centered CTA', icon: Link },
  { type: 'feature_grid', label: 'Feature Grid', icon: List },
  { type: 'testimonials', label: 'Testimonials', icon: Star },
];

export function HvoSectionEditor() {
  const { control } = useFormContext();
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'sections',
  });

  const addSection = (type: string) => {
    append({ id: `section-${Date.now()}`, type });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      {/* Left side: Added Sections */}
      <div className="md:col-span-3 space-y-4">
        {fields.length > 0 ? (
          fields.map((field, index) => (
             <Card key={field.id} className="flex items-center p-4">
                <GripVertical className="h-5 w-5 text-muted-foreground mr-2 cursor-grab" />
                <div className="flex-1">
                    <p className="font-semibold text-sm">{(field as any).type.replace(/_/g, ' ').replace(/\b\w/g, (l:string) => l.toUpperCase())}</p>
                </div>
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)}><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </Card>
          ))
        ) : (
          <Card className="flex items-center justify-center h-64 border-dashed">
            <div className="text-center text-muted-foreground">
              <p>No sections yet.</p>
              <p>Add sections from the right panel.</p>
            </div>
          </Card>
        )}
      </div>

      {/* Right side: Available Sections */}
      <div className="md:col-span-2 space-y-2">
         <Card className="p-4 bg-muted">
            <CardHeader className="p-0 pb-4 text-center">
                <CardTitle className="text-lg">Available Sections</CardTitle>
                <CardDescription className="text-xs">Click to add a section</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
                <div className="grid grid-cols-2 gap-2">
                    {sectionTypes.map(section => (
                        <Button key={section.type} type="button" variant="outline" className="justify-start" onClick={() => addSection(section.type)}>
                           <section.icon className="mr-2 h-4 w-4" /> {section.label}
                        </Button>
                    ))}
                </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
