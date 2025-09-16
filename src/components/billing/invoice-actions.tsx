
'use client';

import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Mail, Printer } from 'lucide-react';

type InvoiceActionsProps = {
  customerEmail: string;
};

export function InvoiceActions({ customerEmail }: InvoiceActionsProps) {
  const { toast } = useToast();

  const handleResend = () => {
    toast({
      title: 'Invoice Resent',
      description: `The invoice has been successfully resent to ${customerEmail}.`,
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" onClick={handleResend}>
        <Mail className="mr-2 h-4 w-4" /> Resend
      </Button>
      <Button onClick={handlePrint}>
        <Printer className="mr-2 h-4 w-4" /> Print
      </Button>
    </div>
  );
}
