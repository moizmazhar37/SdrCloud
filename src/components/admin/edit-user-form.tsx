

'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import type { Customer } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useToast } from '@/hooks/use-toast';
import { Upload } from 'lucide-react';
import { useRole, UserRole } from '@/hooks/use-role';
import { checkPermission } from '@/lib/rbac';
import { updateUserProfile, UserProfile } from '@/lib/data';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { Skeleton } from '../ui/skeleton';

interface EditUserFormProps {
    initialUser: UserProfile;
    allCustomers: Customer[];
}

export function EditUserPageSkeleton() {
    return (
        <div className="space-y-6 animate-pulse">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <Skeleton className="h-8 w-64" />
                    <Skeleton className="h-4 w-96 mt-2" />
                </div>
                <Skeleton className="h-10 w-32" />
            </div>
             <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-6">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-32 w-full" />
                </div>
                <div className="lg:col-span-2">
                    <Skeleton className="h-48 w-full" />
                </div>
            </div>
        </div>
    )
}

export function EditUserForm({ initialUser, allCustomers }: EditUserFormProps) {
  const { toast } = useToast();
  const { role: currentUserRole, isReadOnly } = useRole();
  const router = useRouter();
  const { setBreadcrumbs } = useBreadcrumbs();
  const [user, setUser] = React.useState<UserProfile>(initialUser);

  React.useEffect(() => {
    setBreadcrumbs([
        { label: 'Settings', href: '/settings' },
        { label: 'Users', href: '/settings/users'},
        { label: initialUser.name, href: `/settings/users/${initialUser.id}`}
    ]);
  }, [initialUser, setBreadcrumbs]);

  const canEditUser = checkPermission(`/settings/users/${user.id}`, currentUserRole);
  const isTargetOwner = user.role === 'Owner';
  
  if (!canEditUser || (currentUserRole === 'Admin' && isTargetOwner)) {
     return (
          <Card>
              <CardHeader><CardTitle>Access Denied</CardTitle></CardHeader>
              <CardContent><p>You do not have permission to edit this user.</p></CardContent>
          </Card>
      )
  }

  const handleInputChange = (field: keyof UserProfile, value: string) => {
    setUser(prev => ({ ...prev, [field]: value } as UserProfile));
  }

  const handleSaveChanges = async () => {
    try {
        await updateUserProfile(user.id, user);
        toast({title: "Changes Saved"});
        router.push('/settings/users');
    } catch(e) {
        console.error("Failed to save changes", e);
        toast({variant: 'destructive', title: "Error", description: "Could not save changes."})
    }
  }
  
  const canEditRole = currentUserRole === 'Owner' || currentUserRole === 'Admin' || currentUserRole === 'Team Owner' || currentUserRole === 'Team Admin' || currentUserRole === 'Customer Admin';

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Edit User</h1>
          <p className="text-muted-foreground mt-1">Manage {user.name}'s details and role.</p>
        </div>
        <Button onClick={handleSaveChanges} disabled={isReadOnly}>Save Changes</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Contact Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                     <div className="flex flex-col items-center gap-4">
                        <Avatar className="h-24 w-24 border">
                            <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person" />
                            <AvatarFallback>{user.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                        </Avatar>
                        <Button variant="outline" size="sm" disabled={isReadOnly}>
                            <Upload className="mr-2 h-4 w-4" />
                            Change Picture
                        </Button>
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <Input id="name" value={user.name} onChange={(e) => handleInputChange('name', e.target.value)} disabled={isReadOnly} />
                    </div>
                     <div className="space-y-2">
                        <Label htmlFor="email">Email Address</Label>
                        <Input id="email" type="email" value={user.email} onChange={(e) => handleInputChange('email', e.target.value)} disabled={isReadOnly} />
                    </div>
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle>Role</CardTitle>
                </CardHeader>
                <CardContent>
                    <Select value={user.role} onValueChange={(value) => handleInputChange('role', value)} disabled={!canEditRole || isReadOnly || isTargetOwner}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Owner">Owner</SelectItem>
                          <SelectItem value="Admin">Admin</SelectItem>
                          <SelectItem value="Team Owner">Team Owner</SelectItem>
                          <SelectItem value="Team Admin">Team Admin</SelectItem>
                          <SelectItem value="Customer Admin">Customer Admin</SelectItem>
                          <SelectItem value="Customer User">Customer User</SelectItem>
                        </SelectContent>
                    </Select>
                </CardContent>
            </Card>
        </div>
        <div className="lg:col-span-2 space-y-6">
            <Card>
                <CardHeader>
                    <CardTitle>Customer Assignments</CardTitle>
                    <CardDescription>Customers this user has access to.</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">Customer assignment management coming soon.</p>
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
