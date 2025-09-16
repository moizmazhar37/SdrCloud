
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Bot, Plus } from 'lucide-react';

export default function AgentsPage() {
  const dummyAgents = [
    { id: 1, name: "Sales Bot Pro", status: "Active", conversations: 145, conversionRate: "12.3%" },
    { id: 2, name: "Support Helper", status: "Active", conversations: 89, conversionRate: "8.7%" },
    { id: 3, name: "Lead Qualifier", status: "Paused", conversations: 234, conversionRate: "15.2%" },
  ];

  return (
    <div className="flex flex-col flex-1 space-y-6 h-full">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Agents</h1>
          <p className="text-muted-foreground mt-1">
            Manage your AI agents and their performance.
          </p>
        </div>
        <Button>
          <Plus className="mr-2 h-4 w-4" />
          Create Agent
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {dummyAgents.map((agent) => (
          <Card key={agent.id}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {agent.name}
              </CardTitle>
              <Bot className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-xs text-muted-foreground mb-2">
                Status: <span className={`font-medium ${agent.status === 'Active' ? 'text-green-600' : 'text-yellow-600'}`}>
                  {agent.status}
                </span>
              </div>
              <div className="text-sm space-y-1">
                <div>Conversations: {agent.conversations}</div>
                <div>Conversion Rate: {agent.conversionRate}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agent Performance</CardTitle>
          <CardDescription>Overview of all agent activities</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            Agent analytics and performance charts would be displayed here.
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
