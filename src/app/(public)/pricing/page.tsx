
'use client';
import * as React from 'react';
import { getPricingPageContent } from '@/lib/data/client-data';
import { PricingTiers } from '@/components/website/pricing-tiers';
import { Skeleton } from '@/components/ui/skeleton';
import type { PricingPageFormValues } from '@/lib/types';

function PricingPageSkeleton() {
    return (
        <div className="container mx-auto animate-pulse">
            <section className="py-20 md:py-24 bg-gray-100">
                <div className="mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-4">
                    <Skeleton className="h-12 w-3/4 mx-auto" />
                    <Skeleton className="h-6 w-1/2 mx-auto" />
                </div>
            </section>
            <section className="py-16 md:py-20 -mt-16">
                <div className="mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid md:grid-cols-3 gap-8">
                        <Skeleton className="h-[400px] w-full rounded-lg" />
                        <Skeleton className="h-[400px] w-full rounded-lg" />
                        <Skeleton className="h-[400px] w-full rounded-lg" />
                    </div>
                </div>
            </section>
        </div>
    );
}

export default function PricingPage() {
  const [content, setContent] = React.useState<PricingPageFormValues | null>(null);

  React.useEffect(() => {
    async function loadContent() {
      const data = await getPricingPageContent();
      setContent(data);
    }
    loadContent();
  }, []);

  if (!content) {
    return <PricingPageSkeleton />;
  }
  
  const { hero, tiers: pricingTiers } = content;

  return (
    <div className="container mx-auto">
       {/* Hero Section */}
      <section className="py-20 md:py-24 bg-secondary">
        <div className="mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-2xl mx-auto text-lg md:text-xl text-muted-foreground">
            {hero.subtitle}
          </p>
        </div>
      </section>

      {/* Pricing Tiers Section */}
      <section className="py-16 md:py-20 -mt-16">
         <div className="mx-auto px-4 sm:px-6 lg:px-8">
            <PricingTiers pricingTiers={pricingTiers} />
         </div>
      </section>
    </div>
  );
}
