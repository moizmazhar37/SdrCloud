
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRole } from '@/hooks/use-role';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { ArrowRight, CheckCircle, Power, Upload, XCircle, ShieldCheck, ShieldOff, Edit, X, PlusCircle } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { cn } from '@/lib/utils';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { Switch } from '@/components/ui/switch';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { useToast } from '@/hooks/use-toast';

const COOKIE_CONSENT_KEY = 'sdrcloud_cookie_consent';

const trackingPixels = [
  { id: 'facebook', name: 'Facebook', placeholder: 'Enter Facebook Pixel ID' },
  { id: 'linkedin', name: 'LinkedIn', placeholder: 'Enter LinkedIn Insight Tag ID' },
  { id: 'google', name: 'Google Analytics', placeholder: 'Enter Google Analytics Tracking ID' },
  { id: 'terminus', name: 'Terminus / ABM', placeholder: 'Enter ABM Tracking Pixels for Terminus' },
  { id: 'crm', name: 'Salesforce / HubSpot', placeholder: 'Enter CRM Tracking Pixels' },
  { id: 'salesloft', name: 'Salesloft / Outreach', placeholder: 'Enter Outbound Cadence Platform Tracking Pixels' },
  { id: 'other', name: 'Other', placeholder: 'Enter any other tracking scripts' },
];

const initialIntegrations = [
  {
    name: 'Import from CSV',
    description: 'Upload a CSV file to add new prospects.',
    isLink: true,
    href: '/prospects/import',
    Icon: Upload,
  },
  {
    name: 'Salesforce',
    description: 'Sync contacts, leads, and campaign data with Salesforce.',
    logo: 'https://placehold.co/40x40.png',
    connected: true,
  },
  {
    name: 'HubSpot',
    description: 'Automate workflows by connecting with your HubSpot account.',
    logo: 'https://placehold.co/40x40.png',
    connected: false,
  },
  {
    name: 'Google Sheets',
    description: 'Import prospect lists and export campaign results directly.',
    logo: 'https://placehold.co/40x40.png',
    connected: false,
  },
   {
    name: 'Slack',
    description: 'Receive real-time notifications for important campaign events.',
    logo: 'https://placehold.co/40x40.png',
    connected: true,
  },
];

interface IntegrationToggleProps {
  integrationName: string;
  isConnected: boolean;
  onToggle: (name: string, connected: boolean) => void;
  isReadOnly: boolean;
}

function IntegrationToggle({ isConnected, onToggle, integrationName, isReadOnly }: IntegrationToggleProps) {
  const actionText = isConnected ? "Disconnect" : "Connect";
  const title = `Are you sure you want to ${actionText.toLowerCase()} ${integrationName}?`;
  const description = isConnected
    ? "This will stop data from syncing with this service. You can reconnect at any time."
    : "You will be redirected to authenticate and grant permissions to this service.";

  const handleConfirm = () => {
    onToggle(integrationName, !isConnected);
  }

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Switch 
            checked={isConnected} 
            disabled={isReadOnly}
        />
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={handleConfirm}>{actionText}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}


