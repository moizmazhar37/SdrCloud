

'use client';

import type { Asset } from '@/lib/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Image as ImageIcon, Video, FileText, MoreVertical, Trash2, Copy, Download } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';


interface AssetCardProps {
    asset: Asset;
    onDelete: (assetId: string) => void;
}

const formatBytes = (bytes: number, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
}


const AssetThumbnail = ({ asset }: { asset: Asset }) => {
    const commonClasses = "w-full h-32 object-cover"
    switch(asset.type) {
        case 'image':
            return <img src={asset.url} alt={asset.name} className={commonClasses} />;
        case 'video':
            return <div className="w-full h-32 bg-secondary flex items-center justify-center"><Video className="h-12 w-12 text-muted-foreground" /></div>;
        case 'document':
             return <div className="w-full h-32 bg-secondary flex items-center justify-center"><FileText className="h-12 w-12 text-muted-foreground" /></div>;
        default:
            return <div className="w-full h-32 bg-secondary flex items-center justify-center"><ImageIcon className="h-12 w-12 text-muted-foreground" /></div>;
    }
}

export function AssetCard({ asset, onDelete }: AssetCardProps) {
    const { toast } = useToast();

    const handleCopyUrl = () => {
        navigator.clipboard.writeText(asset.url);
        toast({ title: 'URL Copied!', description: 'The asset URL has been copied to your clipboard.' });
    };

    return (
        <Card className="overflow-hidden group relative">
            <AssetThumbnail asset={asset} />
            <div className="absolute top-2 right-2">
                 <AlertDialog>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="secondary" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity">
                                <MoreVertical className="h-4 w-4" />
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={handleCopyUrl}><Copy className="mr-2 h-4 w-4" /> Copy URL</DropdownMenuItem>
                            <DropdownMenuItem asChild><a href={asset.url} download target="_blank" rel="noopener noreferrer"><Download className="mr-2 h-4 w-4" /> Download</a></DropdownMenuItem>
                             <AlertDialogTrigger asChild>
                                <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()}>
                                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                    </DropdownMenu>
                     <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                            <AlertDialogDescription>
                                This will permanently delete the asset "{asset.name}". This action cannot be undone.
                            </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => onDelete(asset.id)}>Confirm Delete</AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            </div>
            <CardFooter className="p-3">
                <div>
                    <p className="text-sm font-medium truncate" title={asset.name}>{asset.name}</p>
                    <p className="text-xs text-muted-foreground">{formatBytes(asset.size)} - {format(new Date(asset.createdAt), 'P')}</p>
                </div>
            </CardFooter>
        </Card>
    )
}
