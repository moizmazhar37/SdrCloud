
'use client';

import * as React from 'react';
import type { CookieBannerFormValues } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Cookie, Settings, X } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

export const CookieBannerPreview = (props: CookieBannerFormValues) => {
    const [showBanner, setShowBanner] = React.useState(true);
    const [showPreferences, setShowPreferences] = React.useState(false);
    const [cookieSettings, setCookieSettings] = React.useState(
        props.cookieCategories.reduce((acc, cat) => ({...acc, [cat.id]: cat.isEnabled}), {})
    );

    React.useEffect(() => {
        setCookieSettings(props.cookieCategories.reduce((acc, cat) => ({...acc, [cat.id]: cat.isEnabled}), {}));
    }, [props.cookieCategories])

    const handleToggle = (id: string, isEnabled: boolean) => {
        setCookieSettings(prev => ({...prev, [id]: isEnabled}));
    }

    const resetState = () => {
        setShowBanner(true);
        setShowPreferences(false);
    }
    
    if (!showBanner && !showPreferences) {
        return (
             <div className="flex flex-col items-center gap-4">
                 <p className="text-sm text-muted-foreground">Banner hidden. Click to show again.</p>
                <Button onClick={resetState}>Show Banner</Button>
            </div>
        )
    }

    const positionClasses = {
        'bottom-left': 'justify-start items-end',
        'bottom-center': 'justify-center items-end',
        'bottom-right': 'justify-end items-end',
    }

    const bannerContainerClasses = cn(
        'relative w-full h-full flex p-4',
        props.bannerStyle === 'bar' ? positionClasses[props.position] : 'items-center justify-center bg-black/10'
    );
    

    return (
        <AnimatePresence>
            {showBanner && !showPreferences && (
                <motion.div
                    initial={{ opacity: 0, y: props.bannerStyle === 'bar' ? 20 : 0 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: props.bannerStyle === 'bar' ? 20 : 0 }}
                    className={bannerContainerClasses}
                >
                    <Card className="shadow-2xl w-full max-w-md">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Cookie /> {props.mainTitle}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-muted-foreground">{props.mainDescription}</p>
                        </CardContent>
                        <CardFooter className="flex-col sm:flex-row gap-2">
                             <Button onClick={() => setShowBanner(false)} className="w-full sm:w-auto">{props.acceptButtonText}</Button>
                             <Button onClick={() => setShowBanner(false)} variant="outline" className="w-full sm:w-auto">{props.declineButtonText}</Button>
                             <Button onClick={() => setShowPreferences(true)} variant="ghost" className="w-full sm:w-auto">{props.manageButtonText}</Button>
                        </CardFooter>
                    </Card>
                </motion.div>
            )}

            {showPreferences && (
                 <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="relative w-full h-full flex items-center justify-center bg-black/10 p-4"
                >
                    <Card className="shadow-2xl w-full max-w-lg relative">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Settings />{props.preferencesTitle}</CardTitle>
                            <CardDescription>{props.preferencesDescription}</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <ScrollArea className="h-64 pr-4 -mr-4">
                                <div className="space-y-4">
                                    {props.cookieCategories.map(cat => (
                                        <div key={cat.id} className="flex justify-between items-start p-3 border rounded-lg bg-background">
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
                            <Button onClick={() => {setShowPreferences(false); setShowBanner(false);}}>{props.saveButtonText}</Button>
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

    
