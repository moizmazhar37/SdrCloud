
'use client';

import type { IdentifiedVisitor, Campaign } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, MapPin, Bot, Building, Cake, DollarSign, ExternalLink, Globe, Calendar, ShoppingBag, Briefcase, Smartphone } from 'lucide-react';
import { timeAgo } from '@/lib/saas-metrics';
import { format } from 'date-fns';
import { AddToCampaignDialog } from './add-to-campaign-dialog';

const SocialIcon = ({ domain }: { domain: 'linkedin' | 'twitter' | 'facebook' | 'instagram' }) => {
  const iconSrc = `https://www.google.com/s2/favicons?domain=${domain}.com&sz=32`;
  return <img src={iconSrc} alt={`${domain} icon`} className="h-4 w-4" />;
};

const InfoItem = ({ icon: Icon, label, value, href }: { icon: React.ElementType, label: string, value?: string | number, href?: string }) => {
    if (!value) return null;
    const content = (
        <div className="flex items-center gap-3">
            <Icon className="h-4 w-4 text-muted-foreground" />
            <div className="text-sm">
                <p className="text-muted-foreground">{label}</p>
                <p className="font-medium">{String(value)}</p>
            </div>
        </div>
    );
    if (href) {
        return <a href={href} target="_blank" rel="noopener noreferrer" className="hover:bg-muted p-2 rounded-md transition-colors">{content}</a>;
    }
    return <div className="p-2">{content}</div>;
};

const SocialLink = ({ platform, url }: { platform: 'linkedin' | 'twitter' | 'facebook' | 'instagram', url?: string }) => {
    if (!url) return null;
    return (
        <a href={url} target="_blank" rel="noopener noreferrer">
            <Button variant="outline" size="icon">
                <SocialIcon domain={platform} />
            </Button>
        </a>
    )
};


export function EnrichedLeadCard({ visitor, campaigns }: { visitor: IdentifiedVisitor, campaigns: Campaign[] }) {
  const visitorName = visitor.firstName && visitor.lastName ? `${visitor.firstName} ${visitor.lastName}` : 'Anonymous Visitor';
  const nameFallback = visitor.firstName && visitor.lastName ? `${visitor.firstName[0]}${visitor.lastName[0]}` : 'AV';

  return (
    <div className="flex flex-col h-full">
        <CardHeader>
            <div className="flex items-center gap-4">
                 <Avatar className="h-16 w-16 border">
                    <AvatarImage src={`https://placehold.co/100x100.png?text=${nameFallback}`} alt={visitorName} data-ai-hint="person" />
                    <AvatarFallback>{nameFallback}</AvatarFallback>
                </Avatar>
                <div>
                    <CardTitle className="text-2xl">{visitorName}</CardTitle>
                    <CardDescription>
                       {visitor.title} at {visitor.companyName}
                    </CardDescription>
                </div>
            </div>
        </CardHeader>
        <CardContent className="flex-grow overflow-y-auto space-y-6">
            <div className="flex gap-2">
                 <AddToCampaignDialog visitor={visitor} campaigns={campaigns} />
            </div>
            <Separator />
            
            <div className="space-y-4">
                <h4 className="font-semibold text-lg">Contact Info</h4>
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <InfoItem icon={Mail} label="Email" value={visitor.email} href={`mailto:${visitor.email}`} />
                    <InfoItem icon={Mail} label="Work Email" value={visitor.workEmail} href={`mailto:${visitor.workEmail}`} />
                    <InfoItem icon={Phone} label="Phone" value={visitor.phone} href={`tel:${visitor.phone}`} />
                    <InfoItem icon={Smartphone} label="Mobile Phone" value={visitor.mobilePhone} href={`tel:${visitor.mobilePhone}`} />
                 </div>
            </div>

             <div className="space-y-4">
                <h4 className="font-semibold text-lg">Social Profiles</h4>
                <div className="flex gap-2">
                    <SocialLink platform="linkedin" url={visitor.linkedin} />
                    <SocialLink platform="twitter" url={visitor.twitter} />
                    <SocialLink platform="facebook" url={visitor.facebook} />
                    <SocialLink platform="instagram" url={visitor.instagram} />
                </div>
            </div>

            <Separator />
            
             <div className="space-y-4">
                <h4 className="font-semibold text-lg">Employment</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <InfoItem icon={Briefcase} label="Role" value={visitor.title} />
                    <InfoItem icon={Building} label="Company" value={visitor.companyName} />
                    <InfoItem icon={DollarSign} label="Est. Income" value={visitor.incomeRange} />
                </div>
            </div>

            <Separator />

             <div className="space-y-4">
                <h4 className="font-semibold text-lg">Demographics</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <InfoItem icon={MapPin} label="Location" value={visitor.location} />
                    <InfoItem icon={Cake} label="Birth Date" value={visitor.birthDate ? format(new Date(visitor.birthDate), 'MMM dd, yyyy') : undefined} />
                </div>
            </div>

            <Separator />
            
            <div className="space-y-4">
                <h4 className="font-semibold text-lg">Website Activity</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <InfoItem icon={Calendar} label="First Visit" value={format(new Date(visitor.firstVisit), 'MMM dd, yyyy')} />
                    <InfoItem icon={Globe} label="Source" value={`${visitor.sourceType} for ${visitor.sourceProspectName}`} />
                </div>
            </div>

        </CardContent>
        <CardFooter>
            <p className="text-xs text-muted-foreground">Lead data provided by OurPartner™.</p>
        </CardFooter>
    </div>
  );
}
