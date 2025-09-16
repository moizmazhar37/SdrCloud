
import * as React from 'react';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Bot } from 'lucide-react';
import { InvoiceActions } from '@/components/billing/invoice-actions';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import type { Invoice } from '@/lib/types';
import { getInvoice } from '@/lib/data';
import { Skeleton } from '@/components/ui/skeleton';

const getStatusBadgeVariant = (status: 'Paid' | 'Pending' | 'Overdue') => {
    switch (status) {
        case 'Paid': return 'default';
        case 'Overdue': return 'destructive';
        case 'Pending': return 'secondary';
        default: return 'outline';
    }
}

function InvoicePageContent({ invoice }: { invoice: Invoice }) {
    'use client';
    const { setBreadcrumbs } = useBreadcrumbs();

    React.useEffect(() => {
        setBreadcrumbs([
            { label: 'Settings', href: '/settings' },
            { label: 'Billing & Invoices', href: '/settings/billing' },
            { label: `Invoice ${invoice.invoiceNumber}`, href: `/invoice/${invoice.id}` },
        ]);
    }, [invoice, setBreadcrumbs]);

    return (
        <div className="print:mx-0 print:max-w-full space-y-6">
            <div className="flex justify-between items-start print:hidden">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Invoice {invoice.invoiceNumber}</h1>
                    <p className="text-muted-foreground mt-1">
                        From SDRCloud.AI for {invoice.customerName}
                    </p>
                </div>
                <InvoiceActions customerEmail={invoice.customerEmail} />
            </div>

            <Card className="print:shadow-none print:border-none">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Bot className="h-8 w-8 text-primary" />
                                <span className="text-2xl font-bold">SDRCloud.AI</span>
                            </div>
                            <p className="text-muted-foreground text-sm">
                                123 AI Avenue<br />
                                Metropolis, USA 12345<br />
                                contact@sdrcloud.ai
                            </p>
                        </div>
                        <div className="text-right">
                            <CardTitle className="text-4xl mb-2">Invoice</CardTitle>
                            <Badge variant={getStatusBadgeVariant(invoice.status)} className="text-base">
                                {invoice.status}
                            </Badge>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 gap-4 mb-8">
                        <div>
                            <h4 className="font-semibold mb-1">Bill To</h4>
                            <p className="text-muted-foreground text-sm">
                                {invoice.customerName}<br />
                                {invoice.customerAddress.split(',').map(line => <span key={line}>{line.trim()}<br/></span>)}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm"><span className="font-semibold">Invoice Number:</span> {invoice.invoiceNumber}</p>
                            <p className="text-sm"><span className="font-semibold">Invoice Date:</span> {format(new Date(invoice.invoiceDate), 'PPP')}</p>
                            <p className="text-sm"><span className="font-semibold">Due Date:</span> {format(new Date(invoice.dueDate), 'PPP')}</p>
                        </div>
                    </div>

                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Description</TableHead>
                                <TableHead className="text-right">Quantity</TableHead>
                                <TableHead className="text-right">Unit Price</TableHead>
                                <TableHead className="text-right">Total</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {invoice.items.map((item, index) => (
                                <TableRow key={index}>
                                    <TableCell className="font-medium">{item.description}</TableCell>
                                    <TableCell className="text-right">{item.quantity}</TableCell>
                                    <TableCell className="text-right">${item.unitPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}</TableCell>
                                    <TableCell className="text-right">${item.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                    
                    <div className="flex justify-end mt-6">
                        <div className="w-full max-w-xs space-y-2">
                            <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span>${invoice.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                             <div className="flex justify-between text-sm">
                                <span className="text-muted-foreground">Tax (0%)</span>
                                <span>${invoice.tax.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between font-bold text-lg border-t pt-2">
                                <span>Total</span>
                                <span>${invoice.total.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                        </div>
                    </div>
                </CardContent>
                <CardFooter>
                     <p className="text-xs text-muted-foreground">
                        Thank you for your business! If you have any questions, please contact billing@sdrcloud.ai.
                    </p>
                </CardFooter>
            </Card>
          </div>
      );
}

function InvoicePageSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="flex justify-between items-start">
                <div>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-64 mt-2" />
                </div>
                <div className="flex gap-2">
                    <Skeleton className="h-10 w-24" />
                    <Skeleton className="h-10 w-20" />
                </div>
            </div>
            <Skeleton className="w-full h-[800px]" />
        </div>
    )
}

interface InvoicePageProps {
  params: { id: string };
}

export default async function InvoicePage({ params }: InvoicePageProps) {
  const { id } = params;
  const invoiceData = await getInvoice(id);

  if (!invoiceData) {
    notFound();
  }
  
  return (
      <React.Suspense fallback={<InvoicePageSkeleton />}>
        <InvoicePageContent invoice={invoiceData} />
      </React.Suspense>
  );
}
