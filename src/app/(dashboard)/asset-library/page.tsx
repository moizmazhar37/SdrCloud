

'use client';

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useRole } from '@/hooks/use-role';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { checkPermission } from '@/lib/rbac';
import { getAssets, deleteAsset, addAsset, uploadFile } from '@/lib/data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { PlusCircle, Search, LayoutGrid, List } from 'lucide-react';
import { AssetCard } from '@/components/admin/asset-card';
import { AssetLibrarySkeleton } from '@/components/admin/asset-library-skeleton';
import { UploadAssetDialog } from '@/components/admin/upload-asset-dialog';
import type { Asset } from '@/lib/types';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function AssetLibraryPage() {
    const { role, isLoading: isRoleLoading } = useRole();
    const router = useRouter();
    const { toast } = useToast();

    const [assets, setAssets] = React.useState<Asset[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [searchTerm, setSearchTerm] = React.useState('');
    const [filter, setFilter] = React.useState<'all' | 'image' | 'video' | 'document'>('all');
    const [isUploadDialogOpen, setIsUploadDialogOpen] = React.useState(false);
    
    const hasPermission = checkPermission('/asset-library', role);

    const fetchAssets = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const fetchedAssets = await getAssets();
            setAssets(fetchedAssets);
        } catch (error) {
            console.error("Failed to fetch assets:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'Could not fetch assets.'});
        } finally {
            setIsLoading(false);
        }
    }, [toast]);
    
    React.useEffect(() => {
        if (!isRoleLoading && !hasPermission) {
            router.replace('/dashboard');
        } else if (hasPermission) {
            fetchAssets();
        }
    }, [isRoleLoading, hasPermission, router, fetchAssets]);

    const handleUpload = async (file: File, onProgress: (progress: number) => void) => {
        try {
            const filePath = `assets/${Date.now()}-${file.name}`;
            const downloadURL = await uploadFile(file, filePath, onProgress);
            
            let fileType: Asset['type'] = 'other';
            if (file.type.startsWith('image/')) fileType = 'image';
            else if (file.type.startsWith('video/')) fileType = 'video';
            else if (file.type === 'application/pdf') fileType = 'document';

            const newAsset: Omit<Asset, 'id' | 'createdAt'> = {
                name: file.name,
                url: downloadURL,
                size: file.size,
                type: fileType,
            }
            
            // Note: Firebase Storage doesn't have a simple 'add' like firestore,
            // the upload IS the add. We refetch to get the latest metadata.
            await fetchAssets();
            toast({ title: 'Upload successful!', description: `${file.name} has been added to the library.` });
            return true; // Indicate success
        } catch (error) {
            console.error("Upload failed in page", error);
            toast({ variant: 'destructive', title: 'Upload failed', description: 'Could not upload the asset.' });
            return false; // Indicate failure
        }
    };

    const handleDelete = async (assetId: string) => {
        try {
            await deleteAsset(assetId);
            await fetchAssets();
            toast({ title: 'Asset Deleted', description: 'The asset has been removed from the library.' });
        } catch(e) {
            toast({ variant: 'destructive', title: 'Error', description: 'Could not delete the asset.' });
        }
    };
    
    const filteredAssets = assets
        .filter(asset => asset.name.toLowerCase().includes(searchTerm.toLowerCase()))
        .filter(asset => filter === 'all' || asset.type === filter);

    if (isLoading || isRoleLoading) {
        return <AssetLibrarySkeleton />;
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Asset Library</h1>
                    <p className="text-muted-foreground mt-1">Manage your shared assets for campaigns and content.</p>
                </div>
                <Button onClick={() => setIsUploadDialogOpen(true)}>
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Upload Asset
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <div className="flex items-center justify-between gap-4">
                        <div className="relative flex-grow">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name or tag..."
                                className="pl-10"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                         <Tabs defaultValue="all" onValueChange={(value) => setFilter(value as any)}>
                            <TabsList>
                                <TabsTrigger value="all">All</TabsTrigger>
                                <TabsTrigger value="image">Image</TabsTrigger>
                                <TabsTrigger value="video">Video</TabsTrigger>
                                <TabsTrigger value="document">Document</TabsTrigger>
                            </TabsList>
                        </Tabs>
                    </div>
                </CardHeader>
                <CardContent>
                    {filteredAssets.length > 0 ? (
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                            {filteredAssets.map(asset => (
                                <AssetCard key={asset.id} asset={asset} onDelete={handleDelete} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-16 text-muted-foreground">
                            <p>No assets found.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
            <UploadAssetDialog 
              isOpen={isUploadDialogOpen} 
              onOpenChange={setIsUploadDialogOpen} 
              onUpload={handleUpload}
            />
        </div>
    )
}
