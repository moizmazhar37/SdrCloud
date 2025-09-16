
'use client';

import * as React from 'react';
import { Area, Bar, CartesianGrid, XAxis, YAxis, Tooltip, Legend, BarChart, AreaChart, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { DollarSign, Users, TrendingUp, UserPlus, TrendingUpIcon } from 'lucide-react';
import { format } from 'date-fns';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';

const mrrChartConfig = { mrr: { label: "MRR", color: "hsl(var(--chart-1))" } } satisfies ChartConfig;
const netRetentionChartConfig = {
    active: { label: "Active", color: "hsl(var(--chart-1))" },
    expansion: { label: "Expansion", color: "hsl(var(--chart-2))" },
    churned: { label: "Churned", color: "hsl(var(--chart-4))" }
} satisfies ChartConfig;
const mrrBreakdownConfig = {
    value: { label: "MRR" },
    smb: { label: "SMB", color: "hsl(var(--chart-1))" },
    midMarket: { label: "Mid-Market", color: "hsl(var(--chart-2))" },
    enterprise: { label: "Enterprise", color: "hsl(var(--chart-3))" },
} satisfies ChartConfig;


const KpiCard = ({ title, value, change, changeType, icon: Icon, note }: { title: string, value: string, change?: string, changeType?: 'increase' | 'decrease' | 'neutral', icon: React.ElementType, note: string }) => {
    
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
                <p className="text-xs text-muted-foreground">
                    {change && <span className={changeType === 'increase' ? 'text-green-500' : 'text-red-500'}>{change}</span>} {note}
                </p>
            </CardContent>
        </Card>
    )
};


