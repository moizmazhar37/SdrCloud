
'use client';

import * as React from 'react';
import type { Customer, ContractFormValues } from '@/lib/types';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Accordion, AccordionTrigger, AccordionContent, AccordionItem } from '@/components/ui/accordion';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Download, Send, Eye, CalendarIcon } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { format } from 'date-fns';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useRole } from '@/hooks/use-role';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { saveContract } from '@/lib/data';
import { ContractAnalytics } from '@/components/admin/contract-analytics';
import { ContractPreview } from '@/components/admin/contract-preview';
import { useRouter } from 'next/navigation';
import { Label } from '@/components/ui/label';

const agentTierSchema = z.object({
  tier: z.string(),
  price: z.number(),
  credits: z.number(),
});

const creditTierSchema = z.object({
  tier: z.string(),
  price: z.number(),
});

const contractSchema = z.object({
  effectiveDate: z.date(),
  arbitrationCity: z.string().min(1, 'City is required.'),
  arbitrationState: z.string().min(1, 'State is required.'),
  agentCount: z.number().min(1, 'Agent count is required.'),
  creditsPerMonth: z.number().min(1, 'Credits are required.'),
  clauses: z.object({
    subscriptionGrant: z.string().min(1, 'Subscription grant clause is required.'),
    term: z.string().min(1, 'Term clause is required.'),
    terminationForCause: z.string().min(1, 'Termination for cause clause is required.'),
    terminationForInsolvency: z.string().min(1, 'Termination for insolvency clause is required.'),
    effectOfTermination: z.string().min(1, 'Effect of termination clause is required.'),
    limitationOfLiability: z.string().min(1, 'Limitation of liability clause is required.'),
    confidentiality: z.string().min(1, 'Confidentiality clause is required.'),
  }),
  agentTiers: z.array(agentTierSchema),
  creditTiers: z.array(creditTierSchema),
});


interface ContractEditorProps {
    customer: Customer;
    initialContractData: ContractFormValues;
}

