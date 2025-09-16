
'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Eye, History, Calendar, Check, Edit, AlertCircle, FileText } from 'lucide-react';
import { format } from 'date-fns';
import { Separator } from '@/components/ui/separator';

const mockAnalytics = {
    views: 12,
    lastViewed: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    versions: [
        { id: 3, date: '2024-08-01T14:00:00Z', editor: 'Alex Johnson', summary: 'Final adjustments to liability clause.' },
        { id: 2, date: '2024-07-30T11:20:00Z', editor: 'Customer Legal', summary: 'Redlined termination section.' },
        { id: 1, date: '2024-07-29T09:00:00Z', editor: 'Alex Johnson', summary: 'Initial contract created.' },
    ],
};

const InfoCard = ({ icon: Icon, title, value }: { icon: React.ElementType, title: string, value: string | number }) => (
    <div className="flex items-center gap-3">
        <Icon className="h-5 w-5 text-muted-foreground" />
        <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="font-semibold">{value}</p>
        </div>
    </div>
);

export function ContractAnalytics() {
    return (
        <Card className="bg-secondary">
            <CardHeader>
                <CardTitle>Contract Analytics</CardTitle>
                <CardDescription>Track engagement and version history for this contract.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                    <InfoCard icon={Eye} title="Total Views" value={mockAnalytics.views} />
                    <InfoCard icon={Calendar} title="Last Viewed" value={format(new Date(mockAnalytics.lastViewed), 'PPP p')} />
                    <InfoCard icon={Edit} title="Current Version" value={`v${mockAnalytics.versions.length}`} />
                    <InfoCard icon={FileText} title="Status" value="Sent" />
                </div>
                 <Separator className="my-4" />
                 <div>
                    <h4 className="font-semibold mb-2 flex items-center gap-2"><History className="h-4 w-4" /> Version History</h4>
                     <div className="space-y-2">
                        {mockAnalytics.versions.map((version) => (
                            <div key={version.id} className="text-xs p-2 rounded-md bg-background border">
                                <div className="flex justify-between items-center">
                                    <span className="font-semibold">v{version.id} by {version.editor}</span>
                                    <span className="text-muted-foreground">{format(new Date(version.date), 'MMM dd, yyyy')}</span>
                                </div>
                                <p className="text-muted-foreground">{version.summary}</p>
                            </div>
                        ))}
                    </div>
                 </div>
            </CardContent>
        </Card>
    );
}
