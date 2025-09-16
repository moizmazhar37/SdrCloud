
'use client';

import * as React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { MoreHorizontal, Trash2, Send, Pencil, UserCog, Loader2 } from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '../ui/dropdown-menu';
import { Avatar, AvatarImage, AvatarFallback } from '../ui/avatar';
import { useToast } from '@/hooks/use-toast';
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
} from '@/components/ui/alert-dialog';
import { useRole, UserRole } from '@/hooks/use-role';
import { deleteUser, UserProfile } from '@/lib/data';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { Customer } from '@/lib/types';

const getRoleBadgeVariant = (role: UserRole) => {
    switch (role) {
        case 'Owner':
        case 'Team Owner':
             return 'secondary';
        case 'Admin':
        case 'Team Admin':
            return 'secondary';
        default: return 'outline';
    }
}

const getInitials = (name: string) => {
    if (!name) return 'U';
    const names = name.split(' ');
    if (names.length > 1 && names[names.length - 1]) {
      return `${names[0][0]}${names[names.length - 1][0]}`;
    }
    return name.substring(0, 2);
};

export function AppUserManagement({ initialUsers }: { initialUsers: UserProfile[]}) {
  const { toast } = useToast();
  const [isImpersonating, setIsImpersonating] = React.useState(false);
  const { role: currentUserRole, setRole: impersonateRole, userProfile } = useRole();
  const router = useRouter();

  const handleDelete = async (userId: string) => {
    try {
        await deleteUser(userId);
        toast({ title: 'User Deleted', description: 'The user has been successfully removed.' });
        router.refresh();
    } catch(e: any) {
        toast({ variant: 'destructive', title: 'Error', description: e.message || 'Could not delete user.'})
    }
  };

  const handleImpersonate = async (member: UserProfile) => {
    if (!userProfile) return;
    setIsImpersonating(true);
    await impersonateRole(member);
    // The impersonation banner will now provide the primary feedback.
    // A toast is no longer necessary here.
  }

  const roleOrder: UserRole[] = ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin', 'Customer User'];

  const filteredUsers = React.useMemo(() => {
    if (currentUserRole === 'Owner' || currentUserRole === 'Admin' || currentUserRole === 'Team Owner' || currentUserRole === 'Team Admin') {
      return initialUsers;
    }
    if (currentUserRole === 'Customer Admin' && userProfile?.companyId) {
      // Strictly scope to the current admin's company
      return initialUsers.filter(u => u.companyId === userProfile.companyId);
    }
    return [];
  }, [initialUsers, currentUserRole, userProfile]);

  const groupedUsers = React.useMemo(() => {
    return filteredUsers.reduce((acc, user) => {
        (acc[user.role] = acc[user.role] || []).push(user);
        return acc;
    }, {} as Record<UserRole, UserProfile[]>);
  }, [filteredUsers]);


  return (
     <Card>
        {isImpersonating && (
            <div className="absolute inset-0 bg-background/80 flex flex-col items-center justify-center z-50">
                <Loader2 className="h-12 w-12 animate-spin text-primary" />
                <p className="mt-4 text-muted-foreground">Switching context...</p>
            </div>
        )}
        <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>A complete list of all users with access to the application.</CardDescription>
        </CardHeader>
        <CardContent>
            <Table>
                <TableHeader>
                    <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {roleOrder.map(role => {
                        const roleUsers = groupedUsers[role];
                        if (!roleUsers || roleUsers.length === 0) return null;

                        return (
                            <React.Fragment key={role}>
                                {roleUsers.map((user) => {
                                    if (!userProfile) return null;

                                    const isSelf = user.id === userProfile.id;
                                    const isTargetOwner = user.role === 'Owner';
                                    const canModify = currentUserRole === 'Owner' && !isTargetOwner && !isSelf;
                                    const isAdminEditingNonOwner = currentUserRole === 'Admin' && !isTargetOwner && !isSelf;
                                    const isTeamAdminEditing = (currentUserRole === 'Team Admin' || currentUserRole === 'Team Owner') && ['Customer Admin', 'Customer User'].includes(user.role) && !isSelf;
                                    const isCustomerAdminEditing = currentUserRole === 'Customer Admin' && user.role === 'Customer User' && !isSelf;

                                    let canImpersonate = false;
                                    if (!isSelf && user.role !== 'Owner') {
                                        if (currentUserRole === 'Owner') canImpersonate = true;
                                        if (currentUserRole === 'Admin' && user.role !== 'Owner') canImpersonate = true;
                                        if ((currentUserRole === 'Team Owner' || currentUserRole === 'Team Admin') && (user.role === 'Customer Admin' || user.role === 'Customer User')) {
                                            canImpersonate = true;
                                        }
                                    }
                                    
                                    return (
                                    <TableRow key={user.id}>
                                        <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Avatar className="h-9 w-9">
                                            <AvatarImage src={user.avatarUrl} alt={user.name} data-ai-hint="person" />
                                            <AvatarFallback>{getInitials(user.name)}</AvatarFallback>
                                            </Avatar>
                                            <span className="font-medium">{user.name}</span>
                                        </div>
                                        </TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell><Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge></TableCell>
                                        <TableCell className="text-right">
                                        <AlertDialog>
                                            <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon" disabled={!canModify && !isAdminEditingNonOwner && !canImpersonate && !isTeamAdminEditing && !isCustomerAdminEditing}>
                                                    <MoreHorizontal />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                {(canModify || isAdminEditingNonOwner || isTeamAdminEditing || isCustomerAdminEditing) &&
                                                    <DropdownMenuItem asChild>
                                                        <Link href={`/settings/users/${user.id}`}><Pencil className="mr-2 h-4 w-4"/>Edit</Link>
                                                    </DropdownMenuItem>
                                                }
                                                {canImpersonate && (
                                                    <DropdownMenuItem onClick={() => handleImpersonate(user)}>
                                                        <UserCog className="mr-2 h-4 w-4" /> Impersonate User
                                                    </DropdownMenuItem>
                                                )}
                                                {(canModify || isAdminEditingNonOwner || isTeamAdminEditing || isCustomerAdminEditing) &&
                                                    <AlertDialogTrigger asChild>
                                                    <DropdownMenuItem className="text-destructive" onSelect={(e) => e.preventDefault()} disabled={isTargetOwner}><Trash2 className="mr-2 h-4 w-4" />Delete</DropdownMenuItem>
                                                    </AlertDialogTrigger>
                                                }
                                            </DropdownMenuContent>
                                            </DropdownMenu>
                                            <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                This will permanently delete the user <span className="font-semibold">{user.name}</span>. This action cannot be undone.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(user.id)}>Confirm Delete</AlertDialogAction>
                                            </AlertDialogFooter>
                                            </AlertDialogContent>
                                        </AlertDialog>
                                        </TableCell>
                                    </TableRow>
                                    )
                                })}
                            </React.Fragment>
                        );
                    })}
                </TableBody>
            </Table>
        </CardContent>
    </Card>
  );
}
