
'use client';

import * as React from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Input } from '@/components/ui/input';
import { Search } from 'lucide-react';

interface FaqItem {
  question: string;
  answer: string;
}

interface FaqSearchProps {
  allFaqs: FaqItem[];
}

export default function FaqSearch({ allFaqs }: FaqSearchProps) {
    const [searchTerm, setSearchTerm] = React.useState('');
    
    const filteredFaqs = React.useMemo(() => {
        if (!searchTerm) return allFaqs;

        return allFaqs.filter(
            faq => faq.question.toLowerCase().includes(searchTerm.toLowerCase()) || faq.answer.toLowerCase().includes(searchTerm.toLowerCase())
        );

    }, [searchTerm, allFaqs]);

    const renderHTML = (content: string) => {
        return { __html: content };
    }

    return (
        <div className="space-y-4">
            <div className="relative pt-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                    placeholder="Search questions..."
                    className="pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
             <Accordion type="single" collapsible className="w-full">
                {filteredFaqs.map((entry, index) => (
                    <AccordionItem value={`item-${index}`} key={index}>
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
                <div className="text-center text-muted-foreground py-8">
                    <p>No results found for "{searchTerm}".</p>
                </div>
            )}
        </div>
    )
}
