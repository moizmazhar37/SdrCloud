
'use client';

import * as React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UploadCloud, File, ArrowRight, ArrowLeft, CheckCircle, Database, Columns, Check, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { createProspect } from '@/lib/data';
import type { Prospect, Agent } from '@/lib/types';
import { getAgents } from '@/lib/data';

const steps = [
  { id: 'upload', name: 'Upload File', icon: UploadCloud },
  { id: 'map', name: 'Map Columns', icon: Columns },
  { id: 'review', name: 'Review & Import', icon: Check },
];

const requiredFields = ['name', 'email', 'company'];
const optionalFields = ['title', 'phone'];

// This function maps CSV row data to our application's field names based on user's mapping
const transformRow = (row: Record<string, string>, mapping: Record<string, string>): Partial<Prospect> => {
    const transformed: Partial<Prospect> = {};
    for (const csvHeader in mapping) {
        const appField = mapping[csvHeader] as keyof Prospect;
        if (appField && appField !== 'ignore' && row[csvHeader]) {
            transformed[appField] = row[csvHeader];
        }
    }
    return transformed;
};

// Simple CSV parser
const parseCSV = (text: string): { headers: string[], rows: Record<string, string>[] } => {
    const lines = text.trim().split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = lines.slice(1).map(line => {
        const values = line.split(',').map(v => v.trim());
        const rowObject: Record<string, string> = {};
        headers.forEach((header, index) => {
            rowObject[header] = values[index];
        });
        return rowObject;
    });
    return { headers, rows };
}


