
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Bot, Mail, User, KeyRound } from 'lucide-react';
import Link from 'next/link';

export default function SignUpPage() {
  const router = useRouter();

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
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
                        <CardTitle className="text-2xl font-bold group-hover:text-primary transition-colors">Create your SDRCloud.AI Account</CardTitle>
                    </Link>
                    <CardDescription>Join the future of sales automation.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <form onSubmit={handleSignUp} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                             <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="name" placeholder="John Doe" required className="pl-10" />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                             <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="email" type="email" placeholder="john.doe@company.com" required className="pl-10" />
                            </div>
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                             <div className="relative">
                                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                <Input id="password" type="password" placeholder="••••••••" required className="pl-10" />
                            </div>
                        </div>
                        <Button type="submit" className="w-full" size="lg">
                            Create Account
                        </Button>
                    </form>
                </CardContent>
                 <CardFooter className="justify-center">
                    <p className="text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link href="/login" className="font-semibold text-primary hover:underline">
                            Log In
                        </Link>
                    </p>
                </CardFooter>
            </Card>
       </div>
    </div>
  );
}

