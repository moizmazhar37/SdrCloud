'use client';

import * as React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckSquare, Goal, Sparkles } from 'lucide-react';
import { Separator } from '@/components/ui/separator';

const KpiCard = ({ title, value, icon: Icon, change }: { title: string, value: string | number, icon: React.ElementType, change?: string }) => (
    <div className="flex-1">
        <div className="flex items-center justify-center sm:justify-start gap-2 text-sm text-muted-foreground">
            <Icon className="h-4 w-4" />
            {title}
        </div>
        <p className="text-2xl font-bold mt-1">{value}</p>
        {change && <p className="text-xs text-muted-foreground">{change}</p>}
    </div>
);

export function CampaignPerformanceSummary() {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Overall Performance</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col sm:flex-row items-stretch gap-4 text-center sm:text-left">
                    <KpiCard title="Credits Used" value="9.3K" icon={Sparkles} change="+12% from last month" />
                    <Separator orientation="vertical" className="h-auto hidden sm:block" />
                    <Separator orientation="horizontal" className="sm:hidden" />
                    <KpiCard title="Goals Achieved" value="43" icon={Goal} change="+5 from last month" />
                    <Separator orientation="vertical" className="h-auto hidden sm:block" />
                     <Separator orientation="horizontal" className="sm:hidden" />
                    <KpiCard title="Prospects Engaged" value="630" icon={CheckSquare} change="+50 from last month" />
                </div>
            </CardContent>
        </Card>
    );
}
