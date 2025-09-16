
'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { ExternalLink, Check, ChevronsUpDown, CheckCircle, Loader2 } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import { createProspect, getAgents, updateVisitorStatus } from '@/lib/data';
import type { IdentifiedVisitor, Campaign, Prospect } from '@/lib/types';
import { useRouter } from 'next/navigation';

interface AddToCampaignDialogProps {
  visitor: IdentifiedVisitor;
  campaigns: Campaign[];
}

export function AddToCampaignDialog({ visitor, campaigns }: AddToCampaignDialogProps) {
  const [open, setOpen] = React.useState(false);
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [value, setValue] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const handleAddToCampaign = async () => {
    if (!value) {
      toast({ variant: 'destructive', title: 'No Campaign Selected', description: 'Please select a campaign to add the prospect to.' });
      return;
    }
    
    setIsLoading(true);

    try {
        const selectedCampaign = campaigns.find(c => c.id === value);
        if (!selectedCampaign) throw new Error("Selected campaign not found.");

        const allAgents = await getAgents();
        const agentForCampaign = allAgents.find(a => a.campaignId === selectedCampaign.id);

        if (!agentForCampaign) {
             toast({
                variant: 'destructive',
                title: 'No Agent Found',
                description: `No AI agent is assigned to the "${selectedCampaign.name}" campaign. Please assign an agent first.`,
            });
            setIsLoading(false);
            return;
        }

        const newProspect: Omit<Prospect, 'id'> = {
            name: `${visitor.firstName} ${visitor.lastName}`,
            email: visitor.workEmail || visitor.email || '',
            company: visitor.companyName,
            title: visitor.title || 'N/A',
            phone: visitor.mobilePhone || visitor.phone || '',
            campaignId: selectedCampaign.id,
            status: 'New',
            score: 5, // Start with a base score for being an identified visitor
            lastContacted: 'Never',
            avatarUrl: `https://placehold.co/100x100.png?text=${visitor.firstName?.[0] || 'A'}${visitor.lastName?.[0] || 'V'}`,
            interactionHistory: [{
                id: `int-${Date.now()}`,
                type: 'webpage',
                timestamp: new Date().toISOString(),
                description: `Identified as a website visitor from ${visitor.companyName}.`,
                icon: 'Binoculars'
            }],
            agentName: agentForCampaign.name,
            engagementData: {
                emailOpenRate: 0,
                clickThroughRate: 0,
                smsResponseRate: 0,
                voiceCallDuration: 0,
                preferredChannel: 'email',
            }
        };

        if (!newProspect.email) {
            toast({
                variant: 'destructive',
                title: 'Missing Email',
                description: 'This visitor does not have an email address and cannot be added as a prospect.',
            });
            setIsLoading(false);
            return;
        }

        await createProspect(newProspect);
        await updateVisitorStatus(visitor.id, 'Contacted');

        toast({
            title: 'Prospect Added!',
            description: `${newProspect.name} has been added to the "${selectedCampaign.name}" campaign.`,
        });
        
        setDialogOpen(false);
        setValue('');
        // Refresh the underlying page data
        router.refresh();
        
    } catch(e: any) {
        console.error(e);
        toast({
            variant: 'destructive',
            title: 'Error',
            description: e.message || 'There was an issue adding the prospect. Please try again.',
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <DialogTrigger asChild>
        <Button>
            <ExternalLink className="mr-2 h-4 w-4" />
            Add to Campaign
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add "{visitor.firstName} {visitor.lastName}" to a Campaign</DialogTitle>
          <DialogDescription>
            Select an active campaign below. This will create a new prospect record and assign it to an available AI agent in that campaign.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                variant="outline"
                role="combobox"
                aria-expanded={open}
                className="w-full justify-between"
                >
                {value
                    ? campaigns.find((campaign) => campaign.id === value)?.name
                    : "Select campaign..."}
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-full p-0">
                <Command>
                <CommandInput placeholder="Search campaigns..." />
                <CommandList>
                    <CommandEmpty>No campaigns found.</CommandEmpty>
                    <CommandGroup>
                    {campaigns.filter(c => c.status === 'Active').map((campaign) => (
                        <CommandItem
                        key={campaign.id}
                        value={campaign.name}
                        onSelect={() => {
                            setValue(campaign.id === value ? "" : campaign.id)
                            setOpen(false)
                        }}
                        >
                        <Check
                            className={`mr-2 h-4 w-4 ${
                            value === campaign.id ? "opacity-100" : "opacity-0"
                            }`}
                        />
                        {campaign.name}
                        </CommandItem>
                    ))}
                    </CommandGroup>
                </CommandList>
                </Command>
            </PopoverContent>
            </Popover>
        </div>
        <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddToCampaign} disabled={!value || isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                Confirm and Add Prospect
            </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
