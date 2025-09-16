
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { PlusCircle } from 'lucide-react';
import type { Customer } from '@/lib/types';
import { useRole, UserRole } from '@/hooks/use-role';
import { useToast } from '@/hooks/use-toast';
import { createUser, getUsers } from '@/lib/data';
import { useRouter } from 'next/navigation';

const addUserSchema = z.object({
  name: z.string().min(2, { message: 'Full name is required.' }),
  email: z.string().email({ message: 'A valid email is required.' }),
  role: z.enum(['Admin', 'Team Owner', 'Team Admin', 'Customer Admin', 'Customer User', 'Owner']),
  companyId: z.string().optional(),
});

type AddUserFormValues = z.infer<typeof addUserSchema>;

type AddUserDialogProps = {
  allCustomers: Customer[];
};

export function AddUserDialog({ allCustomers }: AddUserDialogProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const { role: currentUserRole, userProfile } = useRole();
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<AddUserFormValues>({
    resolver: zodResolver(addUserSchema),
    defaultValues: {
      name: '',
      email: '',
      role: 'Customer User',
      companyId: userProfile?.companyId || '',
    },
  });

  const onSubmit = async (values: AddUserFormValues) => {
    let companyInfo: { companyId?: string, companyName?: string } = {};
    if (values.role === 'Customer Admin' || values.role === 'Customer User') {
      const selectedCustomer = allCustomers.find(c => c.id === values.companyId);
      if (!selectedCustomer) {
        toast({ variant: 'destructive', title: 'Error', description: 'A customer must be selected for this role.' });
        return;
      }
      companyInfo = {
          companyId: selectedCustomer?.id,
          companyName: selectedCustomer?.name,
      }
    }
    
    const newUser = {
        name: values.name,
        email: values.email,
        role: values.role,
        ...companyInfo,
    }
    
    try {
        await createUser(newUser);
        toast({ title: 'User Invited', description: `${values.name} has been invited to join.` });
        setIsOpen(false);
        form.reset();
        router.refresh(); // Refresh the page to show the new user
    } catch(e) {
        console.error(e);
        toast({ variant: 'destructive', title: 'Error', description: 'Could not create the user.' });
    }
  };

  const isOwner = currentUserRole === 'Owner';
  const isAdmin = currentUserRole === 'Admin';
  const isTeamAdmin = currentUserRole === 'Team Admin' || currentUserRole === 'Team Owner';
  const isCustomerAdmin = currentUserRole === 'Customer Admin';

  const availableRoles: {value: UserRole, label: string}[] = [];

    if (isCustomerAdmin) {
        availableRoles.push({ value: 'Customer User', label: 'Customer User' });
    } else {
        availableRoles.push({ value: 'Customer User', label: 'Customer User' });
        availableRoles.push({ value: 'Customer Admin', label: 'Customer Admin' });
    }

    if (isTeamAdmin || isAdmin || isOwner) {
        availableRoles.push({ value: 'Team Admin', label: 'Team Admin' });
        availableRoles.push({ value: 'Team Owner', label: 'Team Owner' });
    }
  
    if (isAdmin || isOwner) {
        availableRoles.unshift({ value: 'Admin', label: 'Admin' });
    }
   if (isOwner) {
    availableRoles.unshift({ value: 'Owner', label: 'Owner' });
  }

  const selectedRole = form.watch('role');
  const showCustomerSelect = ['Customer Admin', 'Customer User'].includes(selectedRole) && (isOwner || isAdmin || isTeamAdmin);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" /> Add User
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>
            Fill out the details below to invite a new user to your team.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., John Doe" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="john.doe@company.com" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Role</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a role" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {availableRoles.map(role => (
                        <SelectItem key={role.value} value={role.value}>{role.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {showCustomerSelect && (
                 <FormField
                    control={form.control}
                    name="companyId"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>Assign to Customer</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select a customer" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {allCustomers.map(customer => (
                                <SelectItem key={customer.id} value={customer.id}>{customer.name}</SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                />
            )}
             <DialogFooter>
                <Button type="submit">Send Invite</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
