
'use client';

import * as React from 'react';
import type { FaqPageFormValues } from '@/lib/types';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';

export const FaqPreview = (props: FaqPageFormValues) => {
    const { faqs } = props;
    const [searchTerm, setSearchTerm] = React.useState('');

    const filteredFaqs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchTerm.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const renderHTML = (content: string) => {
        return { __html: content };
    }

    return (
        <ScrollArea className="h-full">
            <div className="bg-white text-black">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-12">
                    <div className="text-center mb-12">
                        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">Frequently Asked Questions</h1>
                        <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-gray-600">
                        Find answers to common questions about SDRCloud.AI.
                        </p>
                    </div>
                    <Card className="max-w-4xl mx-auto">
                        <CardHeader>
                            <CardTitle>Help & Support</CardTitle>
                            <CardDescription>
                                If you cannot find an answer here, please <Link href="/contact" className="text-primary hover:underline">contact our support team</Link>.
                            </CardDescription>
                            <div className="relative pt-4">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input
                                    placeholder="Search questions..."
                                    className="pl-10"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                {filteredFaqs.map((entry, index) => (
                                    <AccordionItem value={`item-${index + 1}`} key={index}>
                                        <AccordionTrigger>{entry.question}</AccordionTrigger>
                                        <AccordionContent>
                                            <div
                                                className="prose prose-sm max-w-none text-foreground"
                                                dangerouslySetInnerHTML={renderHTML(entry.answer)}
                                            />
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                            {filteredFaqs.length === 0 && (
                                <div className="text-center text-gray-500 py-8">
                                    <p>No results found for "{searchTerm}".</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </ScrollArea>
    )
}

    