
'use client';

import * as React from 'react';
import type { PricingPageFormValues } from '@/lib/types';
import { ScrollArea } from '@/components/ui/scroll-area';
import { PricingTiers } from './pricing-tiers';

export const PricingPreview = (props: PricingPageFormValues) => {
    const { hero, tiers } = props;

    return (
        <ScrollArea className="h-full">
            <div className="bg-white text-black">
                {/* Hero Section */}
                <section className="py-12 bg-gray-50">
                    <div className="container mx-auto px-4 text-center">
                    <h1 className="text-4xl font-extrabold tracking-tight">{hero.title}</h1>
                    <p className="mt-4 max-w-2xl mx-auto text-lg text-gray-600">{hero.subtitle}</p>
                    </div>
                </section>

                {/* Pricing Tiers Section */}
                <section className="py-12">
                    <div className="container mx-auto px-4">
                        <PricingTiers pricingTiers={tiers} />
                    </div>
                </section>
            </div>
        </ScrollArea>
    )
}

    