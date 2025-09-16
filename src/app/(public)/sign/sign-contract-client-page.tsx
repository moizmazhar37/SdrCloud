
'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { Customer, ContractFormValues } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, ShieldCheck } from 'lucide-react';
import { Footer } from '@/components/layout/footer';
import { ContractPreview } from '@/components/admin/contract-preview';

export function SignContractPageContent({ customer, contractData }: { customer: Customer; contractData: ContractFormValues }) {
  const { toast } = useToast();
  const router = useRouter();
  const [signerName, setSignerName] = React.useState('');
  const [isSigned, setIsSigned] = React.useState(false);

  const handleSign = () => {
    if (signerName.trim().length < 3) {
        toast({
            variant: 'destructive',
            title: 'Invalid Name',
            description: 'Please enter your full name to sign.',
        });
        return;
    }
    // In a real application, this would trigger a backend process.
    // Here, we'll simulate the signing and show a success message.
    toast({
        title: 'Contract Signed!',
        description: `Thank you, ${signerName}. A confirmation has been sent to your email.`,
    });
    setIsSigned(true);
  }
  
  if (isSigned) {
      return (
        <div className="container mx-auto">
             <div className="flex-grow flex items-center justify-center py-20">
                <Card className="w-full max-w-lg text-center p-8">
                    <CardHeader>
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 mb-4">
                            <CheckCircle className="h-10 w-10 text-green-600" />
                        </div>
                        <CardTitle className="text-3xl">Thank You!</CardTitle>
                        <CardDescription>
                            The contract has been successfully signed. A copy has been sent to both parties for their records.
                        </CardDescription>
                    </CardHeader>
                    <CardFooter className="justify-center">
                        <Button onClick={() => router.push('/')}>Return to Homepage</Button>
                    </CardFooter>
                </Card>
             </div>
             <Footer />
        </div>
      )
  }

  return (
    <div className="container mx-auto">
      <main className="flex-grow mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-background rounded-lg shadow-xl border overflow-hidden">
            <ContractPreview customer={customer} {...contractData} />
        </div>
        <Card className="mt-8">
            <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShieldCheck className="text-primary"/> Electronic Signature</CardTitle>
                <CardDescription>
                    By typing your full name below and clicking "Accept & Sign", you are electronically signing and agreeing to be legally bound by the terms and conditions of this Master Subscription Agreement.
                </CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <Label htmlFor="signer-name">Your Full Name</Label>
                    <Input id="signer-name" placeholder="Enter your full name" value={signerName} onChange={(e) => setSignerName(e.target.value)} />
                </div>
            </CardContent>
            <CardFooter>
                <Button size="lg" onClick={handleSign} disabled={!signerName}>Accept & Sign</Button>
            </CardFooter>
        </Card>
      </main>
      <Footer />
    </div>
  );
}
