
'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Home, Info, Briefcase, Mail, HelpCircle, Zap, FileText, Video, AppWindow, BadgeDollarSign, Vault, ArrowRight, BookOpen, Bot, Gavel, Target, Cookie, Accessibility, RefreshCw, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { useRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';

const pageItems = [
    { name: 'Home', href: '/settings/website/home', liveHref: '/', icon: Home, description: 'The main landing page for your website.' },
    { name: 'Platform', href: '/settings/website/platform', liveHref: '/platform', icon: Zap, description: 'Details about the platform\'s features and functionality.' },
    { name: 'Personalized Videos', href: '/settings/website/personalized-videos', liveHref: '/personalized-videos', icon: Video, description: 'Page dedicated to the AI video generation feature.' },
    { name: 'Personalized Landing Pages', href: '/settings/website/personalized-landing-pages', liveHref: '/personalized-landing-pages', icon: AppWindow, description: 'Showcasing the high-value offer landing page feature.' },
    { name: 'Visitor Vault', href: '/settings/website/visitor-vault', liveHref: '/visitor-vault', icon: Vault, description: 'Information on identifying anonymous website visitors.' },
    { name: 'Pricing', href: '/settings/website/pricing', liveHref: '/pricing', icon: BadgeDollarSign, description: 'Displays the pricing tiers and plans for customers.' },
    { name: 'About', href: '/settings/website/about', liveHref: '/about', icon: Info, description: 'Your company\'s mission, values, and team information.' },
    { name: 'Careers', href: '/settings/website/careers', liveHref: '/careers', icon: Briefcase, description: 'Lists open job positions and company culture details.' },
    { name: 'Contact', href: '/settings/website/contact', liveHref: '/contact', icon: Mail, description: 'Contact form and information for inquiries.' },
    { name: 'FAQ', href: '/settings/website/faq', liveHref: '/faq', icon: HelpCircle, description: 'Manage frequently asked questions about your product.' },
    { name: 'Watch Demo', href: '/settings/website/watch-demo', liveHref: '/watch-demo', icon: BookOpen, description: 'The gated landing page for watching demo videos.' },
];

const configItems = [
    { name: 'Legal', href: '/settings/website/legal', liveHref: '/legal', icon: Gavel, description: 'Your terms of service, privacy policy, and other legal documents.' },
    { name: 'Cookie Banner', href: '/settings/website/cookies', liveHref: '', icon: Cookie, description: 'Manage the website cookie consent banner.' },
]

export default function WebsiteSettingsPage() {
  const { setBreadcrumbs } = useBreadcrumbs();
  const { role, isReadOnly } = useRole();
  const router = useRouter();
  const { toast } = useToast();
  const [isPublishing, setIsPublishing] = React.useState(false);
  
  const hasAccess = checkPermission('/settings/website', role);

  React.useEffect(() => {
     if (!hasAccess) {
        router.replace('/dashboard');
    }
    setBreadcrumbs([
        { label: 'Settings', href: '/settings' },
        { label: 'Website CMS', href: '/settings/website' },
    ]);
  }, [setBreadcrumbs, hasAccess, router]);

  const handlePublish = () => {
    setIsPublishing(true);
    toast({
      title: "Publishing Changes...",
      description: "Clearing server cache and rebuilding public pages. This may take a moment.",
    });

    setTimeout(() => {
        setIsPublishing(false);
        toast({
            title: "Publish Complete!",
            description: "All public pages have been updated with your latest changes.",
        });
    }, 2500);
  }


  if (!hasAccess) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Access Denied</CardTitle>
                <CardDescription>You do not have permission to view this page.</CardDescription>
            </CardHeader>
            <CardContent>
                <p>You do not have the required permissions to view this content.</p>
            </CardContent>
        </Card>
    );
  }

  const renderItemList = (items: typeof pageItems) => (
    <div className="divide-y">
        {items.map((page) => (
            <div key={page.name} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 gap-4">
            <div className="flex items-center gap-4">
                <div className="bg-muted p-2 rounded-md">
                <page.icon className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                <h3 className="font-semibold">{page.name}</h3>
                <p className="text-sm text-muted-foreground">{page.description}</p>
                </div>
            </div>
            <div className="flex items-center gap-2 self-end sm:self-center">
                {page.liveHref && (
                <Button variant="outline" asChild>
                    <Link href={page.liveHref} target="_blank">
                        View Live <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                </Button>
                )}
                <Button asChild disabled={isReadOnly}>
                    <Link href={page.href}>
                        Edit
                    </Link>
                </Button>
            </div>
            </div>
        ))}
    </div>
  );

  return (
    <div className="flex flex-col w-full space-y-6">
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Website CMS</h1>
            <p className="text-muted-foreground mt-1">
            Manage the content and pages of your public-facing website.
            </p>
        </div>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Manage Pages</CardTitle>
          <CardDescription>
            Select a page to edit its content, images, and links.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {renderItemList(pageItems)}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Manage Configuration</CardTitle>
          <CardDescription>
            Manage site-wide settings like legal documents and cookie banners.
          </CardDescription>
        </CardHeader>
        <CardContent>
            {renderItemList(configItems as any)}
        </CardContent>
      </Card>
    </div>
  );
}
