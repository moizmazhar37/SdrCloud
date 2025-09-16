
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DollarSign, Users, TrendingUp, Activity, ArrowUpIcon, ArrowDownIcon, MoreHorizontal, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import useGetAdminDashboard from '@/hooks/useGetAdminDashboard';

export default function DashboardPage() {
  const [loading, setLoading] = React.useState(true);

  const { data: adminDashboardData, loading: adminLoading, error: adminError } = useGetAdminDashboard();

  console.log('Admin Dashboard Data:', adminDashboardData);
  console.log('Admin Dashboard Loading:', adminLoading);
  console.log('Admin Dashboard Error:', adminError);

  React.useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  // Simple dummy data
  const kpiData = [
    { title: "Monthly Recurring Revenue", value: "$156,750", change: "+12.3%", changeType: "increase", icon: DollarSign },
    { title: "Active Customers", value: "342", change: "+28", changeType: "increase", icon: Users },
    { title: "Customer Lifetime Value", value: "$4,850", change: "+8.4%", changeType: "increase", icon: TrendingUp },
    { title: "Churn Rate", value: "2.1%", change: "-0.3%", changeType: "decrease", icon: Activity }
  ];

  const revenueData = [
    { month: 'Jan', revenue: 142000, customers: 314 },
    { month: 'Feb', revenue: 145000, customers: 318 },
    { month: 'Mar', revenue: 148500, customers: 325 },
    { month: 'Apr', revenue: 151200, customers: 332 },
    { month: 'May', revenue: 153800, customers: 339 },
    { month: 'Jun', revenue: 156750, customers: 342 }
  ];

  const planData = [
    { name: 'Basic', value: 45, customers: 156 },
    { name: 'Pro', value: 39, customers: 134 },
    { name: 'Enterprise', value: 16, customers: 52 }
  ];

  const colors = ['#0088FE', '#00C49F', '#FFBB28'];

  const recentCustomers = [
    { name: 'Acme Corp', plan: 'Enterprise', mrr: '$2,500', status: 'Active', joinDate: '2023-05-15' },
    { name: 'Tech Startup', plan: 'Pro', mrr: '$450', status: 'Active', joinDate: '2024-03-22' },
    { name: 'Design Agency', plan: 'Basic', mrr: '$120', status: 'Churned', joinDate: '2024-01-10' },
    { name: 'Innovation Labs', plan: 'Pro', mrr: '$650', status: 'Active', joinDate: '2024-09-15' }
  ];

  if (loading) {
    return (
      <div className="flex flex-col flex-1 space-y-6 h-full">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => (
              <div key={i} className="h-24 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Overview of your business metrics and performance.
          </p>
        </div>
        <Button variant="outline">
          <Calendar className="mr-2 h-4 w-4" />
          Last 30 days
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiData.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{kpi.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{kpi.value}</div>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  {kpi.changeType === 'increase' ? (
                    <ArrowUpIcon className="h-3 w-3 text-green-500 mr-1" />
                  ) : (
                    <ArrowDownIcon className="h-3 w-3 text-red-500 mr-1" />
                  )}
                  <span className={kpi.changeType === 'increase' ? 'text-green-500' : 'text-red-500'}>
                    {kpi.change}
                  </span>
                  <span className="ml-1">from last month</span>
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Growth</CardTitle>
            <CardDescription>Monthly recurring revenue over time</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis tickFormatter={(value) => `$${value/1000}k`} />
                  <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#8884d8" fill="#8884d8" fillOpacity={0.3} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Plan Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Customer Distribution</CardTitle>
            <CardDescription>Breakdown by subscription plan</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={planData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name} (${value}%)`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {planData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={colors[index % colors.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Customer Table */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Customers</CardTitle>
          <CardDescription>Latest customer activity and subscriptions</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Customer</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>MRR</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentCustomers.map((customer, index) => (
                <TableRow key={index}>
                  <TableCell className="font-medium">{customer.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{customer.plan}</Badge>
                  </TableCell>
                  <TableCell>{customer.mrr}</TableCell>
                  <TableCell>
                    <Badge
                      variant={customer.status === 'Active' ? 'default' : 'destructive'}
                    >
                      {customer.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(customer.joinDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <Button variant="ghost" size="sm">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
