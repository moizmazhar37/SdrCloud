
'use client';

import * as React from 'react';
import { Line, CartesianGrid, XAxis, Tooltip, Legend, LineChart as RechartsLineChart, ResponsiveContainer, YAxis } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Target, BarChart } from 'lucide-react';
import type { Agent } from '@/lib/types';

const KpiCard = ({ title, value, icon: Icon }: { title: string, value: string | number, icon: React.ElementType }) => (
    <Card className="flex-1 min-w-[200px]">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
);

const chartConfig = {
  creditsUsed: { label: 'Credits Used', color: 'hsl(var(--chart-1))' },
  prospectsEngaged: { label: 'Prospects Engaged', color: 'hsl(var(--chart-2))' },
  conversions: { label: 'Conversions', color: 'hsl(var(--chart-3))' },
} satisfies ChartConfig;


export function AgentAnalytics({ agent }: { agent: Agent }) {
  
  const kpiCards = [
    { title: 'Prospects Reached', value: agent.prospectsReached.toLocaleString(), icon: Users },
    { title: 'Conversions', value: agent.conversions.toLocaleString(), icon: Target },
    { title: 'Conversion Rate', value: `${((agent.conversions / (agent.prospectsReached || 1)) * 100).toFixed(1)}%`, icon: BarChart },
  ];

  return (
    <div className="flex flex-col flex-1 space-y-6">
        <div className="flex flex-wrap gap-4">
            {kpiCards.map(card => <KpiCard key={card.title} {...card} />)}
        </div>
        <Card>
            <CardHeader>
                <CardTitle>Agent Performance Over Time</CardTitle>
                <CardDescription>Performance metrics for this agent over the last 6 months.</CardDescription>
            </CardHeader>
            <CardContent>
                 <ChartContainer config={chartConfig} className="h-[350px] w-full">
                    <ResponsiveContainer>
                    <RechartsLineChart data={agent.performanceHistory} accessibilityLayer>
                        <CartesianGrid vertical={false} />
                        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                        <ChartTooltip content={<ChartTooltipContent />} />
                        <Legend />
                        {Object.entries(chartConfig).map(([key, config]) => (
                            <Line key={key} dataKey={key} type="monotone" stroke={config.color} strokeWidth={2} dot={false} name={config.label} />
                        ))}
                    </RechartsLineChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
    </div>
  );
}
