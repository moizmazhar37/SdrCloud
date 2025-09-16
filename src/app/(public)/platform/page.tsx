
'use client';
import * as React from 'react';
import { Bot, Zap, Target, Users, BrainCircuit, Goal, Scale, GitBranch, Briefcase } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getPlatformPageContent } from '@/lib/data/client-data';
import type { PlatformPageFormValues } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function PlatformPageSkeleton() {
    return (
        <div className="container mx-auto animate-pulse">
            <section className="py-20 md:py-28 bg-gray-100">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                    <Skeleton className="h-12 w-3/4 mx-auto" />
                    <Skeleton className="h-6 w-1/2 mx-auto" />
                </div>
            </section>
            <section className="py-20 md:py-24">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="space-y-4">
                            <Skeleton className="h-10 w-1/2" />
                            <Skeleton className="h-5 w-full" />
                            <Skeleton className="h-5 w-5/6" />
                        </div>
                        <div>
                            <Skeleton className="h-[400px] w-full rounded-lg" />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

const pillarIcons = [Goal, Bot, BrainCircuit, Scale];
const featureIcons = [GitBranch, Users, Target, Briefcase];

export default function PlatformPage() {
    const [content, setContent] = React.useState<PlatformPageFormValues | null>(null);

    React.useEffect(() => {
        async function loadContent() {
            const data = await getPlatformPageContent();
            setContent(data);
        }
        loadContent();
    }, []);
    
    if (!content) {
      return <PlatformPageSkeleton />;
    }
    
    const { hero, platformPillars, coreFeatures, finalCta } = content;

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

       {/* Platform Pillars Section */}
       <section className="py-20 md:py-24">
        <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
                <h2 className="text-3xl font-bold tracking-tight">{platformPillars.title}</h2>
                <p className="mt-2 text-lg text-muted-foreground max-w-3xl mx-auto">{platformPillars.subtitle}</p>
            </div>
            <div className="space-y-20">
            {platformPillars.items.map((pillar, index) => {
                const PillarIcon = pillarIcons[index] || Goal;
                return (
                <div key={index} className="grid md:grid-cols-2 gap-12 items-center">
                    <div className={index % 2 === 1 ? 'md:order-2' : ''}>
                        <div className="inline-flex items-center gap-3 bg-primary/10 text-primary font-semibold px-4 py-2 rounded-full mb-4">
                            <PillarIcon className="h-6 w-6" />
                            <span className="text-lg">{pillar.title}</span>
                        </div>
                        <p className="text-xl text-muted-foreground">{pillar.description}</p>
                    </div>
                    <div className={index % 2 === 1 ? 'md:order-1' : ''}>
                         <Image
                            src={pillar.image}
                            alt={pillar.title}
                            width={500}
                            height={300}
                            className="rounded-lg shadow-xl"
                            data-ai-hint="abstract illustration"
                        />
                    </div>
                </div>
            )})}
            </div>
        </div>
       </section>
       
       {/* Core Features Section */}
        <section className="py-20 bg-secondary">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tight">{coreFeatures.title}</h2>
                <p className="mt-2 text-lg text-muted-foreground">{coreFeatures.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {coreFeatures.items.map((feature, index) => {
                  const FeatureIcon = featureIcons[index] || Zap;
                  return (
                    <Card key={index} className="text-center border-0 shadow-none bg-transparent">
                        <CardHeader>
                            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                            <FeatureIcon className="h-6 w-6" />
                            </div>
                            <CardTitle className="mt-4">{feature.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-muted-foreground">{feature.description}</p>
                        </CardContent>
                    </Card>
                )})}
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-20 md:py-24 bg-primary text-primary-foreground">
            <div className="mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <h2 className="text-3xl font-bold">{finalCta.title}</h2>
                <p className="mt-4 max-w-2xl mx-auto text-lg text-primary-foreground/90">
                   {finalCta.subtitle}
                </p>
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
