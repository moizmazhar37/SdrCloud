
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { CheckCircle, PlusCircle } from 'lucide-react';
import Link from 'next/link';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { UserProfile } from '@/lib/types';
import { createAgent } from '@/lib/data';
import type { Campaign, Agent } from '@/lib/types';

const newAgentSchema = z.object({
  campaignId: z.string().min(1, { message: 'Please select a campaign.' }),
  name: z.string().min(2, { message: 'AI Agent name is required.' }),
  email: z.string().email({ message: 'A valid email address is required.' }),
  assignedSellerId: z.string().min(1, { message: 'Please assign a seller.' }),
});

type NewAgentFormValues = z.infer<typeof newAgentSchema>;

interface NewAgentPageContentProps {
  campaigns: Campaign[];
  users: UserProfile[];
}

export function NewAgentPageContent({ campaigns, users }: NewAgentPageContentProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [createdAgentName, setCreatedAgentName] = React.useState('');
  const [selectedCampaign, setSelectedCampaign] = React.useState<{id: string, name: string} | null>(null);
  const { setBreadcrumbs } = useBreadcrumbs();
  const { role, userProfile } = useRole();
  const hasPermission = checkPermission('/agents/new', role);
  
  const filteredCampaigns = React.useMemo(() => {
    if (!userProfile?.companyName) {
        return campaigns;
    }
    return campaigns.filter(c => c.companyName === userProfile.companyName);
  }, [campaigns, userProfile]);

  const filteredUsers = React.useMemo(() => {
    if (!userProfile?.companyId) {
        return users;
    }
    return users.filter(u => u.companyId === userProfile.companyId);
  }, [users, userProfile]);

  React.useEffect(() => {
    if (!hasPermission) {
        router.replace('/dashboard');
    }
    setBreadcrumbs([
      { label: 'AI Agents', href: '/agents' },
      { label: 'New', href: '/agents/new' },
    ]);
  }, [setBreadcrumbs, hasPermission, router]);

  const form = useForm<NewAgentFormValues>({
    resolver: zodResolver(newAgentSchema),
    defaultValues: {
      campaignId: '',
      name: '',
      email: '',
      assignedSellerId: '',
    },
  });

  async function onSubmit(values: NewAgentFormValues) {
    const campaign = campaigns.find(c => c.id === values.campaignId);
    const seller = users.find(u => u.id === values.assignedSellerId);

    if (!campaign || !seller) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not find selected campaign or seller.' });
        return;
    }

    const newAgent: Omit<Agent, 'id'> = {
        name: values.name,
        sellerName: seller.name,
        campaignId: campaign.id,
        campaignName: campaign.name,
        companyName: campaign.companyName,
        status: 'Active',
        prospectsReached: 0,
        conversions: 0,
        performanceHistory: [],
    };
    
    try {
        await createAgent(newAgent);
        setCreatedAgentName(values.name);
        setSelectedCampaign(campaign);
        toast({
            title: 'AI Agent Created',
            description: `${values.name} has been successfully created and assigned.`,
        });
        setIsSuccess(true);
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'There was a problem creating the agent. Please try again.',
        });
    }
  }

  function handleCreateAnother() {
    form.reset({
      campaignId: selectedCampaign?.id || '',
      name: '',
      email: '',
      assignedSellerId: '',
    });
    setIsSuccess(false);
    setCreatedAgentName('');
  }
  
  if (!hasPermission) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>You do not have permission to view this page. Redirecting...</CardDescription>
            </CardHeader>
        </Card>
    );
  }

  if (isSuccess) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center">
             <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
                className="p-8"
            >
                <Card className="w-full max-w-lg">
                    <CardHeader>
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 mb-4">
                            <CheckCircle className="h-8 w-8 text-green-600" />
                        </div>
                        <CardTitle className="text-2xl">AI Agent "{createdAgentName}" Created!</CardTitle>
                        <CardDescription>
                            The AI agent has been assigned to the "{selectedCampaign?.name}" campaign.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter className="flex-col gap-4">
                        <Button onClick={handleCreateAnother} className="w-full">
                            <PlusCircle className="mr-2 h-4 w-4" />
                            Create Another AI Agent for "{selectedCampaign?.name}"
                        </Button>
                        <Button variant="outline" className="w-full" asChild>
                            <Link href="/agents">View All AI Agents</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        </div>
    )
  }

  return (
    <div className="flex flex-col w-full">
       <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Create New AI Agent</h1>
            <p className="text-muted-foreground mt-1">
              Configure a new AI agent and assign it to an existing campaign.
            </p>
        </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>AI Agent Configuration</CardTitle>
              <CardDescription>
                Fill in the details for the new AI agent below.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="campaignId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Choose a Campaign</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a trained campaign" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {filteredCampaigns.map(campaign => (
                            <SelectItem key={campaign.id} value={campaign.id}>
                                {campaign.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What will be your AI agent's name?</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Artemis" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>What is your AI agent's email address?</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="e.g., artemis@yourcompany.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="assignedSellerId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Who will your AI agent be assigned to?</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a seller" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                           {filteredUsers
                            .filter(member => member.role === 'Customer User' || member.role === 'Customer Admin')
                            .map(member => (
                                <SelectItem key={member.id} value={member.id}>
                                    {member.name}
                                </SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                     <FormDescription>
                        This is the human team member responsible for this AI agent.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit">Create Agent</Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </div>
  );
}
