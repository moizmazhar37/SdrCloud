

'use client';

import * as React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Trash2, Upload, RefreshCw, Loader2 } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChangedHelper } from '@/lib/firebase/auth';
import type { User } from 'firebase/auth';
import { uploadFile } from '@/lib/firebase/storage';
import { Skeleton } from '@/components/ui/skeleton';
import { useRole } from '@/hooks/use-role';
import { obscureEmail } from '@/lib/utils';

const GoogleIcon = () => (
    <svg className="mr-2 h-4 w-4" viewBox="0 0 48 48">
        <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
        <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6C42.84 36.63 47 31.1 47 24.55z"></path>
        <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
        <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
        <path fill="none" d="M0 0h48v48H0z"></path>
    </svg>
);

const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1 && names[names.length - 1]) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return name.substring(0, 2);
};

function ProfilePageSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="mb-6">
                <Skeleton className="h-8 w-64" />
                <Skeleton className="h-4 w-96 mt-2" />
            </div>
            <Card>
                <CardContent className="pt-6 space-y-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-1 flex flex-col items-center gap-4 text-center md:border-r md:pr-8">
                             <Skeleton className="h-6 w-24 mb-2" />
                             <Skeleton className="h-24 w-24 rounded-full" />
                             <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
                                <Skeleton className="h-9 w-full" />
                                <Skeleton className="h-9 w-full" />
                                <Skeleton className="h-9 w-full col-span-2" />
                             </div>
                        </div>
                        <div className="md:col-span-2 grid sm:grid-cols-2 gap-4 h-fit">
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <Skeleton className="h-16 w-full" />
                            <div className="sm:col-span-2 flex justify-end">
                                <Skeleton className="h-10 w-32" />
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <Skeleton className="h-6 w-48" />
                    <Skeleton className="h-4 w-80" />
                </CardHeader>
                 <CardContent>
                    <Skeleton className="h-16 w-64" />
                 </CardContent>
            </Card>
        </div>
    )
}

