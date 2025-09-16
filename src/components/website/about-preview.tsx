
'use client';

import type { AboutPageFormValues } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Briefcase, Lightbulb, Target } from 'lucide-react';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';

export const AboutPreview = (props: AboutPageFormValues) => {
    const { hero, mission, coreValues } = props;

    const safeImage = (url: string, fallback: string) => {
        return url && (url.startsWith('http') || url.startsWith('https')) ? url : fallback;
    }

    const valueIcons = [Lightbulb, Target, Briefcase];

    return (
        <ScrollArea className="h-full">
            <div className="bg-white text-black">
                <section className="py-20 md:py-28 bg-gray-50">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">{hero.title}</h1>
                    <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-gray-600">{hero.subtitle}</p>
                    </div>
                </section>

                <section className="py-20 md:py-24">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div>
                                <h2 className="text-3xl font-bold tracking-tight">{mission.title}</h2>
                                <p className="mt-4 text-lg text-gray-600">{mission.description}</p>
                            </div>
                            <div>
                                <Image
                                    src={safeImage(mission.image, "https://placehold.co/600x400.png")}
                                    alt="Team working together"
                                    width={600}
                                    height={400}
                                    className="rounded-lg shadow-xl"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                <section className="py-20 bg-gray-50">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tight">{coreValues.title}</h2>
                            <p className="mt-2 text-lg text-gray-600">{coreValues.subtitle}</p>
                        </div>
                        <div className="grid md:grid-cols-3 gap-8">
                        {coreValues.items.map((value, index) => {
                            const ValueIcon = valueIcons[index] || Lightbulb;
                            return (
                                <Card key={index} className="text-center border-0 shadow-none bg-transparent">
                                <CardHeader>
                                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <ValueIcon className="h-6 w-6" />
                                    </div>
                                    <CardTitle className="mt-4">{value.title}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-gray-600">{value.description}</p>
                                </CardContent>
                                </Card>
                            )
                        })}
                        </div>
                    </div>
                </section>
            </div>
        </ScrollArea>
    )
}

    