export function ContractEditor({ customer, initialContractData }: ContractEditorProps) {
    const { role, checkPermission } = useRole();
    const router = useRouter();
    const { toast } = useToast();
    const { setBreadcrumbs } = useBreadcrumbs();
    const [showPreview, setShowPreview] = React.useState(true);
    
    const form = useForm<ContractFormValues>({
        resolver: zodResolver(contractSchema),
        defaultValues: initialContractData,
    });

    const formData = form.watch();
    const hasPermission = checkPermission('/contracts');

    React.useEffect(() => {
        if (!hasPermission) {
            router.replace('/dashboard');
            return;
        }
        if (customer) {
            setBreadcrumbs([
                { label: 'Contracts & Signatures', href: '/contracts' },
                { label: customer.name, href: `/contracts/${customer.id}` },
            ]);
        }
    }, [customer, setBreadcrumbs, hasPermission, router]);
    
    if (!hasPermission) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Access Denied</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>You do not have permission to view this page. Redirecting...</p>
                </CardContent>
            </Card>
        )
    }

    const onSubmit = async (values: ContractFormValues) => {
        await saveContract(customer.id, values);
        toast({ title: 'Contract Saved', description: `The contract for ${customer.name} has been updated successfully.` });
    };

    const handleSendForSignature = () => {
        const signUrl = `${window.location.origin}/sign/${customer.id}`;
        navigator.clipboard.writeText(signUrl);
        toast({
            title: "Signature Link Copied!",
            description: "The unique link for signing has been copied to your clipboard. You can now send it to the customer.",
        });
    }

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full">
                <div className="flex items-center justify-between pb-4 border-b">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Contract for ${customer.name}</h1>
                        <p className="text-muted-foreground mt-1">Create, edit, and send the service agreement.</p>
                    </div>
                    <div className="flex gap-2">
                         <Button variant="outline" onClick={() => setShowPreview(!showPreview)} type="button">
                            <Eye className="mr-2"/>
                            {showPreview ? 'Hide' : 'Show'} Preview
                        </Button>
                        <Button variant="outline"><Download className="mr-2 h-4 w-4" /> Download PDF</Button>
                        <Button onClick={handleSendForSignature} type="button"><Send className="mr-2 h-4 w-4" /> Send for Signature</Button>
                    </div>
                </div>

                <div className="py-4">
                    <ContractAnalytics />
                </div>

                <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-6 overflow-hidden">
                    <div className="h-full lg:col-span-1">
                        <ScrollArea className="h-full pr-6">
                            <Accordion type="multiple" defaultValue={['parties', 'terms']} className="w-full">
                                <AccordionItem value="parties">
                                    <AccordionTrigger>Parties & Dates</AccordionTrigger>
                                    <AccordionContent>
                                        <Card className="border-0 shadow-none">
                                            <CardContent className="pt-6 space-y-4">
                                                <FormField
                                                    control={form.control}
                                                    name="effectiveDate"
                                                    render={({ field }) => (
                                                    <FormItem className="flex flex-col">
                                                        <FormLabel>Effective Date</FormLabel>
                                                        <Popover>
                                                        <PopoverTrigger asChild>
                                                            <FormControl>
                                                            <Button
                                                                variant={"outline"}
                                                                className={cn("w-full pl-3 text-left font-normal", !field.value && "text-muted-foreground")}
                                                            >
                                                                {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                                <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                            </Button>
                                                            </FormControl>
                                                        </PopoverTrigger>
                                                        <PopoverContent className="w-auto p-0" align="start">
                                                            <Calendar mode="single" selected={field.value} onSelect={field.onChange} initialFocus />
                                                        </PopoverContent>
                                                        </Popover>
                                                        <FormMessage />
                                                    </FormItem>
                                                    )}
                                                />
                                                <div>
                                                    <Label>Customer Name</Label>
                                                    <p className="font-semibold text-lg">{customer.name}</p>
                                                </div>
                                                <div>
                                                    <Label>Customer Address</Label>
                                                    <p className="font-medium text-sm">123 Innovation Drive, Tech City, TX 75001</p>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="terms">
                                    <AccordionTrigger>Key Terms & Pricing</AccordionTrigger>
                                    <AccordionContent>
                                        <Card className="border-0 shadow-none">
                                            <CardContent className="pt-6 space-y-6">
                                                <div className="space-y-4">
                                                    <FormField control={form.control} name="agentCount" render={({ field }) => (<FormItem><FormLabel>Number of Agents</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(Number(e.target.value))} /></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name="creditsPerMonth" render={({ field }) => (<FormItem><FormLabel>Credits per Month</FormLabel><FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} /></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name="arbitrationCity" render={({ field }) => (<FormItem><FormLabel>Arbitration City</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                    <FormField control={form.control} name="arbitrationState" render={({ field }) => (<FormItem><FormLabel>Arbitration State</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                </div>
                                                
                                                <div className="space-y-2">
                                                    <FormLabel>Agent Tier Pricing</FormLabel>
                                                    <Table>
                                                        <TableHeader><TableRow><TableHead>Tier</TableHead><TableHead>Price/Agent</TableHead><TableHead>Credits</TableHead></TableRow></TableHeader>
                                                        <TableBody>
                                                            {form.getValues('agentTiers') && form.getValues('agentTiers').map((tier, index) => (
                                                                <TableRow key={index}>
                                                                    <TableCell className="font-medium">{tier.tier}</TableCell>
                                                                    <TableCell><FormField control={form.control} name={`agentTiers.${index}.price`} render={({ field }) => (<FormControl><Input type="number" step="0.01" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} className="h-8" /></FormControl>)} /></TableCell>
                                                                    <TableCell><FormField control={form.control} name={`agentTiers.${index}.credits`} render={({ field }) => (<FormControl><Input type="number" {...field} onChange={e => field.onChange(parseInt(e.target.value, 10))} className="h-8" /></FormControl>)} /></TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </div>

                                                <div className="space-y-2">
                                                    <FormLabel>Credit Tier Pricing</FormLabel>
                                                    <Table>
                                                        <TableHeader><TableRow><TableHead>Tier</TableHead><TableHead>Price/Credit</TableHead></TableRow></TableHeader>
                                                        <TableBody>
                                                            {form.getValues('creditTiers') && form.getValues('creditTiers').map((tier, index) => (
                                                                <TableRow key={index}>
                                                                    <TableCell className="font-medium">{tier.tier}</TableCell>
                                                                    <TableCell><FormField control={form.control} name={`creditTiers.${index}.price`} render={({ field }) => (<FormControl><Input type="number" step="0.01" {...field} onChange={e => field.onChange(parseFloat(e.target.value))} className="h-8" /></FormControl>)} /></TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </div>

                                            </CardContent>
                                        </Card>
                                    </AccordionContent>
                                </AccordionItem>
                                <AccordionItem value="clauses">
                                    <AccordionTrigger>Contract Clauses</AccordionTrigger>
                                    <AccordionContent>
                                        <Card className="border-0 shadow-none">
                                            <CardContent className="pt-6 space-y-4">
                                                <FormField control={form.control} name="clauses.subscriptionGrant" render={({ field }) => (<FormItem><FormLabel>2. Subscription Grant</FormLabel><FormControl><Textarea rows={4} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="clauses.term" render={({ field }) => (<FormItem><FormLabel>3.1 Term</FormLabel><FormControl><Textarea rows={4} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="clauses.terminationForCause" render={({ field }) => (<FormItem><FormLabel>3.2 Termination for Cause</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="clauses.terminationForInsolvency" render={({ field }) => (<FormItem><FormLabel>3.3 Termination for Insolvency</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="clauses.effectOfTermination" render={({ field }) => (<FormItem><FormLabel>3.4 Effect of Termination</FormLabel><FormControl><Textarea rows={2} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="clauses.limitationOfLiability" render={({ field }) => (<FormItem><FormLabel>8. Limitation of Liability</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                                <FormField control={form.control} name="clauses.confidentiality" render={({ field }) => (<FormItem><FormLabel>9. Confidentiality</FormLabel><FormControl><Textarea rows={3} {...field} /></FormControl><FormMessage /></FormItem>)} />
                                            </CardContent>
                                        </Card>
                                    </AccordionContent>
                                </AccordionItem>
                            </Accordion>
                             <div className="py-4">
                                <Button type="submit">Save Changes</Button>
                            </div>
                        </ScrollArea>
                    </div>

                    {showPreview && (
                        <div className="h-full bg-muted rounded-lg overflow-hidden lg:col-span-1">
                            <ContractPreview customer={customer} {...formData} />
                        </div>
                    )}
                </div>
            </form>
        </Form>
    );
}
