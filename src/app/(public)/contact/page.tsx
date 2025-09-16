
'use client';

import * as React from 'react';
import { Mail, Phone, Building } from 'lucide-react';
import Link from 'next/link';
import { getContactPageContent } from '@/lib/data/client-data';
import { ContactForm } from '@/components/website/contact-form';
import { Skeleton } from '@/components/ui/skeleton';
import type { ContactPageFormValues } from '@/lib/types';

function ContactPageSkeleton() {
    return (
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24 animate-pulse">
            <div className="text-center mb-12 space-y-4">
                <Skeleton className="h-12 w-3/4 mx-auto" />
                <Skeleton className="h-6 w-1/2 mx-auto" />
            </div>
            <div className="grid md:grid-cols-5 gap-12">
                <div className="md:col-span-3"><Skeleton className="h-[400px] w-full" /></div>
                <div className="md:col-span-2 space-y-6"><Skeleton className="h-[300px] w-full" /></div>
            </div>
        </div>
    );
}

export default function ContactPage() {
  const [content, setContent] = React.useState<ContactPageFormValues | null>(null);

  React.useEffect(() => {
    async function loadContent() {
        const data = await getContactPageContent();
        setContent(data);
    }
    loadContent();
  }, []);
  
  if (!content || !content.hero) {
    return <ContactPageSkeleton />;
  }
  
  const { hero, contactInfo } = content;

  return (
    <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-24">
      <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
            {hero.subtitle}
          </p>
      </div>

      <div className="grid md:grid-cols-5 gap-12">
        <div className="md:col-span-3">
            <ContactForm />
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
  );
}
