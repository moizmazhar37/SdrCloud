
'use client';

import * as React from 'react';
import { notFound } from 'next/navigation';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { AgentAnalytics } from '@/components/agents/agent-analytics';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import type { Agent, Prospect } from '@/lib/types';
import { AgentDetailsSkeleton } from './agent-details-skeleton';

const getBadgeVariant = (status: string) => {
  switch (status) {
    case 'Engaged':
      return 'default';
    case 'Converted':
      return 'secondary';
    case 'New':
    case 'Awaiting Re-engagement':
        return 'outline';
    default:
      return 'destructive';
  }
};

export function AgentDetails({ initialAgent, initialProspects }: { initialAgent: Agent, initialProspects: Prospect[] }) {
    const [agent, setAgent] = React.useState<Agent | null>(initialAgent);
    const [prospects, setProspects] = React.useState<Prospect[]>(initialProspects);
    const [isLoading, setIsLoading] = React.useState(false); // No longer fetching, but keep for future use if needed

    React.useEffect(() => {
        setAgent(initialAgent);
        setProspects(initialProspects);
    }, [initialAgent, initialProspects]);


    if (!agent) {
        return <AgentDetailsSkeleton />;
    }

    return (
        <div className="flex flex-col h-full space-y-6">
        <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border">
            <AvatarImage src={`https://placehold.co/64x64.png?text=AI`} alt={agent.name} data-ai-hint="logo" />
            <AvatarFallback>AI</AvatarFallback>
            </Avatar>
            <div>
            <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold tracking-tight">{agent.name}</h1>
                <Badge variant={agent.status === 'Active' ? 'default' : 'outline'}>{agent.status}</Badge>
            </div>
            <p className="text-muted-foreground mt-1">
                Assigned to Campaign: <Link href={`/campaigns/${agent.campaignId}`} className="font-semibold hover:underline">{agent.campaignName}</Link>
            </p>
            </div>
        </div>
        
        <div className="space-y-6">
            <AgentAnalytics agent={agent} />

            <Card>
                <CardHeader>
                    <CardTitle>Assigned Prospects</CardTitle>
                    <CardDescription>Prospects currently being managed by this AI agent.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Name</TableHead>
                                <TableHead>Company</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {prospects.map(prospect => (
                                <TableRow key={prospect.id}>
                                    <TableCell className="font-medium">{prospect.name}</TableCell>
                                    <TableCell>{prospect.company}</TableCell>
                                    <TableCell>
                                        <Badge variant={getBadgeVariant(prospect.status)}>{prospect.status}</Badge>
                                    </TableCell>
                                    <TableCell>{prospect.score}</TableCell>
                                    <TableCell>
                                        <Button variant="outline" size="sm" asChild>
                                            <Link href={`/prospects/${prospect.id}`}>View <ArrowRight className="ml-2 h-4 w-4"/></Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>

        </div>
    );
}
