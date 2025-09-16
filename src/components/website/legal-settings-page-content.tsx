
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { LegalDocument } from '@/lib/types';
import { PlusCircle, Edit } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { LegalDocumentEditor } from '@/components/admin/legal-document-editor';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { Accessibility, Gavel } from 'lucide-react';
import { useRole } from '@/hooks/use-role';
import { getLegalDocs } from '@/lib/data/client-data';
import { updateLegalDoc, createLegalDoc } from '@/lib/data/client-data';
import { Skeleton } from '@/components/ui/skeleton';

const getVisibilityBadgeVariant = (visibility: LegalDocument['visibility']) => {
    switch (visibility) {
        case 'public': return 'default';
        case 'in-app': return 'secondary';
        case 'both': return 'outline';
        default: return 'outline';
    }
}

const getStatusBadgeVariant = (status: LegalDocument['status']) => {
    switch (status) {
        case 'Active': return 'default';
        case 'Draft': return 'secondary';
        default: return 'outline';
    }
}

function LegalPageSkeleton() {
  return (
    <div className="space-y-6 animate-pulse">
      <div className="flex items-center justify-between mb-6">
        <div>
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-4 w-96 mt-2" />
        </div>
        <Skeleton className="h-10 w-40" />
      </div>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-56" />
          <Skeleton className="h-4 w-80" />
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                      <Skeleton className="h-5 w-5" />
                      <div className="space-y-1">
                          <Skeleton className="h-5 w-40" />
                          <Skeleton className="h-4 w-48" />
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-9 w-24" />
                  </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export function LegalSettingsPageContent() {
  const [docs, setDocs] = React.useState<LegalDocument[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [selectedDoc, setSelectedDoc] = React.useState<LegalDocument | null>(null);
  const [isEditorOpen, setIsEditorOpen] = React.useState(false);
  const { setBreadcrumbs } = useBreadcrumbs();
  const { role, isReadOnly } = useRole();
  const canWrite = (role === 'Owner' || role === 'Admin') && !isReadOnly;

  const fetchDocs = React.useCallback(async () => {
    setIsLoading(true);
    const fetchedDocs = await getLegalDocs();
    setDocs(fetchedDocs);
    setIsLoading(false);
  }, []);

  React.useEffect(() => {
    setBreadcrumbs([
        { label: 'Settings', href: '/settings' },
        { label: 'Website CMS', href: '/settings/website' },
        { label: 'Legal', href: '/settings/website/legal' },
    ]);
    fetchDocs();
  }, [setBreadcrumbs, fetchDocs]);

  const handleEdit = (doc: LegalDocument) => {
    setSelectedDoc(doc);
    setIsEditorOpen(true);
  };
  
  const handleCreateNew = () => {
    setSelectedDoc(null);
    setIsEditorOpen(true);
  };
  
  const handleSave = async (updatedDoc: Omit<LegalDocument, 'id'> & { id?: string }) => {
    if (updatedDoc.id) {
        await updateLegalDoc(updatedDoc as LegalDocument);
    } else {
        await createLegalDoc(updatedDoc);
    }
    await fetchDocs();
    setIsEditorOpen(false);
    setSelectedDoc(null);
  };
  
  if (isLoading) {
      return <LegalPageSkeleton />;
  }
  
  if (role !== 'Owner' && role !== 'Admin') {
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

  if (isEditorOpen) {
    return (
        <LegalDocumentEditor 
            document={selectedDoc}
            onSave={handleSave}
            onCancel={() => setIsEditorOpen(false)}
        />
    )
  }
  
  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Legal Documents</h1>
            <p className="text-muted-foreground mt-1">
              Manage Terms of Service, Privacy Policies, and other legal documents.
            </p>
        </div>
        <Button onClick={handleCreateNew} disabled={!canWrite}>
            <PlusCircle className="mr-2 h-4 w-4" />
            Add New Document
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>All Legal Documents</CardTitle>
          <CardDescription>
            These documents can be displayed on the public website or within the application.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {docs.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between p-4" aria-label={`Legal document: ${doc.title}`}>
                    <div className="flex items-center gap-3">
                         {doc.title.toLowerCase().includes('accessibility') 
                            ? <Accessibility className="h-5 w-5 text-muted-foreground" /> 
                            : <Gavel className="h-5 w-5 text-muted-foreground" />
                        }
                        <div>
                            <p className="font-semibold">{doc.title}</p>
                            <p className="text-sm text-muted-foreground">Last Updated: {format(new Date(doc.lastUpdated), 'PPP')}</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-4">
                         <Badge variant={getVisibilityBadgeVariant(doc.visibility)} className="capitalize">
                            {doc.visibility}
                        </Badge>
                        <Badge variant={getStatusBadgeVariant(doc.status)}>
                            {doc.status}
                        </Badge>
                        <Button variant="outline" size="sm" onClick={() => handleEdit(doc)} disabled={!canWrite}>
                           <Edit className="mr-2 h-3 w-3" /> Edit
                        </Button>
                    </div>
                </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
