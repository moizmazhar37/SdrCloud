
'use client';

import * as React from 'react';
import { Line, CartesianGrid, XAxis, Tooltip, Legend, LineChart as RechartsLineChart, ResponsiveContainer, YAxis } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Download, ChevronDown } from 'lucide-react';
import { Button } from '../ui/button';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '../ui/dropdown-menu';
import type { Agent } from '@/lib/types';

type TimeRange = '24 hours' | '7 days' | '28 days' | '3 months' | '6 months' | '12 months';

const chartConfig = {
  creditsUsed: { label: 'Credits Used', color: 'hsl(var(--chart-1))' },
  goalsAchieved: { label: 'Goals Achieved', color: 'hsl(var(--chart-2))' },
  prospectsEngaged: { label: 'Prospects Engaged', color: 'hsl(var(--chart-3))' },
} satisfies ChartConfig;

export default function CampaignAnalytics({ agentPerformance }: { agentPerformance?: Agent[] }) {
  const [activeTimeRange, setActiveTimeRange] = React.useState<TimeRange>('3 months');

  const chartData = React.useMemo(() => {
    if (!agentPerformance || agentPerformance.length === 0) {
      // Provide some default mock data if no agents are selected
      return [];
    }

    const combinedHistory: { [month: string]: { creditsUsed: number, prospectsEngaged: number, goalsAchieved: number } } = {};

    agentPerformance.forEach(agent => {
      agent.performanceHistory.forEach(history => {
        if (!combinedHistory[history.month]) {
          combinedHistory[history.month] = { creditsUsed: 0, prospectsEngaged: 0, goalsAchieved: 0 };
        }
        combinedHistory[history.month].creditsUsed += history.creditsUsed;
        combinedHistory[history.month].prospectsEngaged += history.prospectsEngaged;
        combinedHistory[history.month].goalsAchieved += history.conversions;
      });
    });

    const newChartData = Object.entries(combinedHistory).map(([month, data]) => ({
      month,
      ...data
    })).slice(-8);

    return newChartData;
  }, [agentPerformance]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
            <div>
                <CardTitle>Performance Over Time</CardTitle>
                <CardDescription>Metrics for the selected agents and time range.</CardDescription>
            </div>
            <div className="flex items-center gap-2">
                 <div className="flex items-center border rounded-md p-1 bg-muted">
                    <Button variant={activeTimeRange === '24 hours' ? 'secondary' : 'ghost'} size="sm" onClick={() => setActiveTimeRange('24 hours')} className="h-7">24h</Button>
                    <Button variant={activeTimeRange === '7 days' ? 'secondary' : 'ghost'} size="sm" onClick={() => setActiveTimeRange('7 days')} className="h-7">7d</Button>
                    <Button variant={activeTimeRange === '28 days' ? 'secondary' : 'ghost'} size="sm" onClick={() => setActiveTimeRange('28 days')} className="h-7">28d</Button>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7">
                                <ChevronDown className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent>
                            <DropdownMenuItem onSelect={() => setActiveTimeRange('3 months')}>3 months</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setActiveTimeRange('6 months')}>6 months</DropdownMenuItem>
                            <DropdownMenuItem onSelect={() => setActiveTimeRange('12 months')}>12 months</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
                <Button variant="outline" size="icon"><Download className="h-4 w-4" /><span className="sr-only">Export</span></Button>
            </div>
        </div>
      </CardHeader>
      <CardContent>
        {chartData.length > 0 ? (
          <ChartContainer config={chartConfig} className="h-[300px] w-full">
            <ResponsiveContainer>
              <RechartsLineChart data={chartData} accessibilityLayer>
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
        ) : (
          <div className="flex h-[300px] w-full items-center justify-center text-muted-foreground">
            No data to display. Select an agent to see their performance.
          </div>
        )}
      </CardContent>
    </Card>
  );
}
