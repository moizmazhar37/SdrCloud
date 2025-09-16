

'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useToast } from '@/hooks/use-toast';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { CheckCircle } from 'lucide-react';
import Link from 'next/link';
import { createReusableFlow } from '@/lib/data';
import { useRole } from '@/hooks/use-role';

const newFlowSchema = z.object({
  name: z.string().min(3, { message: 'Flow name must be at least 3 characters.' }),
  templateId: z.string(),
  templateName: z.string(),
});

type NewFlowFormValues = z.infer<typeof newFlowSchema>;

export default function NewReusableFlowPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const [isSuccess, setIsSuccess] = React.useState(false);
  const [createdFlow, setCreatedFlow] = React.useState<NewFlowFormValues | null>(null);
  const { userProfile } = useRole();

  const templateId = searchParams.get('template');
  const templateName = templateId?.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase());

  const { setBreadcrumbs } = useBreadcrumbs();
  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Automation Flows', href: '/reusable-flows' },
      { label: 'New', href: '/reusable-flows/new' },
    ]);
  }, [setBreadcrumbs]);

  const form = useForm<NewFlowFormValues>({
    resolver: zodResolver(newFlowSchema),
    defaultValues: {
      name: '',
      templateId: templateId || '',
      templateName: templateName || '',
    },
  });

  React.useEffect(() => {
    if (!templateId || !templateName) {
      toast({
        variant: 'destructive',
        title: 'Error: Missing Template',
        description: 'Please select a template from the Flow Templates page.',
      });
      router.push('/automation-flows');
    }
  }, [templateId, templateName, router, toast]);

  async function onSubmit(values: NewFlowFormValues) {
    if (!userProfile?.companyId) {
        toast({ variant: 'destructive', title: 'Error', description: 'Could not identify your company.' });
        return;
    }

    try {
        await createReusableFlow({
            ...values,
            companyId: userProfile.companyId,
            createdBy: userProfile.id,
            createdAt: new Date().toISOString(),
            agentCount: 0,
        });
        setCreatedFlow(values);
        toast({
            title: 'Reusable Flow Created!',
            description: `The flow "${values.name}" has been created.`,
        });
        setIsSuccess(true);
    } catch(e) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Error', description: 'Failed to create flow.' });
    }
  }
  
  if (isSuccess && createdFlow) {
    return (
        <motion.div 
            className="flex flex-col items-center justify-center h-full text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
        >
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
                        <CardTitle className="text-2xl">Flow "{createdFlow.name}" Created!</CardTitle>
                        <CardDescription>
                            This flow is now available to be used by your AI Agents.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter className="flex-col gap-4">
                        <Button className="w-full" asChild>
                            <Link href="/reusable-flows">View All Automation Flows</Link>
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        </motion.div>
    )
  }

  return (
    <motion.div 
        className="flex flex-col w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
    >
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Create Reusable Flow</h1>
        <p className="text-muted-foreground mt-1">
          Create a new reusable flow from the "{templateName}" template.
        </p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
              <CardDescription>
                Give your new flow a unique name to identify it in your campaigns.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Flow Name</FormLabel>
                    <FormControl>
                      <Input placeholder="e.g., Aggressive Q4 Follow-up" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormItem>
                <FormLabel>Base Template</FormLabel>
                <Input value={templateName || 'N/A'} disabled />
              </FormItem>
            </CardContent>
            <CardFooter>
              <Button type="submit">Create Flow</Button>
            </CardFooter>
          </Card>
        </form>
      </Form>
    </motion.div>
  );
}