export default function ProfilePage() {
    const { setBreadcrumbs } = useBreadcrumbs();
    const { toast } = useToast();
    const { userProfile, updateProfile, isLoading, isReadOnly } = useRole();
    
    const [user, setUser] = React.useState<User | null>(null);
    const [name, setName] = React.useState('');
    
    const [isUploading, setIsUploading] = React.useState(false);
    const [isSaving, setIsSaving] = React.useState(false);
    
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        setBreadcrumbs([{ label: 'Profile', href: '/profile' }]);
        
        const unsubscribe = onAuthStateChangedHelper((fbUser) => {
            if (fbUser) {
                setUser(fbUser);
            }
        });
        return () => unsubscribe();
    }, [setBreadcrumbs]);

    React.useEffect(() => {
        if (userProfile) {
            setName(userProfile.name);
        }
    }, [userProfile]);


    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0] && user) {
            const file = event.target.files[0];
            setIsUploading(true);
            try {
                const filePath = `profile-pictures/${user.uid}/${file.name}`;
                const downloadURL = await uploadFile(file, filePath);
                await updateProfile({ avatarUrl: downloadURL });
                toast({ title: 'Success', description: 'Profile picture updated.' });
            } catch (error) {
                console.error(error);
                toast({ title: 'Error', description: 'Failed to upload image.', variant: 'destructive' });
            } finally {
                setIsUploading(false);
            }
        }
    }

    const handleRemoveImage = async () => {
        if (user) {
            try {
                await updateProfile({ avatarUrl: '' });
                toast({ title: 'Success', description: 'Profile picture removed.' });
            } catch (error) {
                console.error(error);
                toast({ title: 'Error', description: 'Failed to remove image.', variant: 'destructive' });
            }
        }
    }

    const handleSyncGooglePhoto = async () => {
        if (user && user.photoURL) {
            try {
                await updateProfile({ avatarUrl: user.photoURL });
                toast({ title: 'Success', description: 'Profile picture synced from Google.' });
            } catch (error) {
                console.error(error);
                toast({ title: 'Error', description: 'Failed to sync Google photo.', variant: 'destructive' });
            }
        } else {
            toast({ title: 'No Photo Found', description: 'No profile picture found in your Google account.', variant: 'destructive' });
        }
    }
    
    const handleSaveChanges = async () => {
        if (userProfile && name !== userProfile.name) {
            setIsSaving(true);
            try {
                await updateProfile({ name });
                toast({ title: 'Success', description: 'Profile updated successfully.' });
            } catch (error) {
                 toast({ title: 'Error', description: 'Failed to update profile.', variant: 'destructive' });
            } finally {
                setIsSaving(false);
            }
        }
    }

    if (isLoading) {
        return <ProfilePageSkeleton />;
    }

    if (!userProfile) {
        return <p>Please log in to view your profile.</p>;
    }

    const isEditingDisabled = isReadOnly;

    return (
        <div className="flex flex-col w-full space-y-6">
            <div className="mb-6">
                <h1 className="text-3xl font-bold tracking-tight">Your Profile</h1>
                <p className="text-muted-foreground mt-1">
                {isEditingDisabled ? `You are viewing the profile of ${userProfile.name}.` : 'Manage your name, email, and personal settings.'}
                </p>
            </div>
            
            <Card>
                <CardContent className="pt-6 space-y-8">
                   <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-1 flex flex-col items-center gap-4 text-center md:border-r md:pr-8">
                            <Label className="w-full text-center">Profile Picture</Label>
                            <Avatar className="h-24 w-24 border-4 border-background shadow-md">
                                {userProfile.avatarUrl && <AvatarImage src={userProfile.avatarUrl} alt={userProfile.name} data-ai-hint="person" />}
                                <AvatarFallback className="text-3xl">{getInitials(userProfile.name)}</AvatarFallback>
                            </Avatar>
                            <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
                                 <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()} disabled={isUploading || isEditingDisabled}>
                                    {isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <Upload className="mr-2 h-4 w-4" />}
                                     Upload
                                </Button>
                                <Input ref={fileInputRef} id="picture" type="file" className="hidden" onChange={handleFileChange} accept="image/*" disabled={isEditingDisabled} />
                                
                                <Button variant="outline" size="sm" onClick={handleSyncGooglePhoto} disabled={isEditingDisabled}>
                                    <GoogleIcon /> Sync
                                </Button>

                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="outline" size="sm" className="col-span-2 text-destructive hover:bg-destructive/10 hover:text-destructive" disabled={!userProfile.avatarUrl || isEditingDisabled}>
                                            <Trash2 className="mr-2 h-4 w-4" /> Remove Photo
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action will remove your profile picture and revert to your initials. This cannot be undone.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={handleRemoveImage}>Confirm</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </div>
                        </div>
                        <div className="md:col-span-2 grid sm:grid-cols-2 gap-4 h-fit">
                            <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input id="name" value={name} onChange={e => setName(e.target.value)} disabled={isEditingDisabled} />
                            </div>
                            <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" value={obscureEmail(userProfile.email)} readOnly disabled />
                            </div>
                            <div className="space-y-2">
                            <Label htmlFor="password">New Password</Label>
                            <Input id="password" type="password" placeholder="••••••••" disabled />
                            </div>
                            <div className="space-y-2">
                            <Label htmlFor="confirm-password">Confirm Password</Label>
                            <Input id="confirm-password" type="password" placeholder="••••••••" disabled />
                            </div>
                            <div className="sm:col-span-2 flex justify-end">
                                <Button onClick={handleSaveChanges} disabled={isSaving || name === userProfile.name || isEditingDisabled}>
                                    {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Update Profile
                                </Button>
                            </div>
                        </div>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Connected Accounts</CardTitle>
                    <CardDescription>
                        Link your Google account to enable faster sign-in and integration features.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="flex items-center gap-4 p-4 border rounded-md">
                        <GoogleIcon />
                        <div>
                            <p className="font-semibold">Google</p>
                            <p className="text-sm text-muted-foreground">{obscureEmail(userProfile.email)}</p>
                        </div>
                        <Button variant="outline" className="ml-auto" disabled>
                            <RefreshCw className="mr-2 h-4 w-4" />
                            Reconnect
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
