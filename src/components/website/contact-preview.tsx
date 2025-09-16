
'use client';

import type { ContactPageFormValues } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, Building } from 'lucide-react';
import Link from 'next/link';
import { ScrollArea } from '@/components/ui/scroll-area';

export const ContactPreview = (props: ContactPageFormValues) => {
    const { hero, contactInfo } = props;

    return (
        <ScrollArea className="h-full">
            <div className="bg-white text-black">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24">
                    <div className="text-center mb-12">
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">{hero.title}</h1>
                        <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-gray-600">{hero.subtitle}</p>
                    </div>

                    <div className="grid md:grid-cols-5 gap-12">
                        <div className="md:col-span-3">
                        <Card>
                            <CardHeader>
                            <CardTitle>Send us a message</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                <div className="grid sm:grid-cols-2 gap-4">
                                    <Input placeholder="Jane Doe" disabled />
                                    <Input type="email" placeholder="jane.doe@example.com" disabled />
                                </div>
                                <Select disabled><SelectTrigger><SelectValue placeholder="Select a subject" /></SelectTrigger><SelectContent><SelectItem value="sales">Sales Inquiry</SelectItem></SelectContent></Select>
                                <Textarea rows={6} placeholder="Tell us what's on your mind..." disabled />
                                <Button type="button">Send Message</Button>
                                </div>
                            </CardContent>
                        </Card>
                        </div>
                        <div className="md:col-span-2 space-y-6">
                            <h2 className="text-2xl font-bold">Contact Information</h2>
                            <div className="space-y-4">
                                <div className="flex items-start gap-4">
                                    <Building className="h-6 w-6 text-primary mt-1" />
                                    <div>
                                        <h3 className="font-semibold">Our Office</h3>
                                        <p className="text-muted-foreground whitespace-pre-wrap">{contactInfo.address}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <Mail className="h-6 w-6 text-primary mt-1" />
                                    <div>
                                        <h3 className="font-semibold">Email Us</h3>
                                        <p className="text-muted-foreground">General: <Link href={`mailto:${contactInfo.generalEmail}`} className="hover:underline">{contactInfo.generalEmail}</Link></p>
                                        <p className="text-muted-foreground">Sales: <Link href={`mailto:${contactInfo.salesEmail}`} className="hover:underline">{contactInfo.salesEmail}</Link></p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-4">
                                    <Phone className="h-6 w-6 text-primary mt-1" />
                                    <div>
                                        <h3 className="font-semibold">Call Us</h3>
                                        <p className="text-muted-foreground">{contactInfo.phone}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </ScrollArea>
    )
}

    