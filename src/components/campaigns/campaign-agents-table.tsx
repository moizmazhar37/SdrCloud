
'use client';

import * as React from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Agent } from '@/lib/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ArrowRight, Triangle } from 'lucide-react';
import { Checkbox } from '@/components/ui/checkbox';

type SortKey = keyof Agent | '';

interface CampaignAgentsTableProps {
  agents: Agent[];
  selectedAgentIds: string[];
  onSelectionChange: (ids: string[]) => void;
}

export function CampaignAgentsTable({ agents, selectedAgentIds, onSelectionChange }: CampaignAgentsTableProps) {
  const [sortKey, setSortKey] = React.useState<SortKey>('name');
  const [sortDirection, setSortDirection] = React.useState<'asc' | 'desc'>('asc');

  const handleSelectAgent = (agentId: string) => {
    onSelectionChange(
      selectedAgentIds.includes(agentId)
        ? selectedAgentIds.filter(id => id !== agentId)
        : [...selectedAgentIds, agentId]
    );
  };
  
  const handleSelectAll = () => {
    if (selectedAgentIds.length === agents.length) {
      onSelectionChange([]);
    } else {
      onSelectionChange(agents.map(a => a.id));
    }
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
        setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
        setSortKey(key);
        setSortDirection('asc');
    }
  }
  
  const sortedAgents = React.useMemo(() => {
    let sorted = [...agents];
    if (sortKey) {
        sorted.sort((a, b) => {
            const aVal = (a as any)[sortKey] as any;
            const bVal = (b as any)[sortKey] as any;
            if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
            if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }
    return sorted;
  }, [agents, sortKey, sortDirection]);

  const SortableHeader = ({ label, sortKey: key }: { label: string, sortKey: SortKey }) => (
    <TableHead onClick={() => handleSort(key)} className="cursor-pointer hover:bg-muted">
        <div className="flex items-center gap-2">
            {label}
            {sortKey === key && <Triangle className={`h-3 w-3 transition-transform ${sortDirection === 'desc' ? 'rotate-180' : ''}`} />}
        </div>
    </TableHead>
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle>Campaign Agents</CardTitle>
        <CardDescription>
          AI agents assigned to this campaign. Select agents to filter the analytics view.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[50px]">
                <Checkbox
                  checked={selectedAgentIds.length === agents.length && agents.length > 0}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all"
                />
              </TableHead>
              <SortableHeader label="Agent Name" sortKey="name" />
              <SortableHeader label="Seller" sortKey="sellerName" />
              <TableHead>Status</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedAgents.map((agent) => (
              <TableRow key={agent.id} data-state={selectedAgentIds.includes(agent.id) && "selected"}>
                <TableCell>
                  <Checkbox
                    checked={selectedAgentIds.includes(agent.id)}
                    onCheckedChange={() => handleSelectAgent(agent.id)}
                    aria-label={`Select agent ${agent.name}`}
                  />
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={`https://placehold.co/40x40.png?text=AI`} alt={agent.name} data-ai-hint="logo" />
                      <AvatarFallback>AI</AvatarFallback>
                    </Avatar>
                    <span className="font-medium">{agent.name}</span>
                  </div>
                </TableCell>
                <TableCell>{agent.sellerName}</TableCell>
                <TableCell>
                  <Badge variant={agent.status === 'Active' ? 'default' : 'outline'}>{agent.status}</Badge>
                </TableCell>
                <TableCell>
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/agents/${agent.id}`}>View <ArrowRight className="ml-2 h-4 w-4"/></Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
