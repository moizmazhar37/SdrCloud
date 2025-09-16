
'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Search, LifeBuoy, ArrowRight, Bot, Ticket } from 'lucide-react';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import type { HelpCategory } from '@/lib/types';
import { getHelpArticles } from '@/lib/data';

export default function SupportPage() {
    const [searchTerm, setSearchTerm] = React.useState('');
    const [allHelpArticles, setAllHelpArticles] = React.useState<HelpCategory[]>([]);
    const [loading, setLoading] = React.useState(true);
    const { setBreadcrumbs } = useBreadcrumbs();

    React.useEffect(() => {
        setBreadcrumbs([{ label: 'Support', href: '/support' }]);
        async function fetchArticles() {
            setLoading(true);
            const articles = await getHelpArticles();
            setAllHelpArticles(articles);
            setLoading(false);
        }
        fetchArticles();
    }, [setBreadcrumbs]);

    const filteredArticles = React.useMemo(() => {
        if (!searchTerm) return allHelpArticles;

        const lowercasedFilter = searchTerm.toLowerCase();
        
        return allHelpArticles.map(category => {
            const filtered = category.articles.filter(
                article => article.q.toLowerCase().includes(lowercasedFilter) || article.a.toLowerCase().includes(lowercasedFilter)
            );
            return { ...category, articles: filtered };
        }).filter(category => category.articles.length > 0);

    }, [searchTerm, allHelpArticles]);

    return (
        <div className="space-y-6">
            <div className="flex flex-col items-center text-center">
                <LifeBuoy className="h-16 w-16 text-primary mb-4" />
                <h1 className="text-4xl font-bold tracking-tight">Help & Support Center</h1>
                <p className="text-muted-foreground mt-2 max-w-2xl">
                    Find answers to your questions, learn how to use new features, and get the most out of SDRCloud.AI.
                </p>
            </div>

            <div className="relative max-w-2xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                    placeholder="Search for articles..."
                    className="pl-12 text-base h-12"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>
            
            {loading ? (
                 <div className="space-y-6 max-w-4xl mx-auto">
                    {[...Array(3)].map((_, i) => (
                        <Card key={i}><CardHeader><div className="h-6 bg-muted rounded w-1/3 animate-pulse" /></CardHeader><CardContent><div className="h-24 bg-muted rounded animate-pulse" /></CardContent></Card>
                    ))}
                 </div>
            ) : filteredArticles.length > 0 ? (
                <div className="space-y-6 max-w-4xl mx-auto">
                    {filteredArticles.map((category) => (
                      <React.Fragment key={category.category}>
                        <h2 className="text-xl font-semibold mt-6 mb-2">{category.category}</h2>
                        <Accordion type="single" collapsible className="w-full">
                            {category.articles.map((article, index) => (
                                <AccordionItem value={`item-${category.category}-${index}`} key={index}>
                                    <AccordionTrigger>{article.q}</AccordionTrigger>
                                    <AccordionContent>
                                        <div
                                            className="prose prose-sm max-w-none text-foreground"
                                            dangerouslySetInnerHTML={{ __html: article.a }}
                                        />
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                      </React.Fragment>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16">
                    <p className="text-lg font-semibold">No results found for "{searchTerm}"</p>
                    <p className="text-muted-foreground mt-2">
                        Try searching for a different term or <Link href="/contact" className="text-primary hover:underline">contact our support team</Link>.
                    </p>
                </div>
            )}
            
            <div className="max-w-4xl mx-auto">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>Can't find an answer?</CardTitle>
                            <CardDescription>Our AI Assistant or support team can help.</CardDescription>
                        </div>
                         <div className="flex items-center gap-2">
                            <Button variant="outline" asChild>
                                <Link href="/ai-assistant">
                                    <Bot className="mr-2 h-4 w-4" />
                                    AI Assistant Chat
                                </Link>
                            </Button>
                             <Button asChild>
                                <Link href="/support/new">
                                    <Ticket className="mr-2 h-4 w-4" />
                                    Submit a Ticket
                                </Link>
                            </Button>
                        </div>
                    </CardHeader>
                </Card>
            </div>
        </div>
    );
}
