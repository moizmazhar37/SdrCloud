
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Cookie, Settings, X } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';
import type { CookieBannerFormValues } from '@/lib/types';
import { usePathname } from 'next/navigation';
import { getCookieBannerContent } from '@/lib/data/client-data';
import { Skeleton } from '../ui/skeleton';

const COOKIE_CONSENT_KEY = 'sdrcloud_cookie_consent';

export const CookieBanner = () => {
    const [content, setContent] = React.useState<CookieBannerFormValues | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const [consent, setConsent] = React.useState<boolean | null>(null);
    const [showPreferences, setShowPreferences] = React.useState(false);
    const [cookieSettings, setCookieSettings] = React.useState<Record<string, boolean>>({});
    const pathname = usePathname();

    React.useEffect(() => {
        async function loadContent() {
            setIsLoading(true);
            const data = await getCookieBannerContent();
            setContent(data);
            if (data.cookieCategories) {
                setCookieSettings(data.cookieCategories.reduce((acc, cat) => ({...acc, [cat.id]: cat.isEnabled}), {}));
            }
            setIsLoading(false);
        }
        loadContent();
    }, []);

    React.useEffect(() => {
        try {
            const storedConsent = localStorage.getItem(COOKIE_CONSENT_KEY);
            if (storedConsent) {
                setConsent(JSON.parse(storedConsent));
            } else {
                setConsent(null); // No consent given yet
            }
        } catch (error) {
            console.error("Could not access localStorage:", error);
            setConsent(true); // Default to consented if localStorage is blocked
        }
    }, []);

    const handleConsent = (accepted: boolean, settings: any = null) => {
        try {
            localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify({ accepted, settings: settings || cookieSettings, timestamp: new Date().toISOString() }));
        } catch (error) {
            console.error("Could not access localStorage:", error);
        }
        setConsent(accepted);
        setShowPreferences(false);
    }
    
    const handleToggle = (id: string, isEnabled: boolean) => {
        setCookieSettings(prev => ({...prev, [id]: isEnabled}));
    }

    if (pathname.startsWith('/login') || pathname.startsWith('/signup') || pathname.startsWith('/dashboard') || pathname.startsWith('/sign')) {
        return null;
    }
    
    if (isLoading || consent !== null || !content || content.bannerStyle === 'none') {
        return null; // Don't show if loading, consent has been given, or content is not ready/disabled
    }

    const positionClasses = {
        'bottom-left': 'bottom-4 left-4',
        'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
        'bottom-right': 'bottom-4 right-4',
    }

    const bannerClasses = cn(
        'fixed z-50 w-full max-w-md',
        content.bannerStyle === 'bar' && positionClasses[content.position]
    );
    
    const dialogClasses = "fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4";

    return (
        <AnimatePresence>
            {!showPreferences && (
                <motion.div
                    initial={{ opacity: 0, y: 50 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 50 }}
                    className={content.bannerStyle === 'bar' ? bannerClasses : dialogClasses}
                >
                    <Card className="shadow-2xl">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Cookie /> {content.mainTitle}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">{content.mainDescription}</p>
                        </CardContent>
                        <CardFooter className="flex-col sm:flex-row gap-2">
                             <Button onClick={() => handleConsent(true)} className="w-full sm:w-auto">{content.acceptButtonText}</Button>
                             <Button onClick={() => handleConsent(false)} variant="outline" className="w-full sm:w-auto">{content.declineButtonText}</Button>
                             <Button onClick={() => setShowPreferences(true)} variant="ghost" className="w-full sm:w-auto">{content.manageButtonText}</Button>
                        </CardFooter>
                    </Card>
                </motion.div>
            )}

            {showPreferences && (
                 <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={dialogClasses}
                >
                    <Card className="shadow-2xl w-full max-w-lg relative">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Settings />{content.preferencesTitle}</CardTitle>
                            <CardDescription>{content.preferencesDescription}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-64 pr-4 -mr-4">
                                <div className="space-y-4">
                                    {content.cookieCategories.map(cat => (
                                        <div key={cat.id} className="flex justify-between items-start p-3 border rounded-lg">
                                            <div>
                                                <Label htmlFor={`cookie-${cat.id}`} className="font-semibold">{cat.name}</Label>
                                                <p className="text-xs text-muted-foreground mt-1">{cat.description}</p>
                                            </div>
                                            <Switch
                                                id={`cookie-${cat.id}`}
                                                checked={(cookieSettings as any)[cat.id]}
                                                onCheckedChange={(checked) => handleToggle(cat.id, checked)}
                                                disabled={!cat.isEditable}
                                            />
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        </CardContent>
                        <CardFooter className="justify-end">
                            <Button onClick={() => handleConsent(true, cookieSettings)}>{content.saveButtonText}</Button>
                        </CardFooter>
                        <Button variant="ghost" size="icon" className="absolute top-4 right-4 h-6 w-6" onClick={() => setShowPreferences(false)}>
                            <X className="h-4 w-4" />
                        </Button>
                    </Card>
                </motion.div>
            )}
        </AnimatePresence>
    )
}
