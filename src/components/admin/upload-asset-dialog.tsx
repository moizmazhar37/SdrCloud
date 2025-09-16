

'use client';

import * as React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, X, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface UploadAssetDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onUpload: (file: File, onProgress: (progress: number) => void) => Promise<boolean>;
}

export function UploadAssetDialog({ isOpen, onOpenChange, onUpload }: UploadAssetDialogProps) {
  const [file, setFile] = React.useState<File | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);
  const [uploadProgress, setUploadProgress] = React.useState(0);
  const [error, setError] = React.useState<string | null>(null);

  const onDrop = React.useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles && acceptedFiles.length > 0) {
      setFile(acceptedFiles[0]);
      setError(null);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, multiple: false, disabled: isUploading });
  
  const resetState = React.useCallback(() => {
    setFile(null);
    setIsUploading(false);
    setUploadProgress(0);
    setError(null);
  }, []);

  const handleUpload = async () => {
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(0);
    setError(null);
    
    const success = await onUpload(file, setUploadProgress);
    
    if (success) {
        // Delay closing to show completion
        setTimeout(() => {
            onOpenChange(false);
            resetState();
        }, 500);
    } else {
        setError("Upload failed. Please check the console for details and ensure your Firebase Storage rules and CORS policy are configured correctly.");
        setIsUploading(false);
    }
  };
  
  const handleClose = (open: boolean) => {
    if (!open) {
      resetState();
    }
    onOpenChange(open);
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Upload New Asset</DialogTitle>
          <DialogDescription>
            Drag and drop your file below or click to browse.
          </DialogDescription>
        </DialogHeader>
        <div
          {...getRootProps()}
          className={`mt-4 border-2 border-dashed rounded-lg p-12 text-center transition-colors ${
            isDragActive ? 'border-primary bg-primary/10' : 'hover:border-primary/50'
          } ${isUploading ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'}`}
        >
          <input {...getInputProps()} />
          {file && !isUploading ? (
            <div className="flex flex-col items-center gap-2">
              <p>Selected file: <strong>{file.name}</strong></p>
              <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setFile(null); }}>
                <X className="mr-2 h-4 w-4" /> Clear
              </Button>
            </div>
          ) : isUploading ? (
             <div className="flex flex-col items-center gap-2 w-full">
                <p className="font-semibold">Uploading {file?.name}...</p>
                <Progress value={uploadProgress} className="w-full mt-2" />
                <p className="text-sm text-muted-foreground">{Math.round(uploadProgress)}%</p>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2 text-muted-foreground">
              <UploadCloud className="h-12 w-12" />
              <p>
                {isDragActive
                  ? 'Drop the file here ...'
                  : "Drag 'n' drop a file here, or click to select a file"}
              </p>
            </div>
          )}
        </div>
        {error && (
            <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle>Upload Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
            </Alert>
        )}
        <div className="mt-6 flex justify-end gap-2">
            <Button variant="outline" onClick={() => handleClose(false)} disabled={isUploading}>Cancel</Button>
            <Button onClick={handleUpload} disabled={!file || isUploading}>
                {isUploading ? 'Uploading...' : 'Upload and Add to Library'}
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
