
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bot, CheckCircle, Zap, Phone, Mail, MessageSquare, Video, FileText, LayoutList } from 'lucide-react';
import Image from 'next/image';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { getHomePageContent } from '@/lib/data/client-data';
import type { HomePageFormValues } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

function HomePageSkeleton() {
    return (
        <div className="container mx-auto animate-pulse">
            <section className="pt-20 md:pt-32 pb-10 md:pb-16">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-2 gap-8 items-center">
                        <div className="space-y-4">
                            <Skeleton className="h-12 w-3/4" />
                            <Skeleton className="h-8 w-full" />
                            <Skeleton className="h-8 w-5/6" />
                            <div className="flex gap-4 pt-4">
                                <Skeleton className="h-12 w-32" />
                                <Skeleton className="h-12 w-32" />
                            </div>
                        </div>
                        <div>
                            <Skeleton className="h-[400px] w-full rounded-xl" />
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}

export default function HomePage() {
  const [content, setContent] = React.useState<HomePageFormValues | null>(null);

  React.useEffect(() => {
    async function loadContent() {
        const data = await getHomePageContent();
        setContent(data);
    }
    loadContent();
  }, []);
  
  if (!content) {
    return <HomePageSkeleton />;
  }
  
  const { hero, features, howItWorks, omniChannel, testimonials, finalCta } = content;

  const featureIcons = [Zap, Zap, Zap]; // Default icon
  const communicationChannels = [
    { icon: Mail, label: 'Emails' },
    { icon: Phone, label: 'Calls' },
    { icon: MessageSquare, label: 'Texts' },
    { icon: Video, label: 'Videos' },
    { icon: LayoutList, label: 'Websites' },
    { icon: FileText, label: 'Documents / Guides' },
  ];

  const safeImage = (url: string, fallback: string) => {
    return url && (url.startsWith('http') || url.startsWith('https')) ? url : fallback;
  }

  const testimonialsInOrder = testimonials ? testimonials : [];

  return (
    <div className="container mx-auto">
        {/* Hero Section */}
        <section className="pt-20 md:pt-32 pb-10 md:pb-16">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-8 items-center">
                <div className="">
                    <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-foreground">
                        {hero.title}
                    </h1>
                    <p className="mt-4 max-w-2xl text-lg md:text-xl text-muted-foreground">
                        {hero.subtitle}
                    </p>
                    <div className="mt-8 flex flex-col sm:flex-row gap-4">
                        <Button size="lg" asChild>
                            <Link href={hero.cta1_link}>{hero.cta1}</Link>
                        </Button>
                        <Button size="lg" variant="outline" asChild>
                            <Link href={hero.cta2_link}>{hero.cta2}</Link>
                        </Button>
                    </div>
                </div>
                <div className="">
                    <Image 
                        src={safeImage(hero.image, 'https://placehold.co/600x400.png')}
                        alt="SDRCloud.AI Prospect Dashboard"
                        width={600}
                        height={400}
                        className="rounded-xl shadow-2xl ring-1 ring-gray-900/10"
                        data-ai-hint="dashboard"
                    />
                </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="py-20 bg-secondary">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tight">{features.title}</h2>
                <p className="mt-2 text-lg text-muted-foreground">{features.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {features.items.map((feature, index) => {
                const FeatureIcon = featureIcons[index] || Zap;
                return (
                    <Card key={index} className="text-center">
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
                )
              })}
            </div>
          </div>
        </section>

         {/* How It Works Section */}
        <section className="py-20">
            <div className="mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 gap-12 items-center">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight">{howItWorks.title}</h2>
                        <p className="mt-4 text-lg text-muted-foreground">
                           {howItWorks.subtitle}
                        </p>
                        <ul className="mt-8 space-y-4">
                           {howItWorks.steps.map((step, index) => (
                                <li key={index} className="flex items-start gap-4">
                                    <CheckCircle className="h-6 w-6 text-primary mt-1" />
                                    <div>
                                        <h3 className="font-semibold">{step.title}</h3>
                                        <p className="text-muted-foreground">{step.description}</p>
                                    </div>
                                </li>
                           ))}
                        </ul>
                    </div>
                     <div>
                        <Image
                            src={safeImage(howItWorks.image, 'https://placehold.co/600x400.png')}
                            alt="SDRCloud.AI Dashboard"
                            width={600}
                            height={400}
                            className="rounded-lg shadow-xl"
                            data-ai-hint="dashboard chart"
                        />
                    </div>
                </div>
            </div>
        </section>

        {/* AI Agent Capabilities Section */}
        <section className="py-20 bg-secondary">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight">{omniChannel.title}</h2>
              <p className="mt-2 text-lg text-muted-foreground max-w-3xl mx-auto">{omniChannel.subtitle}</p>
            </div>
            <div className="grid md:grid-cols-2 gap-12 items-center">
                <div className="relative flex justify-center items-center">
                    <div className="absolute w-64 h-64 bg-primary/10 rounded-full animate-pulse"></div>
                    <div className="absolute w-48 h-48 bg-primary/20 rounded-full animate-pulse delay-200"></div>
                    <div className="relative bg-background p-6 rounded-full shadow-lg border">
                    <Bot className="h-16 w-16 text-primary" />
                    </div>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                    {omniChannel.items.map((channel, index) => {
                        const ChannelIcon = communicationChannels[index]?.icon || Mail;
                        return (
                            <Card key={channel.label} className="p-4 flex items-center gap-3">
                                <ChannelIcon className="h-6 w-6 text-primary" />
                                <span className="font-semibold">{channel.label}</span>
                            </Card>
                        )
                    })}
                </div>
            </div>
            <div className="grid md:grid-cols-2 gap-12 items-center mt-16">
                 <div className="md:order-2">
                    <h3 className="text-2xl font-semibold tracking-tight">{omniChannel.singleViewTitle}</h3>
                    <p className="text-muted-foreground mt-2">{omniChannel.singleViewSubtitle}</p>
                </div>
                <div className="md:order-1">
                    <Image
                    src={safeImage(omniChannel.singleViewImage, 'https://placehold.co/600x400.png')}
                    alt="Prospect activity timeline"
                    width={600}
                    height={400}
                    className="rounded-lg shadow-xl border"
                    data-ai-hint="timeline activity feed"
                    />
                </div>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-20 md:py-24">
            <div className="mx-auto px-4 sm:px-6 lg:px-8">
                <div className="bg-primary text-primary-foreground rounded-lg p-8 text-center">
                    <h2 className="text-3xl font-bold">{finalCta.title}</h2>
                    <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                        <Button size="lg" variant="secondary" asChild>
                            <Link href={finalCta.cta1_link}>{finalCta.cta1_text}</Link>
                        </Button>
                        <Button size="lg" variant="ghost" className="bg-primary-foreground/20 hover:bg-primary-foreground/30" asChild>
                            <Link href={finalCta.cta2_link}>{finalCta.cta2_text}</Link>
                        </Button>
                    </div>
                </div>
            </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-20">
          <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
                <h2 className="text-3xl font-bold tracking-tight">Loved by Sales Teams Everywhere</h2>
            </div>
            <Carousel
                opts={{
                    align: "start",
                }}
                className="w-full"
                >
                <CarouselContent>
                    {Array.from({ length: Math.ceil(testimonialsInOrder.length / 3) }).map((_, pageIndex) => (
                        <CarouselItem key={pageIndex}>
                        <div className="grid md:grid-cols-3 gap-8">
                            {testimonialsInOrder.slice(pageIndex * 3, pageIndex * 3 + 3).map((testimonial, index) => (
                                <Card key={index} className="flex flex-col">
                                    <CardContent className="pt-6 flex-grow">
                                        <p className="text-muted-foreground italic">"{testimonial.quote}"</p>
                                    </CardContent>
                                    <CardHeader className="flex-row items-center gap-4">
                                        <Avatar>
                                        <AvatarImage src={safeImage(testimonial.avatar, 'https://placehold.co/100x100.png')} alt={testimonial.name} data-ai-hint="person" />
                                        <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                        <CardTitle className="text-base">{testimonial.name}</CardTitle>
                                        <p className="text-sm text-muted-foreground">{testimonial.title}</p>
                                        </div>
                                    </CardHeader>
                                </Card>
                            ))}
                        </div>
                        </CarouselItem>
                    ))}
                </CarouselContent>
                <CarouselPrevious />
                <CarouselNext />
            </Carousel>
          </div>
        </section>
    </div>
  );
}
