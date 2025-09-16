
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Bot } from 'lucide-react';
import type { LegalDocument } from '@/lib/types';
import { getLegalDocs } from '@/lib/data/client-data';

export const Footer = () => {
    const [legalLinks, setLegalLinks] = React.useState<LegalDocument[]>([]);

    React.useEffect(() => {
        async function fetchLegalLinks() {
            try {
                const docs = await getLegalDocs();
                const publicDocs = docs.filter(doc => doc.status === 'Active' && (doc.visibility === 'public' || doc.visibility === 'both'));
                setLegalLinks(publicDocs);
            } catch (error) {
                console.error("Failed to fetch legal documents for footer:", error);
            }
        }
        fetchLegalLinks();
    }, []);

    return (
        <footer className="bg-background border-t">
            <div className="mx-auto px-4 sm:px-6 lg:px-8">
                <div className="py-8 md:py-12">
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
                        {/* Logo and description */}
                        <div className="md:col-span-4 lg:col-span-3">
                            <Link href="/" className="flex items-center gap-2 mb-2">
                                <Bot className="h-8 w-8 text-primary" />
                                <span className="text-xl font-bold">SDRCloud.AI</span>
                            </Link>
                            <p className="text-sm text-muted-foreground">
                                AI-powered sales automation to revolutionize prospect engagement.
                            </p>
                        </div>
                        {/* Links */}
                        <div className="md:col-span-8 lg:col-span-9 grid grid-cols-2 md:grid-cols-4 gap-8">
                            <div>
                                <h6 className="font-semibold mb-2">Product</h6>
                                <ul className="space-y-2">
                                    <li><Link href="/platform" className="text-sm text-muted-foreground hover:text-primary">Platform</Link></li>
                                    <li><Link href="/pricing" className="text-sm text-muted-foreground hover:text-primary">Pricing</Link></li>
                                    <li><Link href="/faq" className="text-sm text-muted-foreground hover:text-primary">FAQ</Link></li>
                                </ul>
                            </div>
                            <div>
                                <h6 className="font-semibold mb-2">Company</h6>
                                <ul className="space-y-2">
                                    <li><Link href="/about" className="text-sm text-muted-foreground hover:text-primary">About Us</Link></li>
                                    <li><Link href="/careers" className="text-sm text-muted-foreground hover:text-primary">Careers</Link></li>
                                    <li><Link href="/contact" className="text-sm text-muted-foreground hover:text-primary">Contact</Link></li>
                                </ul>
                            </div>
                            <div>
                                <h6 className="font-semibold mb-2">Legal</h6>
                                <ul className="space-y-2">
                                    {legalLinks.map(doc => (
                                        <li key={doc.id}>
                                            <Link href={`/legal/${doc.title.toLowerCase().replace(/\s+/g, '-')}`} className="text-sm text-muted-foreground hover:text-primary">
                                                {doc.title}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                     {/* Bottom bar */}
                    <div className="mt-8 pt-6 border-t flex flex-col md:flex-row justify-between items-center">
                        <p className="text-sm text-muted-foreground">
                            &copy; {new Date().getFullYear()} SDRCloud.AI. All rights reserved.
                        </p>
                        {/* Social links can be added here */}
                    </div>
                </div>
            </div>
        </footer>
    );
};
