

'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useRole, type UserRole } from '@/hooks/use-role';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { ArrowRight, Users, Edit, X, CreditCard, Globe, Cable, FileText, Gavel, FileText as ContractIcon, Briefcase, Bell, Database, Code, Building, Shapes, Mail as MailIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { getUsers, UserProfile } from '@/lib/data';
import { checkPermission } from '@/lib/rbac';

export default function SettingsPage() {
    const { role, userProfile, isReadOnly, checkPermission: hasPermission } = useRole();
    const { setBreadcrumbs } = useBreadcrumbs();
    const router = useRouter();
    const [isCompanyOpen, setIsCompanyOpen] = React.useState(false);
    
    React.useEffect(() => {
        if (role === 'Customer User') {
            router.replace('/profile');
        }
    }, [role, router]);
    
    React.useEffect(() => {
        setBreadcrumbs([{ label: 'Settings', href: '/settings' }]);
    }, [setBreadcrumbs]);
    
    // Specific check for Customer Admin role to see the Company section
    const canManageCompany = role === 'Customer Admin';
    const canSeeAdminCard = role === 'Owner' || role === 'Admin';
    const canSeeWebsiteCMS = role === 'Owner' || role === 'Admin';

    const settingsLinks = [
      { href: '/settings/users', label: 'Manage Users', icon: Users, description: 'Add or remove team members and manage their permissions.', requiredRole: ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin'] },
      { href: '/settings/billing', label: 'Billing & Invoices', icon: CreditCard, description: 'View invoices, manage subscriptions, and update payment details.', requiredRole: ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin'] },
      { href: '/settings/integrations', label: 'Integrations', icon: Cable, description: 'Connect to your existing CRM, marketing, and sales tools.', requiredRole: ['Team Owner', 'Team Admin', 'Customer Admin', 'Customer User'] },
      { href: '/settings/email', label: 'Email Setup', icon: MailIcon, description: 'Configure your sending domain and email provider.', requiredRole: ['Customer Admin'] },
    ];

    const adminLinks = [
      { href: '/contracts', label: 'Contracts & Signatures', icon: ContractIcon, description: 'Create and manage customer contracts and e-signatures.' },
      { href: '/automation-templates', label: 'Manage Automations', icon: Shapes, description: 'Manage the core AI flow templates available to customers.' },
      { href: '/notification-settings', label: 'Manage Notifications', icon: Bell, description: 'Configure system-wide email and in-app notifications.' },
      { href: '/settings/legal', label: 'Legal Documents', icon: Gavel, description: 'Manage Terms of Service, Privacy Policies, etc.' },
    ];
    
    const visibleLinks = settingsLinks.filter(link => hasPermission(link.href, role));

    if (role === 'Customer User') {
        return null;
    }

    return (
        <div className="flex flex-col w-full space-y-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
                <p className="text-muted-foreground mt-1">
                Manage your account, integrations, and application settings.
                </p>
            </div>
            
            <div className="w-full space-y-4">
                {canManageCompany && (
                    <Collapsible open={isCompanyOpen} onOpenChange={setIsCompanyOpen} asChild>
                        <Card>
                             <div className="flex items-center justify-between p-6">
                                <div>
                                    <CardTitle>Company</CardTitle>
                                    <CardDescription>Set company-wide details and branding.</CardDescription>
                                </div>
                                <CollapsibleTrigger asChild>
                                    {isCompanyOpen ? (
                                        <Button variant="secondary"><X className="mr-2 h-4 w-4" /> Cancel</Button>
                                    ) : (
                                        <Button variant="outline"><Edit className="mr-2 h-4 w-4" /> Edit</Button>
                                    )}
                                </CollapsibleTrigger>
                            </div>
                            <CollapsibleContent>
                                <CardContent className="pt-0 grid gap-6 md:grid-cols-2">
                                    <div>
                                        <h3 className="font-semibold text-lg">Account Details</h3>
                                        <div className="space-y-4 mt-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="account-name">Account Name</Label>
                                                <Input id="account-name" defaultValue={userProfile?.companyName || "SDRCloud.AI"} />
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="account-phone">Account Phone</Label>
                                                <Input id="account-phone" defaultValue="+1 (555) 123-4567" />
                                            </div>
                                            <Button>Save Details</Button>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="font-semibold text-lg">Account Logo</h3>
                                        <div className="flex flex-col items-center gap-4 mt-4">
                                            <Avatar className="h-24 w-24 border">
                                                <AvatarImage src="https://placehold.co/100x100.png" alt="Company logo" data-ai-hint="logo" />
                                                <AvatarFallback>II</AvatarFallback>
                                            </Avatar>
                                            <Button variant="outline"><Users className="mr-2" /> Upload Logo</Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </CollapsibleContent>
                        </Card>
                    </Collapsible>
                )}
                 <Card>
                    <CardHeader>
                        <CardTitle>Account Settings</CardTitle>
                    </CardHeader>
                     <CardContent>
                        <div className="divide-y">
                        {visibleLinks.map(link => (
                            <div key={link.href} className="flex items-center justify-between p-4 first:pt-0 last:pb-0">
                                <div className="flex items-center gap-4">
                                <div className="bg-muted p-2 rounded-md">
                                    <link.icon className="h-6 w-6 text-muted-foreground" />
                                </div>
                                <div>
                                    <h3 className="font-semibold">{link.label}</h3>
                                    <p className="text-sm text-muted-foreground">{link.description}</p>
                                </div>
                                </div>
                                <Button variant="outline" asChild>
                                <Link href={link.href}>Manage <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                </Button>
                            </div>
                        ))}
                        </div>
                    </CardContent>
                </Card>

                {canSeeWebsiteCMS && (
                     <Card>
                        <CardHeader>
                            <CardTitle>Website</CardTitle>
                        </CardHeader>
                        <CardContent>
                           <div className="flex items-center justify-between p-4 first:pt-0 last:pb-0">
                                <div className="flex items-center gap-4">
                                    <div className="bg-muted p-2 rounded-md">
                                        <Globe className="h-6 w-6 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">Website CMS</h3>
                                        <p className="text-sm text-muted-foreground">Manage the content for your public-facing website.</p>
                                    </div>
                                </div>
                                <Button variant="outline" asChild>
                                    <Link href="/settings/website">Manage <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {canSeeAdminCard && (
                    <Card>
                        <CardHeader>
                            <CardTitle>Administration</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="divide-y">
                            {adminLinks.map(link => (
                                <div key={link.href} className="flex items-center justify-between p-4 first:pt-0 last:pb-0">
                                    <div className="flex items-center gap-4">
                                    <div className="bg-muted p-2 rounded-md">
                                        <link.icon className="h-6 w-6 text-muted-foreground" />
                                    </div>
                                    <div>
                                        <h3 className="font-semibold">{link.label}</h3>
                                        <p className="text-sm text-muted-foreground">{link.description}</p>
                                    </div>
                                    </div>
                                    <Button variant="outline" asChild>
                                    <Link href={link.href}>Manage <ArrowRight className="ml-2 h-4 w-4" /></Link>
                                    </Button>
                                </div>
                            ))}
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
