'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, Megaphone, Users, Target, ArrowRight } from 'lucide-react';
import { useRole } from '@/hooks/use-role';
import Link from 'next/link';

interface UserOnboardingProps {
  isOpen: boolean;
  onComplete: () => void;
}

const onboardingSteps = [
    {
        icon: Megaphone,
        title: 'Create Your First Campaign',
        description: 'Define a goal, choose your channels, and set the rules for your AI agent.',
        link: '/campaigns/new',
        cta: 'Create'
    },
    {
        icon: Bot,
        title: 'Configure a New Agent',
        description: 'Assign a new AI agent to your campaign to start engaging prospects.',
        link: '/agents/new',
        cta: 'Configure'
    },
    {
        icon: Users,
        title: 'Add Your First Prospects',
        description: 'Import a list of prospects or add them manually to get started.',
        link: '/prospects/import',
        cta: 'Add'
    }
]

export function UserOnboarding({ isOpen, onComplete }: UserOnboardingProps) {
    const { role, customerName } = useRole();
    const welcomeMessage = customerName ? `Welcome to ${customerName}'s Dashboard` : "Welcome to SDRCloud.AI!";

    return (
        <AnimatePresence>
        {isOpen && (
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm"
                aria-modal="true"
                role="dialog"
            >
                <motion.div
                    initial={{ scale: 0.95, y: 20 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0.95, y: 20 }}
                    className="w-full max-w-2xl"
                >
                    <Card className="shadow-2xl">
                        <CardHeader className="text-center">
                            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 mb-4">
                                <Bot className="h-8 w-8 text-primary" />
                            </div>
                            <CardTitle className="text-3xl">{welcomeMessage}</CardTitle>
                            <CardDescription className="text-lg">
                                Here are a few things you can do to get started.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="grid md:grid-cols-3 gap-4">
                           {onboardingSteps.map(step => (
                                <Card key={step.title} className="text-center">
                                    <CardHeader>
                                        <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                                            <step.icon className="h-5 w-5" />
                                        </div>
                                        <CardTitle className="text-lg mt-2">{step.title}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="text-sm text-muted-foreground">
                                        {step.description}
                                    </CardContent>
                                    <CardFooter>
                                        <Button asChild className="w-full" variant="outline" size="sm" onClick={onComplete}>
                                            <Link href={step.link}>
                                                {step.cta} <ArrowRight className="ml-2 h-4 w-4" />
                                            </Link>
                                        </Button>
                                    </CardFooter>
                                </Card>
                           ))}
                        </CardContent>
                        <CardFooter className="flex-col gap-4">
                           <Button onClick={onComplete} size="lg">Explore the Dashboard</Button>
                           <Button variant="link" size="sm" onClick={onComplete}>Skip for now</Button>
                        </CardFooter>
                    </Card>
                </motion.div>
            </motion.div>
        )}
        </AnimatePresence>
    );
}
