
import { getStorage, ref, uploadBytesResumable, getDownloadURL, listAll, getMetadata, deleteObject } from "firebase/storage";
import { storage } from './client';
import type { Asset } from '@/lib/types';

export const uploadFile = async (file: File, path: string, onProgress?: (progress: number) => void): Promise<string> => {
  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on('state_changed', 
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        onProgress?.(progress);
      }, 
      (error) => {
        console.error("Firebase Storage Error:", error);
        switch (error.code) {
          case 'storage/unauthorized':
            reject(new Error("Permission denied. Check your Firebase Storage security rules."));
            break;
          case 'storage/canceled':
            reject(new Error("Upload canceled."));
            break;
          case 'storage/unknown':
          default:
            reject(new Error("An unknown error occurred during upload. Check the browser console for details."));
            break;
        }
      }, 
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
          resolve(downloadURL);
        } catch (error) {
           reject(error);
        }
      }
    );
  });
};

export const listFiles = async (path: string): Promise<Asset[]> => {
    const listRef = ref(storage, path);
    const res = await listAll(listRef);
    
    const assets: Asset[] = await Promise.all(
        res.items.map(async (itemRef) => {
            const [metadata, url] = await Promise.all([
                getMetadata(itemRef),
                getDownloadURL(itemRef)
            ]);
            
            let fileType: Asset['type'] = 'other';
            const contentType = metadata.contentType || '';
            if (contentType.startsWith('image/')) fileType = 'image';
            else if (contentType.startsWith('video/')) fileType = 'video';
            else if (contentType === 'application/pdf') fileType = 'document';

            return {
                id: itemRef.fullPath,
                name: metadata.name,
                url: url,
                size: metadata.size,
                type: fileType,
                createdAt: metadata.timeCreated,
            };
        })
    );
    
    // Sort by most recently created
    return assets.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
};

export const deleteFile = async (path: string): Promise<void> => {
    const desertRef = ref(storage, path);
    await deleteObject(desertRef);
};
