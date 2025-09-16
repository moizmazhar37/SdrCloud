
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { CheckCircle, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { AIAssistantSuggestion } from '@/components/support/ai-assistant-suggestion';

const ticketSchema = z.object({
  subject: z.string().min(5, 'Subject must be at least 5 characters.'),
  priority: z.string().min(1, 'Please select a priority.'),
  productArea: z.string().min(1, 'Please select a product area.'),
  description: z.string().min(20, 'Description must be at least 20 characters.'),
});

type TicketFormValues = z.infer<typeof ticketSchema>;

export default function NewTicketPage() {
  const [isSubmitted, setIsSubmitted] = React.useState(false);
  const [ticketId, setTicketId] = React.useState('');
  const { toast } = useToast();
  const { setBreadcrumbs } = useBreadcrumbs();
  const [showSuggestion, setShowSuggestion] = React.useState(false);

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Support', href: '/support' },
      { label: 'New Ticket', href: '/support/new' },
    ]);
    const timer = setTimeout(() => setShowSuggestion(true), 500);
    return () => clearTimeout(timer);
  }, [setBreadcrumbs]);

  const form = useForm<TicketFormValues>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      subject: '',
      priority: 'medium',
      productArea: 'general',
      description: '',
    },
  });

  function onSubmit(values: TicketFormValues) {
    const newTicketId = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;
    setTicketId(newTicketId);
    toast({
      title: 'Ticket Submitted!',
      description: `Your ticket (${newTicketId}) has been received. Our team will get back to you shortly.`,
    });
    setIsSubmitted(true);
  }

  if (isSubmitted) {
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
                        <CardTitle className="text-2xl">Thank You!</CardTitle>
                        <CardDescription>
                            Your support ticket <span className="font-semibold">{ticketId}</span> has been submitted. We'll be in touch soon.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter>
                        <Button asChild className="w-full">
                            <Link href="/support">
                                <ArrowLeft className="mr-2 h-4 w-4" />
                                Return to Support Center
                            </Link>
                        </Button>
                    </CardFooter>
                </Card>
            </motion.div>
        </motion.div>
    )
  }

  return (
    <>
      <AIAssistantSuggestion isOpen={showSuggestion} onOpenChange={setShowSuggestion} />
      <motion.div 
        className="flex flex-col w-full"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Submit a Support Ticket</h1>
          <p className="text-muted-foreground mt-1">
            Describe the issue you're facing, and our team will get back to you.
          </p>
        </div>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle>Ticket Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="subject"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Subject</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., AI Agent not responding" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select priority" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="urgent">Urgent</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="productArea"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Product Area</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select area" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="campaigns">Campaigns</SelectItem>
                            <SelectItem value="agents">AI Agents</SelectItem>
                            <SelectItem value="prospects">Prospects</SelectItem>
                            <SelectItem value="billing">Billing</SelectItem>
                            <SelectItem value="general">General</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={8}
                          placeholder="Please provide as much detail as possible, including steps to reproduce the issue."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
              <CardFooter>
                <Button type="submit">Submit Ticket</Button>
              </CardFooter>
            </Card>
          </form>
        </Form>
      </motion.div>
    </>
  );
}
