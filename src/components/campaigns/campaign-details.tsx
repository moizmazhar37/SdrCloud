

'use client';

import * as React from 'react';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle2, Circle, Mail, MessageSquare, Phone, Video, FileText, Upload, Loader2, Trash2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import dynamic from 'next/dynamic';
import { Skeleton } from '@/components/ui/skeleton';
import { CampaignPerformanceSummary } from '@/components/campaigns/campaign-performance-summary';
import { CampaignAgentsTable } from '@/components/campaigns/campaign-agents-table';
import { CampaignDetailsSkeleton } from '@/components/campaigns/campaign-details-skeleton';
import { updateCampaign } from '@/lib/data';
import { uploadFile } from '@/lib/firebase/storage';
import type { Campaign, CampaignDocument, Agent } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';

const CampaignAnalytics = dynamic(() => import('@/components/campaigns/campaign-analytics'), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-[400px]" />,
});

type ConfigItemProps = {
    icon: LucideIcon;
    label: string;
    enabled: boolean;
};

const ConfigItem = ({ icon: Icon, label, enabled }: ConfigItemProps) => (
  <div className="flex items-center gap-3">
    <Icon className={`h-5 w-5 ${enabled ? 'text-primary' : 'text-muted-foreground'}`} />
    <span className={enabled ? 'font-semibold' : 'text-muted-foreground'}>{label}</span>
    {enabled ? (
      <CheckCircle2 className="h-4 w-4 text-green-500 ml-auto" />
    ) : (
      <Circle className="h-4 w-4 text-muted-foreground ml-auto" />
    )}
  </div>
);


export function CampaignDetails({ initialCampaign, initialAgents }: { initialCampaign: Campaign, initialAgents: Agent[] }) {
  const [campaign, setCampaign] = React.useState<Campaign>(initialCampaign);
  const [campaignAgents] = React.useState<Agent[]>(initialAgents);
  const [selectedAgentIds, setSelectedAgentIds] = React.useState<string[]>(initialAgents.map(a => a.id));
  const [isUploading, setIsUploading] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  React.useEffect(() => {
    setCampaign(initialCampaign);
  }, [initialCampaign]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || event.target.files.length === 0 || !campaign) {
      return;
    }

    const file = event.target.files[0];
    setIsUploading(true);
    toast({ title: 'Uploading document...', description: file.name });

    try {
      const filePath = `campaigns/${campaign.id}/documents/${file.name}`;
      const downloadURL = await uploadFile(file, filePath);

      const newDocument: CampaignDocument = { name: file.name, path: downloadURL };
      const updatedDocuments = [...(campaign.documents || []), newDocument];
      
      await updateCampaign(campaign.id, { documents: updatedDocuments });
      setCampaign(prev => prev ? { ...prev, documents: updatedDocuments } : null);

      toast({ title: 'Upload successful!', description: `${file.name} has been added to the campaign.` });
    } catch (error) {
      console.error("Upload failed:", error);
      toast({ variant: 'destructive', title: 'Upload failed', description: 'Could not upload the document.' });
    } finally {
      setIsUploading(false);
      // Reset file input
      if(fileInputRef.current) fileInputRef.current.value = '';
    }
  };
  
  const handleRemoveDocument = async (docToRemove: CampaignDocument) => {
    if (!campaign) return;

    const updatedDocuments = campaign.documents?.filter(doc => doc.path !== docToRemove.path);

    try {
      await updateCampaign(campaign.id, { documents: updatedDocuments });
      setCampaign(prev => prev ? { ...prev, documents: updatedDocuments } : null);
      toast({ title: 'Document removed', description: `${docToRemove.name} has been removed.` });
    } catch (error) {
      console.error("Failed to remove document:", error);
      toast({ variant: 'destructive', title: 'Error', description: 'Could not remove the document.' });
    }
  }

  if (!campaign) {
    return <CampaignDetailsSkeleton />;
  }
  
  const selectedAgentsPerformance = campaignAgents.filter(agent => selectedAgentIds.includes(agent.id));

  return (
    <div className="flex flex-col h-full">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">{campaign.name}</h1>
        <p className="text-muted-foreground mt-1">Goal: {campaign.goal}</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
            <CampaignPerformanceSummary />
            <CampaignAnalytics agentPerformance={selectedAgentsPerformance.length > 0 ? selectedAgentsPerformance : campaignAgents} />
            <CampaignAgentsTable 
              agents={campaignAgents} 
              selectedAgentIds={selectedAgentIds} 
              onSelectionChange={setSelectedAgentIds} 
            />
        </div>
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Campaign Configuration</CardTitle>
                    <CardDescription>Enabled channels and tools for this campaign.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Communication Channels</h4>
                        <div className="space-y-3">
                           <ConfigItem icon={Mail} label="Email" enabled={campaign.channels.email} />
                           <ConfigItem icon={MessageSquare} label="SMS" enabled={campaign.channels.sms} />
                           <ConfigItem icon={Phone} label="Voice" enabled={campaign.channels.voice} />
                        </div>
                    </div>
                     <div>
                        <h4 className="text-sm font-medium text-muted-foreground mb-2">Creative Tools</h4>
                         <div className="space-y-3">
                           <ConfigItem icon={Video} label="AI Video Generation" enabled={campaign.creativeTools.video} />
                           <ConfigItem icon={FileText} label="AI Landing Page" enabled={campaign.creativeTools.landingPage} />
                        </div>
                    </div>
                </CardContent>
            </Card>

             <Card>
                <CardHeader>
                    <CardTitle>Training Documents</CardTitle>
                    <CardDescription>Documents used to train the AI agents in this campaign.</CardDescription>
                </CardHeader>
                <CardContent>
                     <div className="space-y-2">
                        {(campaign.documents || []).map((doc) => (
                            <div key={`${doc.path}-${doc.name}`} className="flex items-center justify-between group">
                              <a href={doc.path} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm hover:text-primary transition-colors overflow-hidden">
                                  <FileText className="mr-2 h-4 w-4 flex-shrink-0" />
                                  <span className="truncate">{doc.name}</span>
                              </a>
                               <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                      <Button variant="ghost" size="icon" className="h-6 w-6 opacity-0 group-hover:opacity-100">
                                          <Trash2 className="h-4 w-4 text-destructive" />
                                      </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                      <AlertDialogHeader>
                                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                          <AlertDialogDescription>
                                              This will remove the document from the campaign's training data. This action cannot be undone.
                                          </AlertDialogDescription>
                                      </AlertDialogHeader>
                                      <AlertDialogFooter>
                                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                                          <AlertDialogAction onClick={() => handleRemoveDocument(doc)}>Remove</AlertDialogAction>
                                      </AlertDialogFooter>
                                  </AlertDialogContent>
                              </AlertDialog>
                            </div>
                        ))}
                         {(!campaign.documents || campaign.documents.length === 0) && (
                            <p className="text-sm text-muted-foreground text-center py-4">No documents uploaded.</p>
                         )}
                    </div>
                </CardContent>
                <CardFooter>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      className="hidden"
                      disabled={isUploading}
                    />
                    <Button variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()} disabled={isUploading}>
                        {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Upload className="mr-2 h-4 w-4" />}
                        {isUploading ? 'Uploading...' : 'Upload Document'}
                    </Button>
                </CardFooter>
            </Card>
        </div>
      </div>
    </div>
  );
}
