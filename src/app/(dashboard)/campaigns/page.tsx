
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Target, Plus, Play, Pause, BarChart3 } from 'lucide-react';

export default function CampaignsPage() {
  const dummyCampaigns = [
    {
      id: 1,
      name: "Summer Sale 2024",
      status: "Active",
      leads: 1240,
      conversions: 87,
      budget: "$5,000",
      conversionRate: "7.0%"
    },
    {
      id: 2,
      name: "Product Launch",
      status: "Paused",
      leads: 856,
      conversions: 124,
      budget: "$8,500",
      conversionRate: "14.5%"
    },
    {
      id: 3,
      name: "Black Friday",
      status: "Draft",
      leads: 0,
      conversions: 0,
      budget: "$12,000",
      conversionRate: "0%"
    },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Active': return 'bg-green-100 text-green-800';
      case 'Paused': return 'bg-yellow-100 text-yellow-800';
      case 'Draft': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Campaigns</h1>
          <p className="text-muted-foreground mt-1">
            Manage your marketing campaigns and track their performance.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Campaign
        </Button>
      </div>

      <div className="grid gap-4">
        {dummyCampaigns.map((campaign) => (
          <Card key={campaign.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <Target className="h-8 w-8 text-muted-foreground" />
                  <div>
                    <CardTitle className="text-lg">{campaign.name}</CardTitle>
                    <CardDescription>Budget: {campaign.budget}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge className={getStatusColor(campaign.status)}>
                    {campaign.status}
                  </Badge>
                  <Button variant="outline" size="sm">
                    {campaign.status === 'Active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  </Button>
                  <Button variant="outline" size="sm">
                    <BarChart3 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{campaign.leads.toLocaleString()}</div>
                  <div className="text-xs text-muted-foreground">Leads Generated</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{campaign.conversions}</div>
                  <div className="text-xs text-muted-foreground">Conversions</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{campaign.conversionRate}</div>
                  <div className="text-xs text-muted-foreground">Conversion Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Campaign Analytics</CardTitle>
          <CardDescription>Performance overview across all campaigns</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Campaign performance charts and analytics would be displayed here.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
