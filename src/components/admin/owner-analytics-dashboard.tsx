

'use client';

import * as React from 'react';
import { Bar, Pie, Cell, CartesianGrid, XAxis, YAxis, Tooltip, Legend, BarChart, PieChart as RechartsPieChart, ResponsiveContainer, Sector } from 'recharts';
import { ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '@/components/ui/chart';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Bot, Users, Activity } from 'lucide-react';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { format } from 'date-fns';
import { timeAgo } from '@/lib/saas-metrics';
import { Badge } from '../ui/badge';
import { getCustomers } from '@/lib/data';
import { getAgents } from '@/lib/data';
import type { Customer, CustomerStatus, Agent } from '@/lib/types';

const barChartConfig = {
  count: { label: 'Customers' },
} satisfies ChartConfig;

const pieChartConfig = {
    customers: { label: 'Customers' },
} satisfies ChartConfig;

const ActiveShape = (props: any) => {
    const RADIAN = Math.PI / 180;
    const { cx, cy, midAngle, innerRadius, outerRadius, startAngle, endAngle, fill, payload } = props;
    const sin = Math.sin(-RADIAN * midAngle);
    const cos = Math.cos(-RADIAN * midAngle);
    const sx = cx + (outerRadius + 10) * cos;
    const sy = cy + (outerRadius + 10) * sin;
    const mx = cx + (outerRadius + 20) * cos;
    const my = cy + (outerRadius + 20) * sin;
    const ex = mx + (cos >= 0 ? 1 : -1) * 12;
    const ey = my;
    const textAnchor = cos >= 0 ? 'start' : 'end';

    return (
      <g>
        <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill} className="text-lg font-bold">
          {payload.shortName}
        </text>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius}
          outerRadius={outerRadius}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
        <Sector
          cx={cx}
          cy={cy}
          startAngle={startAngle}
          endAngle={endAngle}
          innerRadius={outerRadius + 6}
          outerRadius={outerRadius + 10}
          fill={fill}
        />
        <path d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`} stroke={fill} fill="none" />
        <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      </g>
    );
};

const getStatusBadgeVariant = (status: CustomerStatus) => {
    switch(status) {
        case 'Active': return 'default';
        case 'Trial': return 'secondary';
        case 'Suspended': return 'destructive';
        case 'Inactive': return 'outline';
        default: return 'outline';
    }
}


export function OwnerAnalyticsDashboard({ onStatusSelect }: { onStatusSelect: (status: CustomerStatus | 'all') => void }) {
    const [activeIndex, setActiveIndex] = React.useState(0);
    const [customers, setCustomers] = React.useState<Customer[]>([]);
    const [agents, setAgents] = React.useState<Agent[]>([]);
    const [loading, setLoading] = React.useState(true);

    React.useEffect(() => {
        async function fetchData() {
            setLoading(true);
            const [customerData, agentData] = await Promise.all([
                getCustomers(),
                getAgents(),
            ]);
            setCustomers(customerData);
            setAgents(agentData);
            setLoading(false);
        }
        fetchData();
    }, []);

    const onPieEnter = React.useCallback(
        (_: any, index: number) => {
        setActiveIndex(index);
        },
        [setActiveIndex]
    );

    if (loading) {
        return <div>Loading...</div>; // Replace with a proper skeleton loader
    }
    
    const totalUsers = 235; // This would need to come from a user query
    const totalAgents = agents.length;

    const kpiData = {
      activeCustomers: { value: customers.filter(c => c.status === 'Active' || c.status === 'Trial').length, change: '+18.1%' },
      totalUsers: { value: totalUsers, change: '+25 this month' },
      totalAgents: { value: totalAgents, change: '+50 this month' },
      creditsUsed: { value: customers.reduce((acc, c) => acc + c.creditsUsed, 0), change: '+19%' },
    };

    const customerByPlanData = [
        { plan: 'Enterprise (40+ Agents)', shortName: 'Enterprise', customers: customers.filter(c => c.agentCount >= 40).length, fill: 'hsl(var(--chart-1))' },
        { plan: 'Mid-Market (10-39 Agents)', shortName: 'Mid-Market', customers: customers.filter(c => c.agentCount >= 10 && c.agentCount < 40).length, fill: 'hsl(var(--chart-2))' },
        { plan: 'SMB (1-9 Agents)', shortName: 'SMB', customers: customers.filter(c => c.agentCount < 10).length, fill: 'hsl(var(--chart-3))' },
    ];

    const customerByStatusData = [
        { status: 'Active', count: customers.filter(c => c.status === 'Active').length, fill: 'hsl(var(--chart-1))' },
        { status: 'Trial', count: customers.filter(c => c.status === 'Trial').length, fill: 'hsl(var(--chart-2))' },
        { status: 'Suspended', count: customers.filter(c => c.status === 'Suspended').length, fill: 'hsl(var(--chart-4))' },
        { status: 'Inactive', count: customers.filter(c => c.status === 'Inactive').length, fill: 'hsl(var(--chart-5))' },
    ];

    const recentCustomers = [...customers]
    .sort((a, b) => new Date(b.planSince).getTime() - new Date(a.planSince).getTime())
    .slice(0, 5);
    
  return (
    <div className="flex flex-col flex-1 space-y-6">
      <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Active Customers</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.activeCustomers.value}</div>
            <p className="text-xs text-muted-foreground">{kpiData.activeCustomers.change} from last month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.totalUsers.value}</div>
            <p className="text-xs text-muted-foreground">{kpiData.totalUsers.change}</p>
          </CardContent>
        </Card>
         <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
            <Bot className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.totalAgents.value}</div>
            <p className="text-xs text-muted-foreground">{kpiData.totalAgents.change}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Platform Credits Used (Month)</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{kpiData.creditsUsed.value.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{kpiData.creditsUsed.change} from last month</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Card>
            <CardHeader>
                <CardTitle>Customers by Agent Count</CardTitle>
                <CardDescription>Customer segmentation based on number of active agents.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={pieChartConfig} className="h-[220px] w-full">
                    <ResponsiveContainer>
                        <RechartsPieChart>
                            <Pie
                                activeIndex={activeIndex}
                                activeShape={ActiveShape}
                                data={customerByPlanData}
                                dataKey="customers"
                                nameKey="plan"
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                onMouseEnter={onPieEnter}
                            >
                                {customerByPlanData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.fill} />
                                ))}
                            </Pie>
                        </RechartsPieChart>
                    </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
         <Card>
            <CardHeader>
                <CardTitle>Customer Status</CardTitle>
                <CardDescription>A breakdown of all customer accounts by their current status.</CardDescription>
            </CardHeader>
            <CardContent>
                <ChartContainer config={barChartConfig} className="h-[220px] w-full">
                <ResponsiveContainer>
                    <BarChart data={customerByStatusData} layout="vertical" margin={{ left: 20 }}>
                        <CartesianGrid horizontal={false} />
                        <YAxis
                            dataKey="status"
                            type="category"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            width={80}
                            className="text-sm"
                        />
                        <XAxis type="number" hide />
                        <Tooltip cursor={{ fill: 'hsl(var(--muted))' }} content={<ChartTooltipContent />} />
                        <Bar 
                            dataKey="count" 
                            radius={4}
                        >
                             {customerByStatusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.fill} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
                </ChartContainer>
            </CardContent>
        </Card>
      </div>
        <Card>
            <CardHeader>
                <CardTitle>Recent Customer Accounts</CardTitle>
                <CardDescription>The latest companies to join the platform.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Company</TableHead>
                            <TableHead>Status</TableHead>
                            <TableHead>Plan</TableHead>
                            <TableHead>Joined</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {recentCustomers.map(customer => (
                            <TableRow key={customer.id}>
                                <TableCell className="font-medium">{customer.name}</TableCell>
                                <TableCell><Badge variant={getStatusBadgeVariant(customer.status)}>{customer.status}</Badge></TableCell>
                                <TableCell>{customer.plan}</TableCell>
                                <TableCell>{format(new Date(customer.planSince), 'MMM dd, yyyy')}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}