export function SaasMetricsDashboard({ initialMetrics }: { initialMetrics: any }) {
  const [metrics, setMetrics] = React.useState(initialMetrics);

  if (!metrics || !metrics.mrr) {
      return <div>Loading...</div> // Or a skeleton loader
  }

  // Ensure all required properties exist with defaults
  const safeMetrics = {
    mrr: metrics.mrr || 0,
    mrrGrowthRate: metrics.mrrGrowthRate || 0,
    arr: metrics.arr || 0,
    activeCustomers: metrics.activeCustomers || 0,
    netNewCustomers: metrics.netNewCustomers || 0,
    ltv: metrics.ltv || 0,
    ...metrics
  };
  
  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard title="Monthly Recurring Revenue" value={`$${safeMetrics.mrr.toLocaleString()}`} change={`${safeMetrics.mrrGrowthRate.toFixed(1)}%`} changeType="increase" icon={DollarSign} note="from last month" />
        <KpiCard title="Annual Recurring Revenue" value={`$${safeMetrics.arr.toLocaleString()}`} icon={DollarSign} note="" />
        <KpiCard title="Active Customers" value={safeMetrics.activeCustomers.toString()} change={`+${safeMetrics.netNewCustomers}`} changeType="increase" icon={Users} note="this month" />
        <KpiCard title="Customer Lifetime Value" value={`$${safeMetrics.ltv.toLocaleString('en-US', { maximumFractionDigits: 0 })}`} icon={TrendingUp} note="avg. customer lifespan" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>MRR Growth</CardTitle>
            <CardDescription>Monthly recurring revenue over the last 12 months.</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={mrrChartConfig} className="h-[200px] w-full">
              <ResponsiveContainer>
                <AreaChart data={metrics.mrrHistory}>
                  <defs>
                    <linearGradient id="fillMrr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-mrr)" stopOpacity={0.8} />
                      <stop offset="95%" stopColor="var(--color-mrr)" stopOpacity={0.1} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                  <YAxis tickFormatter={(value) => `$${Number(value) / 1000}k`} tickLine={false} axisLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Area dataKey="mrr" type="natural" fill="url(#fillMrr)" stroke="var(--color-mrr)" />
                </AreaChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
             <CardHeader>
                <CardTitle>Net Retention</CardTitle>
                <CardDescription>New, expansion & churned customers over the last 12 months.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={netRetentionChartConfig} className="h-[200px] w-full">
                    <ResponsiveContainer>
                        <BarChart data={metrics.customerChurnHistory}>
                            <CartesianGrid vertical={false} />
                            <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                            <YAxis tickLine={false} axisLine={false} />
                            <Tooltip content={<ChartTooltipContent />} />
                            <Legend verticalAlign="bottom" height={36} />
                            <Bar dataKey="active" stackId="a" fill="var(--color-active)" />
                            <Bar dataKey="expansion" stackId="a" fill="var(--color-expansion)" />
                            <Bar dataKey="churned" stackId="a" fill="var(--color-churned)" />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>
       <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
         <Card>
          <CardHeader>
            <CardTitle>MRR by Customer Size</CardTitle>
            <CardDescription>Breakdown of MRR contribution by customer segment.</CardDescription>
          </CardHeader>
          <CardContent className="flex justify-center">
            <ChartContainer config={mrrBreakdownConfig} className="h-[200px] w-full">
              <ResponsiveContainer>
                <PieChart>
                    <Tooltip content={<ChartTooltipContent hideLabel />} />
                    <Pie data={metrics.mrrBreakdown} dataKey="value" nameKey="name" innerRadius={60}>
                         {metrics.mrrBreakdown.map((entry: any) => (
                            <Cell key={entry.name} fill={entry.fill} />
                        ))}
                    </Pie>
                    <Legend/>
                </PieChart>
              </ResponsiveContainer>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
            <CardHeader>
                <CardTitle>Upcoming Renewals</CardTitle>
                <CardDescription>Customers with contracts renewing in the next 90 days.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Company</TableHead>
                            <TableHead>Renewal Date</TableHead>
                            <TableHead>Agents</TableHead>
                            <TableHead>Current ARR</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {metrics.upcomingRenewals.slice(0, 3).map((customer: any) => (
                             <TableRow key={customer.id}>
                                <TableCell className="font-medium">{customer.name}</TableCell>
                                <TableCell>{format(new Date(customer.renewalDate), 'MMM dd, yyyy')}</TableCell>
                                <TableCell>{customer.agentCount}</TableCell>
                                <TableCell>${(customer.agentCount * 795 * 12).toLocaleString()}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
            <CardTitle>Recent Account Changes</CardTitle>
            <CardDescription>New customers and account expansions in the last 30 days.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 className="font-semibold flex items-center gap-2 mb-2"><UserPlus className="h-5 w-5" /> New Client Additions</h3>
                <div className="space-y-2">
                    {metrics.newCustomers.length > 0 ? metrics.newCustomers.map((customer: any) => (
                        <div key={customer.id} className="flex items-center justify-between p-3 bg-muted rounded-md">
                            <div>
                                <p className="font-medium">{customer.name}</p>
                                <p className="text-sm text-muted-foreground">Joined on {format(new Date(customer.planSince), 'MMM dd, yyyy')}</p>
                            </div>
                            <Badge variant="secondary">{customer.plan}</Badge>
                        </div>
                    )) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No new clients in the last 30 days.</p>
                    )}
                </div>
            </div>
             <div>
                <h3 className="font-semibold flex items-center gap-2 mb-2"><TrendingUpIcon className="h-5 w-5" /> Client Expansions</h3>
                 <div className="space-y-2">
                    {metrics.expansions.length > 0 ? metrics.expansions.map((exp: any) => (
                        <div key={exp.id} className="flex items-center justify-between p-3 bg-muted rounded-md">
                            <div>
                                <p className="font-medium">{exp.name}</p>
                                <p className="text-sm text-muted-foreground">Expanded agents from {exp.previous} to {exp.current}</p>
                            </div>
                            <Badge variant="default">+{exp.current - exp.previous} Agents</Badge>
                        </div>
                    )) : (
                        <p className="text-sm text-muted-foreground text-center py-4">No expansions in the last 30 days.</p>
                    )}
                </div>
            </div>
        </CardContent>
      </Card>
    </div>
  );
}
