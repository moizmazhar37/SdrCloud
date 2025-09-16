
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, MapPin, Briefcase } from 'lucide-react';
import Link from 'next/link';
import { getCareersPageContent } from '@/lib/data/client-data';
import { Skeleton } from '@/components/ui/skeleton';
import type { CareersPageFormValues } from '@/lib/types';


function CareersPageSkeleton() {
    return (
        <div className="container mx-auto animate-pulse">
            <section className="py-20 md:py-28 bg-gray-100">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                    <Skeleton className="h-12 w-3/4 mx-auto" />
                    <Skeleton className="h-6 w-1/2 mx-auto" />
                </div>
            </section>
        </div>
    );
}

export default function CareersPage() {
  const [content, setContent] = React.useState<CareersPageFormValues | null>(null);

  React.useEffect(() => {
    async function loadContent() {
        const data = await getCareersPageContent();
        setContent(data);
    }
    loadContent();
  }, []);

  if (!content || !content.hero) {
    return <CareersPageSkeleton />;
  }
  
  const { hero, jobOpenings } = content;

  return (
    <div className="container mx-auto">
      {/* Hero Section */}
      <section className="py-20 md:py-28 bg-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
            {hero.subtitle}
          </p>
        </div>
      </section>

      {/* Open Positions Section */}
      <section className="py-20 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tight">Open Positions</h2>
                <p className="mt-2 text-lg text-muted-foreground">Find the role where you can make an impact.</p>
            </div>
            <div className="space-y-6 max-w-4xl mx-auto">
                {jobOpenings.map((job, index) => (
                    <Card key={index} className="hover:shadow-lg transition-shadow">
                        <CardHeader>
                            <CardTitle>{job.title}</CardTitle>
                            <CardDescription className="flex items-center gap-4 pt-1">
                                <span className="flex items-center gap-1.5"><Briefcase className="h-4 w-4" /> {job.department}</span>
                                <span className="flex items-center gap-1.5"><MapPin className="h-4 w-4" /> {job.location}</span>
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="flex items-center justify-between">
                            <p className="text-muted-foreground max-w-xl">{job.description}</p>
                            <Button asChild variant="outline">
                                <Link href={job.applyLink}>Apply Now <ArrowRight className="ml-2 h-4 w-4" /></Link>
                            </Button>
                        </CardContent>
                    </Card>
                ))}
            </div>
            <div className="text-center mt-12">
                <p className="text-muted-foreground">Don't see the right fit? <Link href="/contact" className="text-primary font-semibold hover:underline">Get in touch</Link> and tell us how you can help.</p>
            </div>
        </div>
      </section>
    </div>
  );
}
