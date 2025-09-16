
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Bot, ChevronDown, LogIn, Menu } from 'lucide-react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { onAuthStateChangedHelper } from '@/lib/firebase/auth';
import type { User } from 'firebase/auth';
import { Sheet, SheetContent, SheetTrigger } from '../ui/sheet';
import { cn } from '@/lib/utils';
import { usePathname } from 'next/navigation';

const navLinks = [
  { href: "/personalized-videos", label: "Personalized Videos" },
  { href: "/personalized-landing-pages", label: "Personalized Landing Pages" },
  { href: "/visitor-vault", label: "Visitor Vault" },
];

export const Header = () => {
    const [user, setUser] = React.useState<User | null>(null);
    const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);
    const pathname = usePathname();

    React.useEffect(() => {
        const unsubscribe = onAuthStateChangedHelper(setUser);
        // Cleanup subscription on unmount
        return () => unsubscribe();
    }, []);
    
    React.useEffect(() => {
        setIsMobileMenuOpen(false);
    }, [pathname]);

    return (
        <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
            <div className="flex h-14 items-center px-4">
                <div className="mr-4 flex">
                    <Link href="/" className="mr-6 flex items-center space-x-2">
                        <Bot className="h-6 w-6 text-primary" />
                        <span className="font-bold sm:inline-block">
                            SDRCloud.AI
                        </span>
                    </Link>
                    <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
                         <DropdownMenu>
                          <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-foreground/80 text-foreground/60">
                            Products <ChevronDown className="h-4 w-4" />
                          </DropdownMenuTrigger>
                          <DropdownMenuContent>
                            {navLinks.map(link => (
                                <DropdownMenuItem key={link.href} asChild>
                                    <Link href={link.href}>{link.label}</Link>
                                </DropdownMenuItem>
                            ))}
                          </DropdownMenuContent>
                        </DropdownMenu>
                         <Link href="/platform" className="transition-colors hover:text-foreground/80 text-foreground/60">
                            Platform
                        </Link>
                         <Link href="/pricing" className="transition-colors hover:text-foreground/80 text-foreground/60">
                            Pricing
                        </Link>
                    </nav>
                </div>

                {/* Mobile Menu */}
                <div className="md:hidden flex flex-1 items-center justify-end">
                    <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                        <SheetTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Menu />
                            </Button>
                        </SheetTrigger>
                        <SheetContent side="right">
                            <nav className="flex flex-col gap-4 mt-8">
                                {navLinks.map(link => (
                                    <Link key={link.href} href={link.href} className="text-lg font-medium text-foreground hover:text-primary">{link.label}</Link>
                                ))}
                                <Link href="/platform" className="text-lg font-medium text-foreground hover:text-primary">Platform</Link>
                                <Link href="/pricing" className="text-lg font-medium text-foreground hover:text-primary">Pricing</Link>
                                <hr className="my-2"/>
                                {user ? (
                                    <Button asChild>
                                        <Link href="/dashboard">Go to Dashboard</Link>
                                    </Button>
                                ) : (
                                    <>
                                        <Button variant="ghost" asChild>
                                            <Link href="/watch-demo">Watch Demo</Link>
                                        </Button>
                                        <Button asChild>
                                            <Link href="/login" className="flex items-center">
                                                <LogIn className="mr-2"/>
                                                Log In
                                            </Link>
                                        </Button>
                                    </>
                                )}
                            </nav>
                        </SheetContent>
                    </Sheet>
                </div>

                <div className="hidden md:flex flex-1 items-center justify-end space-x-2">
                    {user ? (
                        <Button asChild>
                            <Link href="/dashboard">Go to Dashboard</Link>
                        </Button>
                    ) : (
                        <>
                            <Button variant="ghost" asChild>
                                <Link href="/watch-demo">Watch Demo</Link>
                            </Button>
                            <Button variant="ghost" asChild>
                                <Link href="/login">Log In</Link>
                            </Button>
                            <Button asChild>
                                <Link href="/signup">Sign Up</Link>
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};
