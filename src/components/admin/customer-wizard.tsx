
'use client';

import * as React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { AnimatePresence, motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { ArrowLeft, ArrowRight, Check as CheckIcon, Building, User, FileText, CheckCircle } from 'lucide-react';
import { Calendar } from '../ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';
import { Calendar as CalendarIcon } from 'lucide-react';
import { format, addMonths } from 'date-fns';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Badge } from '../ui/badge';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import { createCustomer, createUser } from '@/lib/data';
import type { Customer, UserProfile } from '@/lib/types';
import { useRole } from '@/hooks/use-role';

const customerSchema = z.object({
  // Step 1: Company Info
  companyName: z.string().min(2, 'Company name is required.'),
  companyPhone: z.string().min(10, 'A valid phone number is required.'),
  streetAddress: z.string().min(3, 'Street address is required.'),
  city: z.string().min(2, 'City is required.'),
  state: z.string().min(2, 'State is required.'),
  zipCode: z.string().min(3, 'Zip code is required.'),
  country: z.string().min(2, 'Country is required.'),

  // Step 2: Primary User
  primaryUserFirstName: z.string().min(2, 'First name is required.'),
  primaryUserLastName: z.string().min(2, 'Last name is required.'),
  primaryUserPhone: z.string().min(10, 'A valid phone number is required.'),
  primaryUserEmail: z.string().email('A valid email is required.'),

  // Step 3: Plan & Contract
  plan: z.enum(['SMB', 'Mid-Market', 'Enterprise']),
  userCount: z.number().min(1),
  monthlyCredits: z.number().min(1000),
  contractDate: z.date(),
  contractTerm: z.enum(['6 Months', '12 Months', '24 Months']),
  billingCycle: z.enum(['monthly', 'annual']).default('monthly'),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

const steps = [
  { id: 'company', name: 'Company Information', icon: Building, fields: ['companyName', 'companyPhone', 'streetAddress', 'city', 'state', 'zipCode', 'country'] },
  { id: 'user', name: 'Primary User', icon: User, fields: ['primaryUserFirstName', 'primaryUserLastName', 'primaryUserPhone', 'primaryUserEmail'] },
  { id: 'contract', name: 'Plan & Contract', icon: FileText, fields: ['plan', 'userCount', 'monthlyCredits', 'contractDate', 'contractTerm', 'billingCycle'] },
  { id: 'review', name: 'Review & Create', icon: CheckCircle },
];

const getCreditsForPlan = (userCount: number): [number, 'SMB' | 'Mid-Market' | 'Enterprise'] => {
    if (userCount < 10) {
        return [userCount * 2000, 'SMB'];
    } else if (userCount >= 10 && userCount < 40) {
        return [userCount * 2500, 'Mid-Market'];
    } else {
        return [userCount * 3000, 'Enterprise'];
    }
};

const getUsersForCredits = (credits: number): [number, 'SMB' | 'Mid-Market' | 'Enterprise'] => {
    if (credits < 25000) { // 10 users * 2500
        return [Math.round(credits / 2000), 'SMB'];
    } else if (credits >= 25000 && credits < 120000) { // 40 users * 3000
        return [Math.round(credits / 2500), 'Mid-Market'];
    } else {
        return [Math.round(credits / 3000), 'Enterprise'];
    }
};

const calculatePrice = (userCount: number, plan: 'SMB' | 'Mid-Market' | 'Enterprise', isAnnual: boolean): { monthly: number, annual: number } => {
    let pricePerAgent = 0;
    switch (plan) {
        case 'SMB': pricePerAgent = 995; break;
        case 'Mid-Market': pricePerAgent = 895; break;
        case 'Enterprise': pricePerAgent = 795; break;
    }
    const annualPrice = userCount * pricePerAgent * 10; // 2 months free
    const effectiveMonthly = isAnnual ? annualPrice / 12 : userCount * pricePerAgent;

    return { monthly: effectiveMonthly, annual: annualPrice };
};

export function CustomerWizard() {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [previousStep, setPreviousStep] = React.useState(0);
  const { toast } = useToast();
  const router = useRouter();
  const { setBreadcrumbs } = useBreadcrumbs();
  const { userProfile } = useRole();

  React.useEffect(() => {
    setBreadcrumbs([
      { label: 'Accounts', href: '/accounts' },
      { label: 'New', href: '/accounts/new' },
    ]);
  }, [setBreadcrumbs]);

  const form = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      companyName: '',
      companyPhone: '',
      streetAddress: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      primaryUserFirstName: '',
      primaryUserLastName: '',
      primaryUserPhone: '',
      primaryUserEmail: '',
      plan: 'Mid-Market',
      userCount: 10,
      monthlyCredits: 25000,
      contractDate: new Date(),
      contractTerm: '12 Months',
      billingCycle: 'monthly',
    },
  });

  const { watch, setValue } = form;
  const userCount = watch('userCount');
  const monthlyCredits = watch('monthlyCredits');
  const plan = watch('plan');
  const billingCycle = watch('billingCycle');
  const activeSlider = React.useRef<'user' | 'credits' | null>(null);

  React.useEffect(() => {
    if (activeSlider.current !== 'user') return;
    const [newCredits, newPlan] = getCreditsForPlan(userCount);
    setValue('monthlyCredits', newCredits);
    setValue('plan', newPlan);
  }, [userCount, setValue]);
  
  React.useEffect(() => {
    if (activeSlider.current !== 'credits') return;
    const [newUserCount, newPlan] = getUsersForCredits(monthlyCredits);
    setValue('userCount', newUserCount);
    setValue('plan', newPlan);
  }, [monthlyCredits, setValue]);

  const price = calculatePrice(userCount, plan, billingCycle === 'annual');

  const nextStep = async () => {
    const fieldsToValidate = steps[currentStep].fields;
    const isValid = fieldsToValidate ? await form.trigger(fieldsToValidate as any) : true;
    if (isValid) {
      if (currentStep < steps.length - 1) {
        setPreviousStep(currentStep);
        setCurrentStep(currentStep + 1);
      }
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
        setPreviousStep(currentStep);
        setCurrentStep(currentStep - 1);
    }
  };

  async function onSubmit(values: CustomerFormValues) {
    if (!userProfile) {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not determine the current user. Please try again.',
        });
        return;
    }
    const termInMonths = parseInt(values.contractTerm.split(' ')[0]);
    const renewalDate = addMonths(values.contractDate, termInMonths);

    const newCustomer: Omit<Customer, 'id' | 'campaignIds'> = {
        name: values.companyName,
        campaignCount: 0,
        agentCount: values.userCount,
        status: 'Trial', // New customers start in Trial
        creditsUsed: 0,
        plan: values.plan,
        planSince: values.contractDate.toISOString(),
        renewalDate: renewalDate.toISOString(),
        adminId: userProfile.id,
    };
    
    try {
        const customerId = await createCustomer(newCustomer);
        
        const newAdminUser: Omit<UserProfile, 'id'> = {
            name: `${values.primaryUserFirstName} ${values.primaryUserLastName}`,
            email: values.primaryUserEmail,
            role: 'Customer Admin',
            companyId: customerId,
            companyName: values.companyName,
        };
        
        // This would typically involve sending an invite and having the user set a password.
        // For this demo, we'll create the user directly.
        await createUser(newAdminUser);

        toast({
        title: 'Customer Created!',
        description: `The account for "${values.companyName}" has been successfully created.`,
        });
        router.push('/accounts');
    } catch(e) {
         toast({
            variant: 'destructive',
            title: 'Error Creating Customer',
            description: 'There was an issue saving the new customer. Please try again.',
        });
    }
  }
  
  const delta = currentStep - previousStep;

  return (
    <div className="flex flex-col gap-8">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Create a New Customer</h1>
            <p className="text-muted-foreground mt-1">This wizard will guide you through creating a new customer account.</p>
        </div>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
            <nav className="flex flex-col">
            {steps.map((step, index) => (
                <button
                key={step.id}
                onClick={() => setCurrentStep(index)}
                className={cn(
                    'flex items-center gap-3 p-3 text-left transition-colors rounded-lg',
                    currentStep === index ? 'bg-primary text-primary-foreground' : 'hover:bg-muted',
                    index > 0 && 'border-t border-transparent',
                )}
                >
                <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-full', currentStep > index || form.formState.isSubmitSuccessful ? 'bg-green-500 text-white' : currentStep === index ? 'bg-primary-foreground text-primary' : 'bg-muted-foreground/20 text-muted-foreground')}>
                    {currentStep > index || form.formState.isSubmitSuccessful ? <CheckIcon className="h-5 w-5" /> : <step.icon className="h-5 w-5" />}
                </div>
                <div>
                    <p className="text-sm font-medium">{step.name}</p>
                    <p className={cn("text-xs", currentStep === index ? "text-primary-foreground/80" : "text-muted-foreground")}>{`Step ${index + 1}`}</p>
                </div>
                </button>
            ))}
            </nav>

            <div className="md:col-span-3">
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <Card>
                        <AnimatePresence initial={false} custom={delta}>
                            <motion.div
                                key={currentStep}
                                custom={delta}
                                initial={{ opacity: 0, x: delta > 0 ? 50 : -50 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: delta > 0 ? -50 : 50 }}
                                transition={{ duration: 0.3, ease: "easeInOut" }}
                            >
                                <CardHeader>
                                    <CardTitle>{steps[currentStep].name}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-6">
                                    {currentStep === 0 && (
                                        <>
                                        <FormField control={form.control} name="companyName" render={({ field }) => (<FormItem><FormLabel>Company Name</FormLabel><FormControl><Input {...field} placeholder="e.g., Acme Corporation" /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="companyPhone" render={({ field }) => (<FormItem><FormLabel>Company Phone</FormLabel><FormControl><Input {...field} placeholder="(555) 123-4567" /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="streetAddress" render={({ field }) => (<FormItem><FormLabel>Street Address</FormLabel><FormControl><Input {...field} placeholder="123 Main St" /></FormControl><FormMessage /></FormItem>)} />
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <FormField control={form.control} name="city" render={({ field }) => (<FormItem><FormLabel>City</FormLabel><FormControl><Input {...field} placeholder="Anytown" /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="state" render={({ field }) => (<FormItem><FormLabel>State / Province</FormLabel><FormControl><Input {...field} placeholder="CA" /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <FormField control={form.control} name="zipCode" render={({ field }) => (<FormItem><FormLabel>Zip / Postal Code</FormLabel><FormControl><Input {...field} placeholder="90210" /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="country" render={({ field }) => (<FormItem><FormLabel>Country</FormLabel><FormControl><Input {...field} placeholder="USA" /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                        </>
                                    )}

                                    {currentStep === 1 && (
                                        <>
                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField control={form.control} name="primaryUserFirstName" render={({ field }) => (<FormItem><FormLabel>Primary User First Name</FormLabel><FormControl><Input {...field} placeholder="e.g., Jane" /></FormControl><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="primaryUserLastName" render={({ field }) => (<FormItem><FormLabel>Primary User Last Name</FormLabel><FormControl><Input {...field} placeholder="e.g., Doe" /></FormControl><FormMessage /></FormItem>)} />
                                        </div>
                                        <FormField control={form.control} name="primaryUserPhone" render={({ field }) => (<FormItem><FormLabel>Primary User Phone</FormLabel><FormControl><Input {...field} placeholder="(555) 987-6543" /></FormControl><FormMessage /></FormItem>)} />
                                        <FormField control={form.control} name="primaryUserEmail" render={({ field }) => (<FormItem><FormLabel>Primary User Email</FormLabel><FormControl><Input type="email" {...field} placeholder="jane.doe@acme.com" /></FormControl><FormMessage /></FormItem>)} />
                                        </>
                                    )}

                                    {currentStep === 2 && (
                                    <>
                                        <FormField control={form.control} name="plan" render={({ field }) => (<FormItem><FormLabel>Plan</FormLabel><Select onValueChange={field.onChange} value={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="SMB">SMB (1-9 Agents)</SelectItem><SelectItem value="Mid-Market">Mid-Market (10-39 Agents)</SelectItem><SelectItem value="Enterprise">Enterprise (40+ Agents)</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                                        
                                        <FormField control={form.control} name="userCount" render={({ field }) => (<FormItem><FormLabel>User Count: {field.value}</FormLabel><FormControl><Slider min={1} max={100} step={1} value={[field.value]} onValueChange={(value) => { field.onChange(value[0]); activeSlider.current = 'user'; }} onBlur={() => activeSlider.current = null} /></FormControl></FormItem>)} />

                                        <FormField control={form.control} name="monthlyCredits" render={({ field }) => (<FormItem><FormLabel>Monthly Credits: {field.value.toLocaleString()}</FormLabel><FormControl><Slider min={2000} max={300000} step={1000} value={[field.value]} onValueChange={(value) => { field.onChange(value[0]); activeSlider.current = 'credits'; }} onBlur={() => activeSlider.current = null} /></FormControl></FormItem>)} />
                                        
                                        <FormField
                                            control={form.control}
                                            name="billingCycle"
                                            render={({ field }) => (
                                                <FormItem className="flex flex-col sm:flex-row sm:items-center justify-between rounded-lg border p-4">
                                                    <div className="space-y-0.5">
                                                        <FormLabel className="text-base">Billing Cycle</FormLabel>
                                                         <div className="flex items-center gap-4">
                                                            <Label htmlFor="billing-cycle-switch" className={field.value === 'monthly' ? 'text-primary' : 'text-muted-foreground'}>Monthly</Label>
                                                            <FormControl>
                                                                <Switch
                                                                    id="billing-cycle-switch"
                                                                    checked={field.value === 'annual'}
                                                                    onCheckedChange={(checked) => field.onChange(checked ? 'annual' : 'monthly')}
                                                                />
                                                            </FormControl>
                                                            <Label htmlFor="billing-cycle-switch" className={field.value === 'annual' ? 'text-primary' : 'text-muted-foreground'}>Annually</Label>
                                                            <Badge variant="secondary" className="bg-green-100 text-green-800 border-green-200">2 months free!</Badge>
                                                        </div>
                                                    </div>
                                                </FormItem>
                                            )}
                                        />


                                        <div className="p-4 rounded-lg bg-muted border">
                                            <FormLabel>Estimated Price</FormLabel>
                                            <p className="text-2xl font-bold text-primary">
                                                ${price.monthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                                <span className="text-sm font-normal text-muted-foreground"> / month</span>
                                            </p>
                                            {billingCycle === 'annual' && (
                                                <p className="text-sm text-muted-foreground">Billed as ${price.annual.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} annually.</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <FormField control={form.control} name="contractDate" render={({ field }) => (<FormItem className="flex flex-col"><FormLabel>Contract Date</FormLabel><Popover><PopoverTrigger asChild><FormControl><Button variant={"outline"} className={cn("w-full pl-3 text-left font-normal",!field.value && "text-muted-foreground")}>{field.value ? (format(field.value, "PPP")) : (<span>Pick a date</span>)}<CalendarIcon className="ml-auto h-4 w-4 opacity-50" /></Button></FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start"><Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date("1900-01-01")} initialFocus /></PopoverContent></Popover><FormMessage /></FormItem>)} />
                                            <FormField control={form.control} name="contractTerm" render={({ field }) => (<FormItem><FormLabel>Contract Term</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent><SelectItem value="6 Months">6 Months</SelectItem><SelectItem value="12 Months">12 Months</SelectItem><SelectItem value="24 Months">24 Months</SelectItem></SelectContent></Select><FormMessage /></FormItem>)} />
                                        </div>
                                    </>
                                    )}

                                    {currentStep === 3 && (
                                        <div className="space-y-4">
                                            <h3 className="text-lg font-medium">Review Details</h3>
                                            <Card>
                                                <CardHeader><CardTitle>Company</CardTitle></CardHeader>
                                                <CardContent className="text-sm space-y-2">
                                                    <p><strong>Name:</strong> {form.getValues('companyName')}</p>
                                                    <p><strong>Phone:</strong> {form.getValues('companyPhone')}</p>
                                                    <p><strong>Address:</strong> {`${form.getValues('streetAddress')}, ${form.getValues('city')}, ${form.getValues('state')} ${form.getValues('zipCode')}, ${form.getValues('country')}`}</p>
                                                </CardContent>
                                            </Card>
                                             <Card>
                                                <CardHeader><CardTitle>Primary User</CardTitle></CardHeader>
                                                <CardContent className="text-sm space-y-2">
                                                    <p><strong>Name:</strong> {form.getValues('primaryUserFirstName')} {form.getValues('primaryUserLastName')}</p>
                                                    <p><strong>Phone:</strong> {form.getValues('primaryUserPhone')}</p>
                                                    <p><strong>Email:</strong> {form.getValues('primaryUserEmail')}</p>
                                                </CardContent>
                                            </Card>
                                             <Card>
                                                <CardHeader><CardTitle>Plan & Contract</CardTitle></CardHeader>
                                                <CardContent className="text-sm space-y-2">
                                                    <p><strong>Plan:</strong> {form.getValues('plan')}</p>
                                                    <p><strong>User Count:</strong> {form.getValues('userCount')}</p>
                                                    <p><strong>Monthly Credits:</strong> {form.getValues('monthlyCredits').toLocaleString()}</p>
                                                    <p><strong>Billing Cycle:</strong> <span className="capitalize">{form.getValues('billingCycle')}</span></p>
                                                     <p><strong>Estimated Price:</strong> ${price.monthly.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} / month</p>
                                                     {form.getValues('billingCycle') === 'annual' && (
                                                        <p><strong>Total Annual Bill:</strong> ${price.annual.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                                                     )}
                                                    <p><strong>Contract Date:</strong> {format(form.getValues('contractDate'), "PPP")}</p>
                                                    <p><strong>Contract Term:</strong> {form.getValues('contractTerm')}</p>
                                                </CardContent>
                                            </Card>
                                        </div>
                                    )}

                                </CardContent>
                            </motion.div>
                        </AnimatePresence>
                    </Card>
                    </form>
                </Form>
            </div>
        </div>

        <div className="flex justify-end gap-3 mt-4">
            {currentStep > 0 && <Button type="button" onClick={prevStep} variant="outline"><ArrowLeft className="mr-2"/> Previous</Button>}
            {currentStep < steps.length - 1 && <Button type="button" onClick={nextStep}>Next <ArrowRight className="ml-2"/></Button>}
            {currentStep === steps.length - 1 && <Button type="submit" onClick={form.handleSubmit(onSubmit)}>Create Customer Account</Button>}
        </div>
    </div>
  );
}
