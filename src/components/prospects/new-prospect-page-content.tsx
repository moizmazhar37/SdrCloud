
'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import * as React from 'react';
import type { Campaign, Prospect, Agent } from '@/lib/types';
import { createProspect } from '@/lib/data';
import { useRole } from '@/hooks/use-role';

const prospectSchema = z.object({
  name: z.string().min(2, { message: 'Full name is required.' }),
  email: z.string().email({ message: 'A valid email is required.' }),
  title: z.string().min(2, { message: 'Title is required.' }),
  company: z.string().min(2, { message: 'Company name is required.' }),
  phone: z.string().optional(),
  campaignId: z.string().min(1, { message: 'Please select a campaign.' }),
});

type ProspectFormValues = z.infer<typeof prospectSchema>;

interface NewProspectPageContentProps {
    campaigns: Campaign[];
    agents: Agent[];
}

export function NewProspectPageContent({ campaigns, agents }: NewProspectPageContentProps) {
  const router = useRouter();
  const { toast } = useToast();
  const { setBreadcrumbs } = useBreadcrumbs();
  const { userProfile } = useRole();
  
  const filteredCampaigns = React.useMemo(() => {
    if (!userProfile?.companyName) return campaigns;
    return campaigns.filter(c => c.companyName === userProfile.companyName);
  }, [campaigns, userProfile]);

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Prospects', href: '/prospects' },
      { label: 'New', href: '/prospects/new' },
    ]);
  }, [setBreadcrumbs]);

  const form = useForm<ProspectFormValues>({
    resolver: zodResolver(prospectSchema),
    defaultValues: {
      name: '',
      email: '',
      title: '',
      company: '',
      phone: '',
      campaignId: '',
    },
  });

  async function onSubmit(values: ProspectFormValues) {
    const agentForCampaign = agents.find(a => a.campaignId === values.campaignId);

    const newProspect: Omit<Prospect, 'id'> = {
        ...values,
        phone: values.phone || '',
        status: 'New',
        score: 0,
        lastContacted: 'Never',
        avatarUrl: `https://placehold.co/100x100.png?text=${values.name.charAt(0)}`,
        interactionHistory: [],
        agentName: agentForCampaign ? agentForCampaign.name : 'Unassigned',
        engagementData: {
            emailOpenRate: 0,
            clickThroughRate: 0,
            smsResponseRate: 0,
            voiceCallDuration: 0,
            preferredChannel: 'email',
        }
    };

    try {
        await createProspect(newProspect);
        toast({
            title: 'Prospect Added',
            description: `${values.name} has been successfully added to the campaign.`,
        });
        router.push('/prospects');
    } catch(e) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'There was a problem adding the prospect. Please try again.',
        });
    }
  }

  return (
    <div className="flex flex-col w-full">
       <div className="mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Add New Prospect</h1>
            <p className="text-muted-foreground mt-1">
              Manually add a new prospect to an existing campaign.
            </p>
        </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Prospect Information</CardTitle>
              <CardDescription>
                Enter the details of the prospect you want to add.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Jane Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Job Title</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., VP of Sales" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="company"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Acme Corporation" {...field} />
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
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="jane.doe@acme.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number (Optional)</FormLabel>
                    <FormControl>
                      <Input placeholder="(555) 123-4567" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="campaignId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assign to Campaign</FormLabel>
                     <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a campaign" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {filteredCampaigns.map((campaign) => (
                            <SelectItem key={campaign.id} value={campaign.id}>{campaign.name}</SelectItem>
                          ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter>
              <Button type="submit">Add Prospect</Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </div>
  );
}
