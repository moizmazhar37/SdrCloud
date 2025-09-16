
'use client';
import * as React from 'react';
import { Brush, AppWindow, Database, Zap, LineChart, Target, Users } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getPersonalizedLandingPagesContent } from '@/lib/data/client-data';
import type { LandingPageFormValues } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function PersonalizedLandingPagesSkeleton() {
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

const featureIcons = [Brush, Database, Zap];
const benefitIcons = [Users, LineChart, Target];

export default function PersonalizedLandingPagesPage() {
  const [content, setContent] = React.useState<LandingPageFormValues | null>(null);

  React.useEffect(() => {
      async function loadContent() {
          const data = await getPersonalizedLandingPagesContent();
          setContent(data);
      }
      loadContent();
  }, []);

  if (!content) {
    return <PersonalizedLandingPagesSkeleton />;
  }
  
  const { hero, features, benefits, finalCta } = content;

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
              <h2 className="text-3xl font-bold tracking-tight">{features.title}</h2>
              <p className="mt-2 text-lg text-muted-foreground max-w-3xl mx-auto">{features.subtitle}</p>
            </div>
            <div className="space-y-20">
            {features.items.map((feature, index) => {
              const FeatureIcon = featureIcons[index] || Zap;
              return (
                <div key={index} className="grid md:grid-cols-2 gap-12 items-center">
                    <div className={index % 2 === 1 ? 'md:order-2' : ''}>
                        <div className="mb-4 flex items-center gap-4">
                             <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <FeatureIcon className="h-6 w-6" />
                            </div>
                            <h2 className="text-3xl font-bold tracking-tight">{feature.title}</h2>
                        </div>
                        <p className="text-lg text-muted-foreground">{feature.description}</p>
                    </div>
                    <div className={index % 2 === 1 ? 'md:order-1' : ''}>
                         <Image
                            src={feature.image}
                            alt={feature.title}
                            width={500}
                            height={300}
                            className="rounded-lg shadow-xl"
                        />
                    </div>
                </div>
            )})}
            </div>
        </div>
       </section>

       {/* Benefits Section */}
        <section className="py-20">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tight">{benefits.title}</h2>
                <p className="mt-2 text-lg text-muted-foreground">{benefits.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {benefits.items.map((item, index) => {
                const BenefitIcon = benefitIcons[index] || Users;
                return (
                <Card key={index} className="text-center bg-background">
                  <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <BenefitIcon className="h-6 w-6" />
                    </div>
                    <CardTitle className="mt-4">{item.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground">{item.description}</p>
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
