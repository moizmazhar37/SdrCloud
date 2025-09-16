
'use client';
import * as React from 'react';
import { Eye, Target, Users, Bot, Bell, Database, Search, LineChart } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getVisitorVaultPageContent } from '@/lib/data/client-data';
import type { VisitorVaultPageFormValues } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function VisitorVaultPageSkeleton() {
    return (
        <div className="container mx-auto animate-pulse">
            <section className="py-20 md:py-28 bg-gray-100">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                    <Skeleton className="h-12 w-3/4 mx-auto" />
                    <Skeleton className="h-6 w-1/2 mx-auto" />
                    <div className="flex gap-4 justify-center pt-4">
                        <Skeleton className="h-12 w-32" />
                        <Skeleton className="h-12 w-32" />
                    </div>
                </div>
            </section>
        </div>
    );
}

const howItWorksIcons = [Search, LineChart, Bot, Target];
const featureIcons = [Eye, Database, Users, Bell];

export default function VisitorVaultPage() {
  const [content, setContent] = React.useState<VisitorVaultPageFormValues | null>(null);

  React.useEffect(() => {
    async function loadContent() {
        const data = await getVisitorVaultPageContent();
        setContent(data);
    }
    loadContent();
  }, []);

  if (!content) {
    return <VisitorVaultPageSkeleton />;
  }
  
  const { hero, howItWorks, features, finalCta } = content;

  return (
    <div className="container mx-auto">
      {/* Hero Section */}
      <section className="py-20 md:py-28 bg-background">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground">
                    {hero.title}
                </h1>
                <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
                    {hero.subtitle}
                </p>
                <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                    <Button size="lg" asChild>
                        <Link href={hero.cta1_link}>{hero.cta1_text}</Link>
                    </Button>
                    <Button size="lg" variant="outline" asChild>
                        <Link href={hero.cta2_link}>{hero.cta2_text}</Link>
                    </Button>
                </div>
            </div>
        </div>
      </section>

       {/* How it works Section */}
       <section className="py-20 md:py-24 bg-secondary">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight">{howItWorks.title}</h2>
              <p className="mt-2 text-lg text-muted-foreground max-w-3xl mx-auto">{howItWorks.subtitle}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                {howItWorks.items.map((step, index) => {
                    const StepIcon = howItWorksIcons[index] || Search;
                    return (
                    <Card key={index} className="text-center">
                        <CardHeader>
                             <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <StepIcon className="h-6 w-6" />
                            </div>
                            <CardTitle className="mt-4">{step.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{step.description}</p>
                        </CardContent>
                    </Card>
                )})}
            </div>
        </div>
       </section>

       {/* Features Section */}
        <section className="py-20">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tight">{features.title}</h2>
                <p className="mt-2 text-lg text-muted-foreground">{features.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {features.items.map((item, index) => {
                const FeatureIcon = featureIcons[index] || Eye;
                return (
                <div key={index} className="flex items-start gap-4">
                    <div className="flex-shrink-0 flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-primary-foreground mt-1">
                      <FeatureIcon className="h-6 w-6" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold">{item.title}</h3>
                        <p className="text-muted-foreground mt-1">{item.description}</p>
                    </div>
                </div>
              )})}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-20 md:py-24 bg-primary text-primary-foreground">
            <div className="mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl font-bold">{finalCta.title}</h2>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-primary-foreground/90">{finalCta.subtitle}</p>
                <div className="mt-8">
                    <Button size="lg" variant="secondary" asChild>
                        <Link href={finalCta.buttonLink}>{finalCta.buttonText}</Link>
                    </Button>
                </div>
            </div>
        </section>
    </div>
  );
}
