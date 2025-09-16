
'use client';

import * as React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, User, Users, Building, Bot, Sparkles, CalendarCheck } from "lucide-react";
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import type { PricingPageFormValues } from '@/lib/types';

interface PricingTiersProps {
    pricingTiers: PricingPageFormValues['tiers'];
}

export function PricingTiers({ pricingTiers }: PricingTiersProps) {
  const [isAnnual, setIsAnnual] = React.useState(false);
  const [agentCount, setAgentCount] = React.useState(10);
  
  const sliderMax = pricingTiers.length > 0 ? Math.max(...pricingTiers.map(t => t.maxAgents), 100) : 100;

  const selectedTier = pricingTiers.find(t => agentCount >= t.minAgents && agentCount <= t.maxAgents) || pricingTiers[pricingTiers.length - 1];
  
  const totalCredits = agentCount * (selectedTier?.creditsPerAgent || 0);
  const meetingsBooked = Math.floor(totalCredits / 125);
  const price = selectedTier?.monthlyPrice || 0;
  const monthlyCost = agentCount * price;
  const annualCost = monthlyCost * 10; // 2 months free

  const tierIcons = [User, Users, Building];

    return (
        <>
            <Card className="mb-8 p-6 bg-background shadow-lg border-2 border-border">
                <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-center">
                    <div className="md:col-span-2">
                        <Label htmlFor="agent-slider" className="font-bold text-lg">Number of Agents</Label>
                        <p className="text-sm text-muted-foreground">Slide to see how pricing and credits adjust.</p>
                         <Slider
                            id="agent-slider"
                            min={1}
                            max={sliderMax}
                            step={1}
                            value={[agentCount]}
                            onValueChange={(value) => setAgentCount(value[0])}
                            className="mt-4"
                        />
                    </div>
                    <div className="md:col-span-3 grid grid-cols-3 gap-4 text-center">
                        <div className="p-4 rounded-lg bg-muted">
                            <Bot className="mx-auto h-6 w-6 text-primary mb-1"/>
                            <p className="text-2xl font-bold">{agentCount}</p>
                            <p className="text-sm text-muted-foreground">Agents</p>
                        </div>
                        <div className="p-4 rounded-lg bg-muted">
                           <Sparkles className="mx-auto h-6 w-6 text-primary mb-1"/>
                            <p className="text-2xl font-bold">{totalCredits.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">Credits/Month</p>
                        </div>
                        <div className="p-4 rounded-lg bg-muted">
                           <CalendarCheck className="mx-auto h-6 w-6 text-primary mb-1"/>
                            <p className="text-2xl font-bold">{meetingsBooked.toLocaleString()}</p>
                            <p className="text-sm text-muted-foreground">Goals Achieved</p>
                             <p className="text-xs text-muted-foreground">(Est.)</p>
                        </div>
                    </div>
                </div>
            </Card>

            <div className="flex justify-center items-center gap-4 mb-8">
                <Label htmlFor="billing-cycle" className={!isAnnual ? 'text-primary' : 'text-muted-foreground'}>Monthly</Label>
                <Switch
                id="billing-cycle"
                checked={isAnnual}
                onCheckedChange={setIsAnnual}
                />
                <Label htmlFor="billing-cycle" className={isAnnual ? 'text-primary' : 'text-muted-foreground'}>Annually</Label>
                <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">2 months free!</Badge>
            </div>
            <div className="grid md:grid-cols-3 gap-8 items-start">
                {pricingTiers.map((tier, index) => {
                  const TierIcon = tierIcons[index] || Building;
                  return (
                    <Card key={tier.name} className={cn(
                        'transition-all duration-300',
                        selectedTier?.name === tier.name ? 'border-primary shadow-xl ring-2 ring-primary/20' : ''
                    )}>
                        <CardHeader className="items-center pb-4 text-center">
                            <TierIcon className="h-10 w-10 mb-4 text-primary" />
                            <CardTitle className="text-2xl">{tier.name}</CardTitle>
                             <p className="text-sm font-medium text-muted-foreground">{tier.tierLabel}</p>
                            <CardDescription className="pt-2">{tier.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-6 pt-6 border-t">
                            <div className="flex items-baseline justify-center">
                                <span className="text-4xl font-bold">
                                    ${isAnnual ? Math.round((tier.monthlyPrice * 10) / 12) : tier.monthlyPrice}
                                </span>
                                <span className="text-muted-foreground ml-1">
                                    / agent / month
                                </span>
                            </div>
                            {isAnnual && (
                                <p className="text-center text-sm text-muted-foreground -mt-4">
                                Billed as ${(tier.monthlyPrice * 10).toLocaleString()} annually
                                </p>
                            )}
                            <ul className="space-y-3">
                                {tier.features.map((feature, fIndex) => (
                                    <li key={fIndex} className="flex items-center gap-3">
                                        <Check className="h-5 w-5 text-green-500" />
                                        <span className="text-muted-foreground">{feature.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                             <Button className="w-full" variant={selectedTier?.name === tier.name ? 'default' : 'secondary'}>{tier.cta}</Button>
                        </CardFooter>
                    </Card>
                )})}
            </div>
        </>
    )
}
