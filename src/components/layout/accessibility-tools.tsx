
'use client';

import * as React from 'react';
import { Accessibility, Contrast, Settings, Text, X, Minus, Plus, Pause, Play, Pilcrow } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { AnimatePresence, motion } from 'framer-motion';
import { Separator } from '../ui/separator';

const ACCESSIBILITY_PREFERENCES_KEY = 'accessibility_preferences';

export const AccessibilityTools = () => {
  const [isOpen, setIsOpen] = React.useState(false);

  const [highContrast, setHighContrast] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const [fontSize, setFontSize] = React.useState(100);
  const [dyslexiaFriendly, setDyslexiaFriendly] = React.useState(false);

  React.useEffect(() => {
    try {
      const savedPrefs = localStorage.getItem(ACCESSIBILITY_PREFERENCES_KEY);
      if (savedPrefs) {
        const { highContrast, reducedMotion, fontSize, dyslexiaFriendly } = JSON.parse(savedPrefs);
        setHighContrast(highContrast || false);
        setReducedMotion(reducedMotion || false);
        setFontSize(fontSize || 100);
        setDyslexiaFriendly(dyslexiaFriendly || false);
      }
    } catch (e) {
      console.error('Could not load accessibility preferences', e);
    }
  }, []);

  React.useEffect(() => {
    const body = document.body;
    if (highContrast) body.classList.add('high-contrast');
    else body.classList.remove('high-contrast');
    
    if (reducedMotion) body.classList.add('reduced-motion');
    else body.classList.remove('reduced-motion');
    
    if (dyslexiaFriendly) body.classList.add('dyslexia-friendly');
    else body.classList.remove('dyslexia-friendly');

    document.documentElement.style.fontSize = `${fontSize}%`;
    
    try {
        localStorage.setItem(ACCESSIBILITY_PREFERENCES_KEY, JSON.stringify({ highContrast, reducedMotion, fontSize, dyslexiaFriendly }));
    } catch (e) {
        console.error('Could not save accessibility preferences', e);
    }
  }, [highContrast, reducedMotion, fontSize, dyslexiaFriendly]);

  const changeFontSize = (amount: number) => {
    setFontSize(prev => Math.max(80, Math.min(200, prev + amount)));
  }
  
  const resetAll = () => {
    setHighContrast(false);
    setReducedMotion(false);
    setFontSize(100);
    setDyslexiaFriendly(false);
  }

  return (
    <>
      <div className="fixed bottom-4 left-4 z-50 print:hidden">
        <Button size="icon" className="rounded-full h-14 w-14 shadow-lg" onClick={() => setIsOpen(true)} aria-label="Open Accessibility Menu">
          <Accessibility className="h-6 w-6" />
        </Button>
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-background/80 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
            aria-modal="true"
            role="dialog"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="w-full max-w-sm"
              onClick={e => e.stopPropagation()}
            >
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Accessibility className="h-5 w-5" /> Accessibility
                  </CardTitle>
                  <Button variant="ghost" size="icon" onClick={() => setIsOpen(false)} aria-label="Close Accessibility Menu">
                    <X className="h-4 w-4" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Display Settings</h4>
                        <div className="space-y-4 rounded-md border p-4">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="high-contrast" className="flex items-center gap-2"><Contrast /> High Contrast</Label>
                                <Switch id="high-contrast" checked={highContrast} onCheckedChange={setHighContrast} />
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="reduced-motion" className="flex items-center gap-2"><Play /> Reduced Motion</Label>
                                <Switch id="reduced-motion" checked={reducedMotion} onCheckedChange={setReducedMotion} />
                            </div>
                        </div>
                    </div>
                     <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Reading Mode</h4>
                         <div className="space-y-4 rounded-md border p-4">
                            <div className="space-y-2">
                                <Label className="flex items-center gap-2"><Text /> Text Size</Label>
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="icon" onClick={() => changeFontSize(-10)} aria-label="Decrease text size"><Minus /></Button>
                                    <div className="flex-1 text-center font-semibold tabular-nums">{fontSize}%</div>
                                    <Button variant="outline" size="icon" onClick={() => changeFontSize(10)} aria-label="Increase text size"><Plus /></Button>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <Label htmlFor="dyslexia-friendly" className="flex items-center gap-2"><Pilcrow /> Dyslexia Friendly</Label>
                                <Switch id="dyslexia-friendly" checked={dyslexiaFriendly} onCheckedChange={setDyslexiaFriendly} />
                            </div>
                         </div>
                    </div>
                </CardContent>
                <CardFooter>
                     <Button variant="outline" className="w-full" onClick={resetAll}>Reset to Defaults</Button>
                </CardFooter>
              </Card>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
