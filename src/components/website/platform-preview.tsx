
'use client';

import type { PlatformPageFormValues } from '@/lib/types';
import { Bot, Zap, Target, Users, BrainCircuit, Goal, Scale, GitBranch, Briefcase } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ScrollArea } from '@/components/ui/scroll-area';

export const PlatformPreview = (props: PlatformPageFormValues) => {
    const { hero, platformPillars, coreFeatures, finalCta } = props;

    const safeImage = (url: string, fallback: string) => {
        return url && (url.startsWith('http') || url.startsWith('https')) ? url : fallback;
    }
    
    const renderHTML = (content: string) => {
        return { __html: content };
    }

    const pillarIcons = [Goal, Bot, BrainCircuit, Scale];
    const featureIcons = [GitBranch, Users, Target, Briefcase];

    return (
        <ScrollArea className="h-full">
            <div className="bg-white text-black">
                {/* Hero Section */}
                <section className="py-20 md:py-28 bg-gray-50">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">{hero.title}</h1>
                    <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-gray-600">{hero.subtitle}</p>
                    </div>
                </section>

                {/* Platform Pillars Section */}
                <section className="py-20 md:py-24">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl font-bold tracking-tight">{platformPillars.title}</h2>
                            <p className="mt-2 text-lg text-gray-600 max-w-3xl mx-auto">{platformPillars.subtitle}</p>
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
                                    <p className="text-xl text-gray-600">{pillar.description}</p>
                                </div>
                                <div className={index % 2 === 1 ? 'md:order-1' : ''}>
                                     <img
                                        src={safeImage(pillar.image, "https://placehold.co/500x300.png")}
                                        alt={pillar.title}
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

                {/* Core Features Section */}
                <section className="py-20 bg-gray-50">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tight">{coreFeatures.title}</h2>
                            <p className="mt-2 text-lg text-gray-600">{coreFeatures.subtitle}</p>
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
                                    <p className="text-gray-600">{feature.description}</p>
                                </CardContent>
                            </Card>
                        )})}
                        </div>
                    </div>
                </section>

                {/* Final CTA Section */}
                <section className="py-20 md:py-24 bg-primary text-primary-foreground">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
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
        </ScrollArea>
    )
}

    