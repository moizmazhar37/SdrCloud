
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Bot } from 'lucide-react';
import Link from 'next/link';

export default function LoginPage() {
  const router = useRouter();

  const handleSignIn = () => {
    // In a real app, this would involve an auth provider.
    // For this mock, we just redirect to the dashboard.
    router.push('/dashboard');
  };

  return (
    <div 
        className="relative flex min-h-screen w-full flex-col items-center justify-center bg-cover bg-center p-4"
        style={{ backgroundImage: "url('https://placehold.co/1920x1080.png')" }}
    >
        <div className="absolute inset-0 bg-background/90 z-0" />
       <div className="relative z-10 w-full mx-auto">
            <Card className="shadow-2xl max-w-md mx-auto">
                <CardHeader className="text-center">
                    <Link href="/" className="flex flex-col items-center gap-2 mb-4 group">
                        <Bot className="h-12 w-12 text-primary group-hover:scale-110 transition-transform" />
                        <CardTitle className="text-2xl font-bold group-hover:text-primary transition-colors">Welcome back to SDRCloud.AI</CardTitle>
                    </Link>
                    <CardDescription>Click below to sign in to your dashboard.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Button onClick={handleSignIn} className="w-full" size="lg">
                        Sign In
                    </Button>
                </CardContent>
                 <CardFooter className="justify-center">
                    <p className="text-sm text-muted-foreground">
                        Don't have an account?{' '}
                        <Link href="/signup" className="font-semibold text-primary hover:underline">
                            Sign Up
                        </Link>
                    </p>
                </CardFooter>
            </Card>
       </div>
    </div>
  );
}