export default function ImportProspectsPage() {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [fileName, setFileName] = React.useState<string | null>(null);
  const [columnMapping, setColumnMapping] = React.useState<Record<string, string>>({});
  const [parsedData, setParsedData] = React.useState<{ headers: string[], rows: Record<string, string>[] } | null>(null);
  const [isImporting, setIsImporting] = React.useState(false);
  const [agents, setAgents] = React.useState<Agent[]>([]);

  const { toast } = useToast();
  const { setBreadcrumbs } = useBreadcrumbs();
  
  React.useEffect(() => {
    async function fetchAgents() {
        const fetchedAgents = await getAgents();
        setAgents(fetchedAgents);
    }
    fetchAgents();
  }, []);

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Prospects', href: '/prospects' },
      { label: 'Import', href: '/prospects/import' },
    ]);
  }, [setBreadcrumbs]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        const parsed = parseCSV(text);
        setParsedData(parsed);
        setFileName(file.name);
        toast({ title: "File Uploaded", description: `${file.name} is ready for mapping.` });
        setCurrentStep(1);
      };
      reader.onerror = () => {
        toast({ variant: 'destructive', title: "Error Reading File", description: "Could not read the selected file." });
      }
      reader.readAsText(file);
    }
  };

  const handleMappingChange = (csvHeader: string, prospectField: string) => {
    setColumnMapping(prev => ({ ...prev, [csvHeader]: prospectField }));
  }
  
  const isMappingComplete = () => {
    if (!parsedData) return false;
    const mappedValues = Object.values(columnMapping);
    return requiredFields.every(field => mappedValues.includes(field));
  };
  
  async function importProspects() {
    if (!reviewData || agents.length === 0) return;
    setIsImporting(true);
    
    // In a real app, you would associate this with a campaign selected by the user.
    // For now, we'll assign to the first agent's campaign.
    const defaultCampaignId = agents[0].campaignId;
    const agentForCampaign = agents.find(a => a.campaignId === defaultCampaignId);

    const prospectCreationPromises = reviewData.map(prospectData => {
        const newProspect: Omit<Prospect, 'id'> = {
            name: prospectData.name || 'N/A',
            email: prospectData.email || 'N/A',
            company: prospectData.company || 'N/A',
            title: prospectData.title || 'N/A',
            phone: prospectData.phone || '',
            campaignId: defaultCampaignId,
            status: 'New',
            score: 0,
            lastContacted: 'Never',
            avatarUrl: `https://placehold.co/100x100.png?text=${(prospectData.name || 'N').charAt(0)}`,
            interactionHistory: [],
            agentName: agentForCampaign ? agentForCampaign.name : 'Unassigned',
            engagementData: {
                emailOpenRate: 0,
                clickThroughRate: 0,
                smsResponseRate: 0,
                voiceCallDuration: 0,
                preferredChannel: 'email',
            }
        };
        return createProspect(newProspect);
    });

    try {
        await Promise.all(prospectCreationPromises);
        toast({
            title: "Import Complete",
            description: `${reviewData.length} prospects have been successfully imported.`
        });
        setCurrentStep(3); // Go to success step
    } catch(e) {
         toast({
            variant: 'destructive',
            title: "Import Failed",
            description: "There was an error importing your prospects. Please try again."
        });
    } finally {
        setIsImporting(false);
    }
  }

  const reviewData = parsedData?.rows.map(row => transformRow(row, columnMapping));
  const reviewHeaders = parsedData ? [...requiredFields, ...optionalFields.filter(field => reviewData?.some(row => (row as any)[field] && (row as any)[field] !== '-'))] : [];

  const renderStepContent = () => {
    switch (currentStep) {
      case 0: // Upload
        return (
          <div className="text-center space-y-4">
            <h2 className="text-2xl font-semibold">Upload your CSV file</h2>
            <p className="text-muted-foreground">Drag and drop your file here or click to browse.</p>
            <div className="relative border-2 border-dashed rounded-lg p-12 hover:border-primary transition-colors">
              <UploadCloud className="mx-auto h-12 w-12 text-muted-foreground" />
              <input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" accept=".csv" onChange={handleFileChange} />
            </div>
            <Button variant="outline" size="sm">Download CSV Template</Button>
          </div>
        );
      case 1: // Map Columns
        return (
          <div>
            <h2 className="text-2xl font-semibold mb-2">Map Columns to Prospect Fields</h2>
            <p className="text-muted-foreground mb-4">
              Match the columns from your file to the corresponding fields in SDRCloud.AI.
              <span className="font-bold text-destructive"> *</span> indicates a required field.
            </p>
            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Your CSV Column</TableHead>
                                <TableHead>SDRCloud.AI Field</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {parsedData?.headers.map(header => (
                                <TableRow key={header}>
                                    <TableCell className="font-mono">{header}</TableCell>
                                    <TableCell>
                                        <Select onValueChange={(value) => handleMappingChange(header, value)}>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a field..." />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="ignore" className="text-muted-foreground">Ignore this column</SelectItem>
                                                {requiredFields.map(field => <SelectItem key={field} value={field}>{field} <span className="text-destructive">*</span></SelectItem>)}
                                                {optionalFields.map(field => <SelectItem key={field} value={field}>{field}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
          </div>
        );
      case 2: // Review & Import
        return (
            <div>
                <h2 className="text-2xl font-semibold mb-2">Review Import</h2>
                <p className="text-muted-foreground mb-4">A preview of the first few rows. If everything looks correct, start the import.</p>
                <Card>
                    <ScrollArea className="h-96">
                    <CardContent className="p-0">
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    {reviewHeaders.map(f => <TableHead key={f}>{f}</TableHead>)}
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {reviewData?.slice(0, 10).map((row, index) => (
                                    <TableRow key={index}>
                                       {reviewHeaders.map(header => <TableCell key={header}>{(row as any)[header]}</TableCell>)}
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                    </ScrollArea>
                </Card>
            </div>
        );
        case 3: // Success
            return (
                 <motion.div 
                    className="text-center space-y-4 py-12"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                >
                    <CheckCircle className="mx-auto h-16 w-16 text-green-500" />
                    <h2 className="text-2xl font-semibold">Import Complete!</h2>
                    <p className="text-muted-foreground max-w-md mx-auto">Your prospects have been imported. You can now view them in the prospects list.</p>
                    <Button onClick={() => window.location.href = '/prospects'}>
                        Go to Prospects List
                    </Button>
                 </motion.div>
            )
      default:
        return null;
    }
  };

  return (
    <motion.div 
        className="space-y-8"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
    >
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Import Prospects</h1>
        <p className="text-muted-foreground mt-1">Add prospects to your campaigns by uploading a CSV file.</p>
      </div>
      
      {currentStep < 3 && (
        <ol className="flex items-center w-full">
            {steps.map((step, index) => (
            <li key={step.id} className="flex w-full items-center">
                <div className="flex items-center">
                    <div className={`flex items-center justify-center w-10 h-10 rounded-full ${index <= currentStep ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                        <step.icon className="w-5 h-5" />
                    </div>
                    <span className={`ml-4 font-medium ${index <= currentStep ? 'text-foreground' : 'text-muted-foreground'}`}>{step.name}</span>
                </div>
                {index < steps.length - 1 && <div className="flex-auto border-t-2 mx-4 transition-colors duration-500 ease-in-out"></div>}
            </li>
            ))}
        </ol>
      )}

      <motion.div
        key={currentStep}
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
      >
        {renderStepContent()}
      </motion.div>
      
      {currentStep < 3 && (
        <div className="flex justify-end gap-4">
            {currentStep > 0 && <Button variant="outline" onClick={() => setCurrentStep(currentStep - 1)}><ArrowLeft className="mr-2"/> Previous</Button>}
            {currentStep < 2 && <Button onClick={() => setCurrentStep(currentStep + 1)} disabled={!parsedData || !isMappingComplete()}>Next <ArrowRight className="ml-2"/></Button>}
            {currentStep === 2 && <Button onClick={importProspects} disabled={isImporting}>{isImporting && <Loader2 className="mr-2 animate-spin" />} Start Import</Button>}
        </div>
      )}
    </motion.div>
  );
}
