
'use client';
import * as React from 'react';
import { Bot, BarChart, Users, Zap, Target, Mail, MessageSquare, Phone, Video, FileText, Sparkles, PencilRuler, Telescope, Share2, Layers, Goal } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { getPersonalizedVideosPageContent } from '@/lib/data/client-data';
import type { PersonalizedVideosPageFormValues } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function PersonalizedVideosPageSkeleton() {
    return (
        <div className="container mx-auto animate-pulse">
            <section className="py-20 md:py-28 bg-gray-100">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                    <Skeleton className="h-12 w-3/4 mx-auto" />
                    <Skeleton className="h-6 w-1/2 mx-auto" />
                    <div className="pt-4">
                        <Skeleton className="h-12 w-32 mx-auto" />
                    </div>
                </div>
            </section>
        </div>
    );
}

const howItWorksIcons = [PencilRuler, Telescope, Layers, Zap];
const benefitIcons = [Sparkles, Share2, Goal];

export default function PersonalizedVideosPage() {
  const [content, setContent] = React.useState<PersonalizedVideosPageFormValues | null>(null);

  React.useEffect(() => {
    async function loadContent() {
      const data = await getPersonalizedVideosPageContent();
      setContent(data);
    }
    loadContent();
  }, []);

  if (!content) {
    return <PersonalizedVideosPageSkeleton />;
  }
  
  const { hero, howItWorks, benefits, finalCta } = content;

  const renderHTML = (htmlString: string) => ({ __html: htmlString });

  return (
    <div className="container mx-auto">
      {/* Hero Section */}
      <section className="py-20 md:py-28 bg-background">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="max-w-3xl mx-auto">
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground" dangerouslySetInnerHTML={renderHTML(hero.title)}></h1>
                <p className="mt-6 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
                    {hero.subtitle}
                </p>
                <div className="mt-8">
                    <Button size="lg" asChild>
                        <Link href={hero.ctaLink}>{hero.ctaText}</Link>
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
            <div className="space-y-20">
            {howItWorks.steps.map((feature, index) => {
              const FeatureIcon = howItWorksIcons[index] || Zap;
              return (
                <div key={index} className="grid md:grid-cols-2 gap-12 items-center">
                    <div className={index % 2 === 1 ? 'md:order-2' : ''}>
                        <div className="mb-4 flex items-center gap-4">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <span className="text-xl font-bold">{index + 1}</span>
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
                            data-ai-hint={feature.imageHint || 'abstract illustration'}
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
                  const BenefitIcon = benefitIcons[index] || Sparkles;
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
