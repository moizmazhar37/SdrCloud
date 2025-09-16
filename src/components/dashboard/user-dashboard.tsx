
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ArrowRight, Bot, CheckSquare, Flame, MessageSquare, Sparkles, Target, Users, AlertTriangle } from 'lucide-react';
import { useRole } from '@/hooks/use-role';
import { getAgents, getProspects } from '@/lib/data';
import type { Agent, Prospect, Interaction } from '@/lib/types';
import { timeAgo } from '@/lib/saas-metrics';
import { UserDashboardSkeleton } from './user-dashboard-skeleton';
import { UserOnboarding } from '../layout/user-onboarding';
import { ScrollArea } from '../ui/scroll-area';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const KpiCard = ({ title, value, icon: Icon }: { title: string, value: string | number, icon: React.ElementType }) => (
    <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
        </CardContent>
    </Card>
);

const getBadgeVariant = (status: string) => {
  switch (status) {
    case 'Engaged': return 'default';
    case 'Converted': return 'secondary';
    case 'New': return 'outline';
    default: return 'destructive';
  }
};

export function UserDashboard() {
  const { userProfile, isLoading: isRoleLoading, role } = useRole();
  const [agents, setAgents] = React.useState<Agent[]>([]);
  const [prospects, setProspects] = React.useState<Prospect[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [showOnboarding, setShowOnboarding] = React.useState(false);

  React.useEffect(() => {
    if (isRoleLoading || !userProfile) return;

    async function fetchData() {
        setIsLoading(true);
        const [allAgents, allProspects] = await Promise.all([getAgents(), getProspects()]);
        
        let userAgents: Agent[] = [];
        let userProspects: Prospect[] = [];

        if (role === 'Customer Admin') {
            userAgents = allAgents.filter(agent => agent.companyName === userProfile.companyName);
            const agentCampaignIds = userAgents.map(a => a.campaignId);
            userProspects = allProspects.filter(p => agentCampaignIds.includes(p.campaignId));
        } else if (role === 'Customer User') {
            userAgentNames = allAgents
                .filter(agent => agent.sellerName === userProfile.name)
                .map(agent => agent.name);
            userProspects = allProspects.filter(prospect => userAgentNames.includes(prospect.agentName));
            userAgents = allAgents.filter(agent => agent.sellerName === userProfile.name);
        }
        
        setAgents(userAgents);
        setProspects(userProspects);
        
        // Show onboarding if the user has no campaigns or prospects
        if (role === 'Customer Admin' && allAgents.filter(a => a.companyName === userProfile.companyName).length === 0) {
            setShowOnboarding(true);
        }
        
        setIsLoading(false);
    }

    fetchData();

  }, [userProfile, isRoleLoading, role]);

  if (isLoading || isRoleLoading || !userProfile) {
    return <UserDashboardSkeleton />;
  }

  const activeProspects = prospects.filter(p => ['New', 'Engaged', 'Contacted'].includes(p.status));
  const convertedProspects = prospects.filter(p => p.status === 'Converted');
  const activeAgents = agents.filter(a => a.status === 'Active');
  let userAgentNames: string[] = [];

  const priorityProspects = [...prospects]
    .filter(p => p.status !== 'Converted' && p.status !== 'Not Interested')
    .sort((a,b) => b.score - a.score)
    .slice(0, 5);
  
  const recentActivity: Interaction[] = prospects
    .flatMap(p => p.interactionHistory.map(i => ({...i, prospectName: p.name, prospectAvatar: p.avatarUrl})))
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 5);


  return (
    <>
    <UserOnboarding isOpen={showOnboarding} onComplete={() => setShowOnboarding(false)} />
    <div className="space-y-6">
        {/* This is a mock alert. In a real app, you'd fetch campaign statuses and display this conditionally. */}
        <Alert variant="destructive">
            <AlertTriangle className="h-4 w-4" />
            <AlertTitle>Campaign Auto-Paused</AlertTitle>
            <AlertDescription>
                The campaign "Q4 Enterprise Push" was automatically paused due to a high email bounce rate. 
                <Link href="/campaigns" className="font-bold underline ml-2">Review Campaign</Link>
            </AlertDescription>
        </Alert>

        <div>
            <h1 className="text-3xl font-bold tracking-tight">Welcome back, {userProfile.name.split(' ')[0]}!</h1>
            <p className="text-muted-foreground mt-1">Here's a snapshot of your current sales activity.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <KpiCard title="My Active Prospects" value={activeProspects.length} icon={Users} />
            <KpiCard title="My Conversions" value={convertedProspects.length} icon={Target} />
            <KpiCard title="My Active Agents" value={activeAgents.length} icon={Bot} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Flame className="text-orange-500"/> Priority Prospects</CardTitle>
                    <CardDescription>Your most engaged prospects based on their score.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                   <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Prospect</TableHead>
                                <TableHead>Status</TableHead>
                                <TableHead>Score</TableHead>
                                <TableHead><span className="sr-only">Action</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {priorityProspects.map(prospect => (
                                <TableRow key={prospect.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-8 w-8">
                                                <AvatarImage src={prospect.avatarUrl} alt={prospect.name} data-ai-hint="person" />
                                                <AvatarFallback>{prospect.name.charAt(0)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{prospect.name}</span>
                                        </div>
                                    </TableCell>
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

             <Card className="flex flex-col">
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Sparkles className="text-primary"/> Recent Activity</CardTitle>
                    <CardDescription>The latest interactions across all your prospects.</CardDescription>
                </CardHeader>
                <CardContent className="flex-1">
                    <ScrollArea className="h-full">
                        <div className="space-y-4">
                        {recentActivity.map((item, i) => (
                            <div key={i} className="flex items-start gap-3">
                                <Avatar className="h-8 w-8">
                                    <AvatarImage src={(item as any).prospectAvatar} alt={(item as any).prospectName} data-ai-hint="person" />
                                    <AvatarFallback>{(item as any).prospectName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <p className="text-sm">
                                        <span className="font-semibold">{(item as any).prospectName}</span>: {item.description}
                                    </p>
                                    <p className="text-xs text-muted-foreground">{timeAgo(item.timestamp)}</p>
                                </div>
                            </div>
                        ))}
                        </div>
                    </ScrollArea>
                </CardContent>
            </Card>
        </div>
    </div>
    </>
  )
}
