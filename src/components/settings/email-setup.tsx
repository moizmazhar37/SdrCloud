
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Mail, Send, Copy, AlertTriangle, CheckCircle, Loader2, PlusCircle } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const emailSetupSchema = z.object({
  provider: z.enum(['default', 'sendgrid']).default('default'),
  sendingDomain: z.string().optional(),
  sendgrid: z.object({
    apiKey: z.string().optional(),
    defaultFromName: z.string().optional(),
    defaultFromEmail: z.string().optional(),
    defaultReplyToEmail: z.string().optional(),
    agentEmailFormat: z.string().optional(),
  }).optional(),
});

type EmailSetupFormValues = z.infer<typeof emailSetupSchema>;

const mockDomains = [
    { id: 1, domain: 'mail.yourcompany.com', status: 'Verified' as const, records: [ { type: 'DKIM', host: 'scph0421._domainkey', value: 'scph0421._domainkey.sdrcloud.ai' }, { type: 'SPF', host: '@', value: 'v=spf1 include:sdrcloud.ai ~all' } ] },
    { id: 2, domain: 'notifications.yourcompany.com', status: 'Pending' as const, records: [ { type: 'DKIM', host: 'scph0521._domainkey', value: 'scph0521._domainkey.sdrcloud.ai' }, { type: 'SPF', host: '@', value: 'v=spf1 include:sdrcloud.ai ~all' } ] },
];

const defaultSendingDomains = [
    'bookingagent.com',
    'trustedrep.com',
    'outboundcrew.com',
    'replydesk.com',
    'agentemail.com',
    'repmessage.com',
    'followupnow.com',
    'sdrsignal.com',
    'connectwithus.com',
    'sdrmailbox.com',
];

