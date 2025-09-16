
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

  const colors = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading || adminLoading) {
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

  if (adminError) {
    return (
      <div className="flex flex-col flex-1 space-y-6 h-full">
        <Card>
          <CardHeader>
            <CardTitle>Error Loading Dashboard</CardTitle>
            <CardDescription>Failed to load dashboard data. Please try again later.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!adminDashboardData) {
    return (
      <div className="flex flex-col flex-1 space-y-6 h-full">
        <div className="text-center py-8">
          <p>No dashboard data available</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive overview of platform metrics and user activity.
          </p>
        </div>
        <Button variant="outline">
          <Calendar className="mr-2 h-4 w-4" />
          Last 30 days
        </Button>
      </div>

      {/* Support Info */}
      {adminDashboardData.supportInfo && (
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Support Information</CardTitle>
            <CardDescription>Contact details for platform support</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-muted-foreground" />
                <div>
                  <p className="text-sm text-muted-foreground">Manager</p>
                  <p className="font-medium">{adminDashboardData.supportInfo.manager}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="h-5 w-5 text-muted-foreground">📞</div>
                <div>
                  <p className="text-sm text-muted-foreground">Phone</p>
                  <p className="font-medium">{adminDashboardData.supportInfo.phone?.trim()}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <div className="h-5 w-5 text-muted-foreground">📧</div>
                <div>
                  <p className="text-sm text-muted-foreground">Email</p>
                  <p className="font-medium">{adminDashboardData.supportInfo.email}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Metrics Cards */}
      {adminDashboardData.metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Object.entries(adminDashboardData.metrics).filter(([key]) => key !== 'growth_rates').map(([key, value], index) => {
            const growthRate = adminDashboardData.metrics.growth_rates?.[key];
            const isPositive = growthRate > 0;
            const isNegative = growthRate < 0;

            return (
              <Card key={key} className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium capitalize">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </CardTitle>
                  <div className="h-4 w-4 text-muted-foreground">
                    {key.includes('users') || key.includes('Users') ? <Users className="h-4 w-4" /> :
                     key.includes('credits') || key.includes('Credits') ? <DollarSign className="h-4 w-4" /> :
                     key.includes('sheets') || key.includes('Sheets') ? <Activity className="h-4 w-4" /> :
                     <TrendingUp className="h-4 w-4" />}
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{typeof value === 'number' ? value.toLocaleString() : value}</div>
                  {growthRate !== undefined && (
                    <p className="text-xs text-muted-foreground flex items-center mt-1">
                      {isPositive ? (
                        <ArrowUpIcon className="h-3 w-3 text-green-500 mr-1" />
                      ) : isNegative ? (
                        <ArrowDownIcon className="h-3 w-3 text-red-500 mr-1" />
                      ) : (
                        <div className="h-3 w-3 mr-1" />
                      )}
                      <span className={isPositive ? 'text-green-500' : isNegative ? 'text-red-500' : 'text-gray-500'}>
                        {growthRate > 0 ? '+' : ''}{growthRate}%
                      </span>
                      <span className="ml-1">from last month</span>
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Summary Stats Cards */}
      {adminDashboardData.summaryStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {Object.entries(adminDashboardData.summaryStats).filter(([key]) => key !== 'growth_rates').map(([key, value], index) => {
            const growthRate = adminDashboardData.summaryStats.growth_rates?.[key];
            const isPositive = growthRate > 0;
            const isNegative = growthRate < 0;

            return (
              <Card key={key} className="hover:shadow-md transition-shadow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium capitalize">
                    {key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{typeof value === 'number' ? value.toLocaleString() : value}</div>
                  {growthRate !== undefined && (
                    <p className="text-xs text-muted-foreground flex items-center mt-1">
                      {isPositive ? (
                        <ArrowUpIcon className="h-3 w-3 text-green-500 mr-1" />
                      ) : isNegative ? (
                        <ArrowDownIcon className="h-3 w-3 text-red-500 mr-1" />
                      ) : (
                        <div className="h-3 w-3 mr-1" />
                      )}
                      <span className={isPositive ? 'text-green-500' : isNegative ? 'text-red-500' : 'text-gray-500'}>
                        {growthRate > 0 ? '+' : ''}{growthRate}%
                      </span>
                      <span className="ml-1">from last month</span>
                    </p>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prospects Lifecycle Chart */}
        {adminDashboardData.prospectsLifecycleData && (
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Prospects Lifecycle</CardTitle>
              <CardDescription>Campaign and meeting activity over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={adminDashboardData.prospectsLifecycleData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="campaigns" stroke="#8884d8" strokeWidth={2} />
                    <Line type="monotone" dataKey="meetings_booked" stroke="#82ca9d" strokeWidth={2} />
                    <Line type="monotone" dataKey="meetings_attended" stroke="#ffc658" strokeWidth={2} />
                    <Line type="monotone" dataKey="unattended_meetings" stroke="#ff7c7c" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Templates Created Chart */}
        {adminDashboardData.templates_created_data && (
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Templates Created</CardTitle>
              <CardDescription>HVO and Video templates creation over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={adminDashboardData.templates_created_data}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="hvo" fill="#8884d8" />
                    <Bar dataKey="videos" fill="#82ca9d" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* More Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Templates Sent Chart */}
        {adminDashboardData.templatesSentData && (
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Templates Sent</CardTitle>
              <CardDescription>HVO and Video templates sent over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={adminDashboardData.templatesSentData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis />
                    <Tooltip />
                    <Area type="monotone" dataKey="hvo" stackId="1" stroke="#8884d8" fill="#8884d8" />
                    <Area type="monotone" dataKey="videos" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}

        {/* User Credits Chart */}
        {adminDashboardData.userCreditsData && (
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>User Credits Usage</CardTitle>
              <CardDescription>Monthly credit consumption trends</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={adminDashboardData.userCreditsData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="month"
                      tick={{ fontSize: 12 }}
                      angle={-45}
                      textAnchor="end"
                      height={60}
                    />
                    <YAxis />
                    <Tooltip formatter={(value) => [value.toFixed(4), 'Credits Used']} />
                    <Line type="monotone" dataKey="usage" stroke="#ff7300" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Visitors Graph */}
      {adminDashboardData.visitorsGraphData && (
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader>
            <CardTitle>Website Visitors</CardTitle>
            <CardDescription>Visitor analytics across different websites</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={adminDashboardData.visitorsGraphData.map(monthData => ({
                    month: monthData.name,
                    totalVisitors: monthData.values.reduce((sum, website) => sum + website.visitors, 0),
                    topWebsite: monthData.values.reduce((prev, current) =>
                      (prev.visitors > current.visitors) ? prev : current
                    ).website.split('/')[2] || 'Unknown'
                  }))}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 12 }}
                    angle={-45}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis />
                  <Tooltip
                    formatter={(value, name) => [value, 'Total Visitors']}
                    labelFormatter={(label) => `Month: ${label}`}
                  />
                  <Bar dataKey="totalVisitors" fill="#8884d8" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Mini Cards Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Prospect List Cards */}
        {adminDashboardData.prospect_list_data && (
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Recent Prospects</CardTitle>
              <CardDescription>Latest prospect additions to campaigns</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                {adminDashboardData.prospect_list_data.slice(0, 8).map((prospect) => (
                  <Card key={prospect.id || prospect.email} className="p-3 hover:shadow-sm transition-shadow">
                    <div className="font-medium">{prospect.name || 'Unknown'}</div>
                    <div className="text-sm text-muted-foreground">{prospect.email}</div>
                    {prospect.company && <div className="text-xs text-muted-foreground">{prospect.company}</div>}
                    <Badge variant="outline" className="mt-1 text-xs">
                      {prospect.campaign}
                    </Badge>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Top Users Cards */}
        {adminDashboardData.topUsersData && (
          <Card className="hover:shadow-md transition-shadow">
            <CardHeader>
              <CardTitle>Top Users</CardTitle>
              <CardDescription>Most active platform users</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                {adminDashboardData.topUsersData.slice(0, 8).map((user) => (
                  <Card key={user.id} className="p-3 hover:shadow-sm transition-shadow">
                    <div className="font-medium">{user.name}</div>
                    <div className="text-sm text-muted-foreground">{user.email}</div>
                    <div className="text-xs text-muted-foreground">{user.phone !== 'Not Available' ? user.phone : 'No phone'}</div>
                    <Badge variant="outline" className="mt-1 text-xs">
                      {user.role.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, l => l.toUpperCase())}
                    </Badge>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