export default function IntegrationsSettingsPage() {
    const { role, isReadOnly } = useRole();
    const router = useRouter();
    const { setBreadcrumbs } = useBreadcrumbs();
    const [hasConsent, setHasConsent] = React.useState(true);
    const [isScriptsOpen, setIsScriptsOpen] = React.useState(false);
    const { toast } = useToast();

    const [integrationStatus, setIntegrationStatus] = React.useState(() =>
        initialIntegrations.reduce((acc, curr) => {
            if (!(curr as any).isLink) {
                acc[curr.name] = (curr as any).connected;
            }
            return acc;
        }, {} as Record<string, boolean>)
    );

    const handleToggle = (name: string, connected: boolean) => {
        setIntegrationStatus(prev => ({ ...prev, [name]: connected }));
        toast({
            title: `${name} ${connected ? 'Connected' : 'Disconnected'}`,
            description: `The integration with ${name} has been updated.`,
        });
    }

    const hasPermission = checkPermission('/settings/integrations', role);
     React.useEffect(() => {
        if (!hasPermission) {
            router.replace('/dashboard');
        }
    }, [hasPermission, router]);

    React.useEffect(() => {
        setBreadcrumbs([
            { label: 'Settings', href: '/settings' },
            { label: 'Integrations', href: '/settings/integrations' },
        ]);
        
        const consent = localStorage.getItem(COOKIE_CONSENT_KEY);
        if (consent && JSON.parse(consent).accepted === false) {
             setHasConsent(false);
        } else {
            setHasConsent(true);
        }

    }, [setBreadcrumbs]);
    
    if (!hasPermission) {
        return (
             <Card>
                <CardHeader>
                    <CardTitle>Access Denied</CardTitle>
                    <CardDescription>You do not have permission to view this page.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p>Redirecting to your dashboard...</p>
                </CardContent>
            </Card>
        )
    }
    
    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Integrations & Tracking</h1>
                    <p className="text-muted-foreground mt-1">Connect your existing tools and manage tracking scripts.</p>
                </div>
            </div>
            
            <Collapsible open={isScriptsOpen} onOpenChange={setIsScriptsOpen}>
                <Card>
                    <div className="flex items-center justify-between p-6">
                        <div>
                            <CardTitle>Tracking Scripts</CardTitle>
                            <CardDescription>Add tracking scripts for analytics and advertising.</CardDescription>
                        </div>
                        <CollapsibleTrigger asChild>
                            <Button variant="ghost" disabled={isReadOnly}>
                                {isScriptsOpen ? <X className="mr-2 h-4 w-4" /> : <Edit className="mr-2 h-4 w-4" />}
                                {isScriptsOpen ? 'Close' : 'Edit'}
                            </Button>
                        </CollapsibleTrigger>
                    </div>
                    <CollapsibleContent>
                        <CardContent className="pt-0 space-y-6">
                            <Alert variant={hasConsent ? "default" : "destructive"}>
                                {hasConsent ? <ShieldCheck className="h-4 w-4" /> : <ShieldOff className="h-4 w-4" />}
                                <AlertTitle>{hasConsent ? "Tracking is Active" : "Tracking is Inactive"}</AlertTitle>
                                <AlertDescription>
                                    {hasConsent 
                                        ? "User has consented to cookies. Tracking pixels will be fired."
                                        : "User has not consented to cookies. Tracking pixels will not be fired."
                                    }
                                </AlertDescription>
                            </Alert>
                            {trackingPixels.map((pixel) => (
                                <div key={pixel.id} className="grid sm:grid-cols-3 items-center gap-4">
                                    <Label htmlFor={pixel.id} className={cn("font-semibold", !hasConsent && "text-muted-foreground")}>{pixel.name}</Label>
                                    <Input 
                                        id={pixel.id} 
                                        placeholder={pixel.placeholder} 
                                        className="sm:col-span-2" 
                                        disabled={!hasConsent || isReadOnly} 
                                    />
                                </div>
                            ))}
                        </CardContent>
                        <CardFooter><Button disabled={!hasConsent || isReadOnly}>Save All Tracking Scripts</Button></CardFooter>
                    </CollapsibleContent>
                </Card>
            </Collapsible>

            <Card>
                <CardHeader>
                    <CardTitle>Available Integrations</CardTitle>
                    <CardDescription>Connect tools to your existing tech stack.</CardDescription>
                </CardHeader>
                <CardContent className="pt-0 divide-y">
                {initialIntegrations.map((integration) => (
                    <div key={integration.name} className="grid grid-cols-[auto,1fr,auto] items-center gap-4 py-4 first:pt-0 last:pb-0">
                        <div className="flex h-10 w-10 items-center justify-center rounded-md border bg-muted">
                            {integration.Icon ? (<integration.Icon className="h-6 w-6 text-muted-foreground" />) : (<Image src={(integration as any).logo!} alt={`${integration.name} logo`} width={40} height={40} className="rounded-md" data-ai-hint="logo" />)}
                        </div>
                        <div>
                            <h3 className="font-semibold">{integration.name}</h3>
                            <p className="text-sm text-muted-foreground">{integration.description}</p>
                        </div>
                        <div className="flex items-center gap-4">
                            {(integration as any).isLink ? (
                                <Button asChild><Link href={(integration as any).href}>Go to Import Page <ArrowRight className="ml-2 h-4 w-4" /></Link></Button>
                            ) : (
                                <>
                                {integrationStatus[integration.name] ? (
                                    <div className="flex items-center gap-2 text-green-600"><CheckCircle className="h-4 w-4" /><span className="text-sm font-medium">Connected</span></div>
                                ) : (
                                    <div className="flex items-center gap-2 text-muted-foreground"><PlusCircle className="h-4 w-4" /><span className="text-sm font-medium">Connect</span></div>
                                )}
                                <IntegrationToggle 
                                    integrationName={integration.name} 
                                    isConnected={integrationStatus[integration.name]}
                                    onToggle={handleToggle}
                                    isReadOnly={isReadOnly}
                                />
                                </>
                            )}
                        </div>
                    </div>
                ))}
                </CardContent>
            </Card>
        </div>
    )
}
