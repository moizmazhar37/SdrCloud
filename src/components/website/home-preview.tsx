
'use client';

import type { HomePageFormValues } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Bot, CheckCircle, Zap, Phone, Mail, MessageSquare, Video, FileText, LayoutList } from 'lucide-react';
import Image from 'next/image';
import { ScrollArea } from '@/components/ui/scroll-area';
import Link from 'next/link';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

export const HomePreview = (props: HomePageFormValues) => {
    const { hero, features, howItWorks, omniChannel, testimonials, finalCta } = props;
    
    const safeImage = (url: string, fallback: string) => {
        return url && (url.startsWith('http') || url.startsWith('https')) ? url : fallback;
    }

    const testimonialsInOrder = testimonials ? testimonials : [];

    return (
        <ScrollArea className="h-full">
            <div className="bg-white text-black">
                {/* Hero Section */}
                <section className="pt-10 pb-5">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid md:grid-cols-2 gap-8 items-center">
                            <div>
                                <h1 className="text-4xl font-extrabold tracking-tight">{hero.title}</h1>
                                <p className="mt-4 max-w-2xl text-lg text-gray-600">{hero.subtitle}</p>
                                <div className="mt-8 flex flex-col sm:flex-row gap-4">
                                    <Button size="lg" asChild>
                                        <Link href={hero.cta1_link || '#'}>{hero.cta1}</Link>
                                    </Button>
                                    <Button size="lg" variant="outline" asChild>
                                        <Link href={hero.cta2_link || '#'}>{hero.cta2}</Link>
                                    </Button>
                                </div>
                            </div>
                            <div>
                                <Image 
                                    src={safeImage(hero.image, "https://placehold.co/600x400.png")}
                                    alt="Hero Image Preview"
                                    width={600}
                                    height={400}
                                    className="rounded-xl shadow-2xl ring-1 ring-gray-900/10"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Section */}
                <section className="py-10 bg-gray-50">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl font-bold tracking-tight">{features.title}</h2>
                            <p className="mt-2 text-lg text-gray-600">{features.subtitle}</p>
                        </div>
                        <div className="grid md:grid-cols-3 gap-8">
                        {features.items.map((feature, index) => (
                            <Card key={index} className="text-center">
                            <CardHeader>
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                    <Zap className="h-6 w-6" />
                                </div>
                                <CardTitle className="mt-4">{feature.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-600">{feature.description}</p>
                            </CardContent>
                            </Card>
                        ))}
                        </div>
                    </div>
                </section>

                {/* How It Works Section */}
                <section className="py-10">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="grid md:grid-cols-2 gap-12 items-center">
                            <div>
                                <h2 className="text-3xl font-bold tracking-tight">{howItWorks.title}</h2>
                                <p className="mt-4 text-lg text-gray-600">{howItWorks.subtitle}</p>
                                <ul className="mt-8 space-y-4">
                                    {howItWorks.steps.map((step, index) => (
                                         <li key={index} className="flex items-start gap-4">
                                            <CheckCircle className="h-6 w-6 text-primary mt-1" />
                                            <div>
                                                <h3 className="font-semibold">{step.title}</h3>
                                                <p className="text-gray-600">{step.description}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <Image
                                    src={safeImage(howItWorks.image, "https://placehold.co/600x400.png")}
                                    alt="How It Works Preview"
                                    width={600}
                                    height={400}
                                    className="rounded-lg shadow-xl"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* AI Agent Capabilities Section */}
                <section className="py-10 bg-gray-50">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold tracking-tight">{omniChannel.title}</h2>
                        <p className="mt-2 text-lg text-gray-600 max-w-3xl mx-auto">{omniChannel.subtitle}</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div className="relative flex justify-center items-center">
                            <div className="absolute w-64 h-64 bg-primary/10 rounded-full animate-pulse"></div>
                            <Bot className="h-24 w-24 text-primary z-10" />
                        </div>
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                            {omniChannel.items.map((channel, index) => (
                                <Card key={index} className="p-4 flex items-center justify-center gap-3">
                                    <span className="font-semibold">{channel.label}</span>
                                </Card>
                            ))}
                        </div>
                    </div>
                     <div className="grid md:grid-cols-2 gap-12 items-center mt-16">
                        <div className="md:order-2">
                            <h3 className="text-2xl font-semibold tracking-tight">{omniChannel.singleViewTitle}</h3>
                            <p className="text-gray-600 mt-2">{omniChannel.singleViewSubtitle}</p>
                        </div>
                        <div className="md:order-1">
                            <Image
                            src={safeImage(omniChannel.singleViewImage, "https://placehold.co/600x400.png")}
                            alt="Single View Preview"
                            width={600}
                            height={400}
                            className="rounded-lg shadow-xl border"
                            />
                        </div>
                    </div>
                </div>
                </section>

                 {/* Final CTA Section */}
                <section className="py-10">
                    <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="bg-primary text-primary-foreground rounded-lg p-8 text-center">
                            <h2 className="text-3xl font-bold">{finalCta.title}</h2>
                            <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
                                <Button size="lg" variant="secondary" asChild>
                                    <Link href={finalCta.cta1_link || '#'}>{finalCta.cta1_text}</Link>
                                </Button>
                                <Button size="lg" variant="ghost" className="bg-primary-foreground/20 hover:bg-primary-foreground/30" asChild>
                                    <Link href={finalCta.cta2_link || '#'}>{finalCta.cta2_text}</Link>
                                </Button>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Testimonials Section */}
                <section className="py-10">
                <div className="container mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold tracking-tight">Loved by Sales Teams Everywhere</h2>
                    </div>
                    {testimonialsInOrder && testimonialsInOrder.length > 0 ? (
                    <Carousel
                        opts={{ align: "start" }}
                        className="w-full"
                    >
                        <CarouselContent>
                            {Array.from({ length: Math.ceil(testimonialsInOrder.length / 3) }).map((_, pageIndex) => (
                                <CarouselItem key={pageIndex}>
                                <div className="grid md:grid-cols-3 gap-8">
                                    {testimonialsInOrder.slice(pageIndex * 3, pageIndex * 3 + 3).map((testimonial, index) => (
                                        <Card key={index} className="flex flex-col">
                                            <CardContent className="pt-6 flex-grow">
                                                <p className="text-gray-600 italic">"{testimonial.quote}"</p>
                                            </CardContent>
                                            <CardHeader className="flex-row items-center gap-4">
                                                <Avatar>
                                                    <AvatarImage src={safeImage(testimonial.avatar, "https://placehold.co/100x100.png")} alt={testimonial.name} />
                                                    <AvatarFallback>{testimonial.name.charAt(0)}</AvatarFallback>
                                                </Avatar>
                                                <div>
                                                    <CardTitle className="text-base">{testimonial.name}</CardTitle>
                                                    <p className="text-sm text-gray-600">{testimonial.title}</p>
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
                    ) : (
                        <p className="text-center text-gray-500">No testimonials yet.</p>
                    )}
                </div>
                </section>
            </div>
        </ScrollArea>
    )
}

    