export function EmailSetup() {
  const { toast } = useToast();
  const [isTesting, setIsTesting] = React.useState(false);
  const [isVerifying, setIsVerifying] = React.useState<number | null>(null);

  const form = useForm<EmailSetupFormValues>({
    resolver: zodResolver(emailSetupSchema),
    defaultValues: {
      provider: 'default',
      sendingDomain: defaultSendingDomains[0],
      sendgrid: {
          apiKey: '',
          defaultFromName: '',
          defaultFromEmail: '',
          defaultReplyToEmail: '',
          agentEmailFormat: '{{agent.name}}@yourcompany.com'
      }
    },
  });
  
  const provider = form.watch('provider');

  function onSubmit(values: EmailSetupFormValues) {
    console.log(values);
    toast({
      title: 'Settings Saved',
      description: 'Your email provider settings have been updated.',
    });
  }
  
  function handleTestConnection() {
    setIsTesting(true);
    toast({ title: "Testing connection..."});
    setTimeout(() => {
        setIsTesting(false);
        toast({ title: "Connection Successful!", description: "A test email has been sent to your account."});
    }, 2000);
  }
  
  function handleVerifyDomain(domainId: number) {
      setIsVerifying(domainId);
      setTimeout(() => {
          setIsVerifying(null);
          toast({ title: "Verification complete", description: "DNS records have been checked."});
      }, 2500);
  }

  function handleCopy(value: string) {
    navigator.clipboard.writeText(value);
    toast({ title: 'Copied to clipboard' });
  }

  return (
    <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="flex items-center justify-between">
            <div>
            <h1 className="text-3xl font-bold tracking-tight">Email Setup</h1>
            <p className="text-muted-foreground mt-1">Configure your sending provider and verify your domains.</p>
            </div>
            <Button type="submit">Save Configuration</Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                        <CardTitle>Email Provider</CardTitle>
                        <CardDescription>Select how you want to send emails from the platform.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <FormField
                            control={form.control}
                            name="provider"
                            render={({ field }) => (
                                <FormItem>
                                <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <FormItem>
                                        <RadioGroupItem value="default" id="default" className="peer sr-only" />
                                        <label htmlFor="default" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                            <Mail className="mb-3 h-6 w-6" />
                                            Default Mailer
                                        </label>
                                    </FormItem>
                                    <FormItem>
                                        <RadioGroupItem value="sendgrid" id="sendgrid" className="peer sr-only" />
                                        <label htmlFor="sendgrid" className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary">
                                            <span className="font-bold mb-3">SG</span>
                                            SendGrid
                                        </label>
                                    </FormItem>
                                </RadioGroup>
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>
                
                <AnimatePresence>
                    {provider === 'sendgrid' && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            className="space-y-6"
                        >
                            <Card>
                                <CardHeader>
                                    <CardTitle>SendGrid Configuration</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <FormField control={form.control} name="sendgrid.apiKey" render={({ field }) => ( <FormItem><FormLabel>SendGrid API Key</FormLabel><FormControl><Input type="password" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                    <FormField control={form.control} name="sendgrid.defaultFromName" render={({ field }) => ( <FormItem><FormLabel>Default Sender Name</FormLabel><FormControl><Input {...field} placeholder="e.g., SDRCloud.AI Team" /></FormControl><FormMessage /></FormItem> )} />
                                    <FormField control={form.control} name="sendgrid.defaultFromEmail" render={({ field }) => ( <FormItem><FormLabel>Default Sender Email</FormLabel><FormControl><Input type="email" {...field} placeholder="notifications@yourdomain.com" /></FormControl><FormMessage /></FormItem> )} />
                                    <FormField control={form.control} name="sendgrid.defaultReplyToEmail" render={({ field }) => ( <FormItem><FormLabel>Default Reply-To Email</FormLabel><FormControl><Input type="email" {...field} placeholder="support@yourdomain.com" /></FormControl><FormMessage /></FormItem> )} />
                                </CardContent>
                                <CardFooter>
                                    <Button type="button" onClick={handleTestConnection} disabled={isTesting}>
                                        {isTesting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Send className="mr-2 h-4 w-4"/>}
                                        {isTesting ? 'Sending Test...' : 'Send Test Email'}
                                    </Button>
                                </CardFooter>
                            </Card>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Agent Email Identity</CardTitle>
                                    <CardDescription>Define the format for agent email addresses to ensure high deliverability.</CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <FormField control={form.control} name="sendgrid.agentEmailFormat" render={({ field }) => ( 
                                        <FormItem>
                                            <FormLabel>Agent "From" Address Format</FormLabel>
                                            <FormControl><Input {...field} placeholder="{{agent.name}}@yourcompany.com" /></FormControl>
                                            <FormDescription>
                                                Use variables like <code className="bg-muted px-1 py-0.5 rounded-sm">{'{{agent.name}}'}</code> or <code className="bg-muted px-1 py-0.5 rounded-sm">{'{{seller.name}}'}</code>.
                                            </FormDescription>
                                            <FormMessage />
                                        </FormItem> 
                                    )} />
                                </CardContent>
                            </Card>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="lg:col-span-1">
                <Card>
                    <CardHeader>
                        <CardTitle>Sending Domains</CardTitle>
                        <CardDescription>
                            {provider === 'default'
                                ? 'Select a pre-verified domain for sending emails.'
                                : 'Verify your domains to improve deliverability.'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {provider === 'default' ? (
                            <FormField
                                control={form.control}
                                name="sendingDomain"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Select Sending Domain</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                            <FormControl>
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select a domain..." />
                                                </SelectTrigger>
                                            </FormControl>
                                            <SelectContent>
                                                {defaultSendingDomains.map(domain => (
                                                    <SelectItem key={domain} value={domain}>{domain}</SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        <FormDescription>
                                            These domains are owned and managed by SDRCloud.AI for your convenience.
                                        </FormDescription>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        ) : (
                            <>
                                {mockDomains.map(d => (
                                <div key={d.id} className="p-3 border rounded-lg">
                                    <div className="flex justify-between items-center gap-4">
                                        <span className="font-semibold text-sm truncate">{d.domain}</span>
                                        <Badge variant={d.status === 'Verified' ? 'default' : 'destructive'} className="flex-shrink-0">
                                            {d.status === 'Verified' ? <CheckCircle className="mr-1 h-3 w-3" /> : <AlertTriangle className="mr-1 h-3 w-3" />}
                                            {d.status}
                                        </Badge>
                                    </div>
                                    <Separator className="my-2" />
                                    <div className="space-y-3">
                                        <p className="text-xs font-medium text-muted-foreground">Required DNS Records:</p>
                                        {d.records.map(r => (
                                            <div key={r.host} className="text-xs">
                                                <p className="font-semibold">{r.type} Record</p>
                                                <div className="p-2 mt-1 space-y-1 rounded-md bg-muted border font-mono">
                                                    <div className="grid grid-cols-[50px_1fr] items-center">
                                                        <span className="text-muted-foreground">Host:</span>
                                                        <span className="truncate">{r.host}</span>
                                                    </div>
                                                    <div className="grid grid-cols-[50px_1fr] items-center">
                                                        <span className="text-muted-foreground">Value:</span>
                                                        <div className="flex items-center justify-between overflow-hidden">
                                                            <span className="truncate">{r.value}</span>
                                                            <Button variant="ghost" size="icon" className="h-6 w-6 flex-shrink-0" onClick={() => handleCopy(r.value)}>
                                                                <Copy className="h-3 w-3" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="flex justify-end mt-3">
                                        <Button size="sm" variant="outline" onClick={() => handleVerifyDomain(d.id)} disabled={isVerifying === d.id}>
                                            {isVerifying === d.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                                            Verify
                                        </Button>
                                    </div>
                                </div>
                                ))}
                                <Button variant="outline" className="w-full">
                                    <PlusCircle className="mr-2 h-4 w-4" /> Add Domain
                                </Button>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
        </form>
    </Form>
  );
}

    