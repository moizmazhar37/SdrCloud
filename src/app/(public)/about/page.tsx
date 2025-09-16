
'use client';

import * as React from 'react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { getAboutPageContent } from '@/lib/data/client-data';
import { Briefcase, Lightbulb, Target } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import type { AboutPageFormValues } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function AboutPageSkeleton() {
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


export default function AboutPage() {
  const [content, setContent] = React.useState<AboutPageFormValues | null>(null);
  
  React.useEffect(() => {
    async function loadContent() {
        const data = await getAboutPageContent();
        setContent(data);
    }
    loadContent();
  }, []);
  
  if (!content) {
    return <AboutPageSkeleton />;
  }
  
  const { hero, mission, coreValues } = content;
  const valueIcons = [Lightbulb, Target, Briefcase];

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

      {/* Our Mission Section */}
      <section className="py-20 md:py-24">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight">{mission.title}</h2>
                    <p className="mt-4 text-lg text-muted-foreground">
                        {mission.description}
                    </p>
                </div>
                <div>
                    <Image
                        src={mission.image}
                        alt={mission.title}
                        width={600}
                        height={400}
                        className="rounded-lg shadow-xl"
                        data-ai-hint={mission.imageHint || 'team collaboration'}
                    />
                </div>
            </div>
        </div>
      </section>

      {/* Core Values Section */}
       <section className="py-20 bg-secondary">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tight">{coreValues.title}</h2>
                <p className="mt-2 text-lg text-muted-foreground">{coreValues.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {coreValues.items.map((value, index) => {
                const ValueIcon = valueIcons[index] || Lightbulb;
                return (
                  <Card key={value.title} className="text-center border-0 shadow-none bg-transparent">
                    <CardHeader>
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                        <ValueIcon className="h-6 w-6" />
                      </div>
                      <CardTitle className="mt-4">{value.title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground">{value.description}</p>
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        </section>
      
    </div>
  );
}
