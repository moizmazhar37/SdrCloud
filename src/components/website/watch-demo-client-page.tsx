
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Mail, PlayCircle, Star, User, Video } from 'lucide-react';
import Image from 'next/image';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import type { WatchDemoPageFormValues } from '@/lib/types';

const formSchema = z.object({
  name: z.string().min(2, { message: 'Please enter your full name.' }),
  email: z.string().email({ message: 'Please enter a valid business email.' }),
});

type FormValues = z.infer<typeof formSchema>;
type DemoVideo = WatchDemoPageFormValues['videos'][0];

export function WatchDemoClientPage({ content }: { content: WatchDemoPageFormValues }) {
  const [isUnlocked, setIsUnlocked] = React.useState(false);
  const [selectedVideo, setSelectedVideo] = React.useState<DemoVideo | null>(content?.videos[0] || null);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: '', email: '' },
  });

  function onSubmit(values: FormValues) {
    toast({
      title: 'Access Granted!',
      description: "You've unlocked the demo library.",
    });
    setIsUnlocked(true);
  }
  
  if (!content) {
    return <div>Loading...</div>; // Or a skeleton loader
  }

  const { gate, videos: demoVideos } = content;

  return (
    <div className="relative min-h-screen bg-secondary">
      <section 
        className={cn(
            "py-12 md:py-16 transition-all duration-700 ease-in-out",
            !isUnlocked && "blur-lg scale-105"
        )}
      >
        <div className="mx-auto px-4 sm:px-6 lg:px-8 max-w-7xl">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-8">
            <div className="md:col-span-3">
                {selectedVideo ? (
                    <Card className="overflow-hidden bg-background/80 backdrop-blur-sm">
                        <a href={selectedVideo.videoUrl} target="_blank" rel="noopener noreferrer">
                          <div className="relative aspect-video">
                              <Image
                                  src={selectedVideo.image}
                                  alt={selectedVideo.title}
                                  layout="fill"
                                  objectFit="cover"
                                  data-ai-hint={selectedVideo.imageHint}
                              />
                              <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                                  <PlayCircle className="h-16 w-16 md:h-20 md:w-20 text-white/80 hover:text-white transition-transform hover:scale-110 cursor-pointer" />
                              </div>
                          </div>
                        </a>
                        <CardHeader>
                            <CardTitle className="text-xl md:text-2xl">{selectedVideo.title}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm md:text-base text-muted-foreground">{selectedVideo.description}</p>
                        </CardContent>
                        <CardFooter>
                            <p className="text-xs md:text-sm text-muted-foreground font-mono">Duration: {selectedVideo.duration}</p>
                        </CardFooter>
                    </Card>
                ) : (
                        <div className="flex items-center justify-center h-full rounded-lg border-2 border-dashed bg-muted aspect-video">
                        <p className="text-muted-foreground">Select a video from the library</p>
                    </div>
                )}
            </div>

            <div className="md:col-span-2">
                <Card className="h-full bg-background/80 backdrop-blur-sm">
                    <CardHeader>
                        <CardTitle>Demo Library</CardTitle>
                        <CardDescription>Select a video to watch.</CardDescription>
                    </CardHeader>
                    <CardContent>
                            <ScrollArea className="h-[50vh] md:h-[calc(100vh-20rem)] pr-4 -mr-4">
                            <div className="space-y-2">
                            {demoVideos.map((video) => (
                                <button 
                                    key={video.id} 
                                    onClick={() => setSelectedVideo(video)}
                                    className={cn(
                                        "w-full text-left p-2.5 rounded-lg border transition-all",
                                        selectedVideo?.id === video.id 
                                            ? "bg-primary text-primary-foreground border-primary" 
                                            : "bg-background hover:bg-muted"
                                    )}
                                >
                                    <div className="flex items-start gap-3">
                                        <Video className="h-4 w-4 mt-1 flex-shrink-0" />
                                        <div>
                                            <p className="font-semibold text-sm">{video.title}</p>
                                            <p className="text-xs text-muted-foreground">{video.duration}</p>
                                        </div>
                                    </div>
                                </button>
                            ))}
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>
            </div>
            </div>
        </div>
      </section>

      <AnimatePresence>
      {!isUnlocked && (
        <motion.section
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="absolute inset-0 z-10 flex items-center justify-center bg-background/30 backdrop-blur-sm"
        >
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="max-w-md mx-auto w-full p-4"
            >
                <Card className="shadow-2xl">
                <CardHeader className="text-center">
                    <CardTitle className="text-2xl font-bold">{gate.title}</CardTitle>
                    <CardDescription>{gate.subtitle}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel className="sr-only">Full Name</FormLabel>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <FormControl>
                                <Input placeholder="Full name" className="pl-10" {...field} />
                                </FormControl>
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                            <FormItem>
                            <FormLabel className="sr-only">Business Email</FormLabel>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <FormControl>
                                <Input placeholder="Business email" className="pl-10" {...field} />
                                </FormControl>
                            </div>
                            <FormMessage />
                            </FormItem>
                        )}
                        />
                        <Button type="submit" className="w-full" size="lg">Watch Demo</Button>
                    </form>
                    </Form>
                    <p className="text-xs text-muted-foreground text-center">
                    By continuing, you agree to our <Link href="/legal" className="underline hover:text-primary">Privacy Policy</Link> and consent to receive communications from us.
                    </p>
                    <div className="flex items-center justify-center gap-4 mt-4">
                        <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                            <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                        </div>
                        <span className="text-xs text-muted-foreground">Based on 5,387 reviews</span>
                    </div>
                </CardContent>
                </Card>
            </motion.div>
        </motion.section>
      )}
      </AnimatePresence>
    </div>
  );
}
