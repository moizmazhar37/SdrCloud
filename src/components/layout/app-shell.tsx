
'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarProvider,
  SidebarTrigger,
  SidebarRail,
  SidebarFooter,
  SidebarSeparator,
  SidebarMenuBadge,
} from '@/components/ui/sidebar';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Settings, Bot, Shield, HelpCircle, Building, Gavel, ExternalLink, Link as LinkIcon, X, LayoutDashboard, Users2, DollarSign, ChevronDown, Megaphone, Globe, Cable, User, LogOut, Target, Bell, Workflow, UserSearch, Eye, UserCog, FileText as ContractIcon, Newspaper, Database, Film, FileInput, Briefcase, Binoculars, Repeat, TrendingUp, Inbox, Shapes, Library } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubTrigger, DropdownMenuSubContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { signOut } from '@/lib/auth';
import type { AuthUser } from '@/lib/auth';
import { cn, obscureEmail } from '@/lib/utils';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { useBreadcrumbs } from '@/hooks/use-breadcrumbs';
import * as React from 'react';
import { ImpersonationBanner } from '@/components/layout/impersonation-banner';
import { Badge } from '@/components/ui/badge';

export const navItems = [
  // Dashboard
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, requiredRole: ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin', 'Customer User'] },
  
  // Admin & Team Roles
  { href: '/accounts', label: 'Manage Accounts', icon: Users2, requiredRole: ['Owner', 'Admin', 'Team Owner', 'Team Admin'] },
  { href: '/asset-library', label: 'Asset Library', icon: Library, requiredRole: ['Owner', 'Admin'] },
  { href: '/identified-visitors', label: 'Lead Inbox', icon: Inbox, requiredRole: ['Customer Admin']},
  
  // Customer Roles
  { href: '/campaigns', label: 'Campaigns', icon: Target, requiredRole: ['Customer Admin', 'Customer User'] },
  { href: '/agents', label: 'AI Agents', icon: Bot, requiredRole: ['Customer Admin', 'Customer User'] },
  { href: '/prospects', label: 'Prospects', icon: Users2, requiredRole: ['Customer Admin', 'Customer User'] },
  { href: '/templates', label: 'Templates', icon: Newspaper, requiredRole: ['Customer Admin', 'Customer User'] },
];

export const footerNavItems = [
  { href: '/settings', label: 'Settings', icon: Settings, requiredRole: ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin'] },
  { href: '/support', label: 'Support', icon: HelpCircle, requiredRole: ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin', 'Customer User'] },
];

const getInitials = (name: string | undefined | null) => {
    if (!name) return '';
    const names = name.split(' ');
    if (names.length > 1 && names[names.length - 1]) {
      return `${''}${names[0][0]}${names[names.length - 1][0]}`;
    }
    return name.substring(0, 2);
};

const getRoleBadgeVariant = (role: string) => {
    return 'secondary';
}

// Simple permission check based on role
const checkPermission = (path: string, userRole: string): boolean => {
  // Basic role-based access control
  const roleHierarchy = {
    'SDRC_ADMIN': ['ADMIN', 'SUBADMIN', 'MARKETING_USER', 'SALES_USER'],
    'ADMIN': ['SUBADMIN', 'MARKETING_USER', 'SALES_USER'],
    'SUBADMIN': ['MARKETING_USER', 'SALES_USER'],
    'MARKETING_USER': ['MARKETING_USER'],
    'SALES_USER': ['SALES_USER']
  };

  // Everyone can access dashboard
  if (path === '/dashboard') return true;

  // Add specific role checks as needed
  return true; // For now, allow access to all authenticated users
};

export function AppShell({ children, user }: { children: React.ReactNode, user: AuthUser }) {
  const pathname = usePathname();
  const router = useRouter();
  const { breadcrumbs } = useBreadcrumbs();

  const handleSignOut = async () => {
    signOut();
    router.push('/login');
  };

  const visibleNavItems = React.useMemo(() => {
    return navItems.filter(item => {
      if (!item.requiredRole || item.requiredRole.length === 0) return false;
      return checkPermission(item.href, user.role);
    });
  }, [user.role]);

  const visibleFooterNavItems = footerNavItems.filter(item => {
    return checkPermission(item.href, user.role);
  });

  const getHomePath = () => {
    return '/dashboard';
  };

  const homePath = getHomePath();
  
  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <Sidebar className="print:hidden" collapsible="icon">
          <SidebarHeader className="h-14 flex items-center px-2">
             <Link href="/" className="flex h-full w-full items-center gap-2 group justify-center" aria-label="Go to homepage">
              <Bot className="h-6 w-6 text-foreground/80 group-hover:text-foreground transition-colors" />
              <h1 className="text-lg font-semibold text-foreground/80 whitespace-nowrap group-hover:text-foreground transition-colors group-data-[collapsible=icon]:hidden">SDRCloud.AI</h1>
            </Link>
          </SidebarHeader>
          <SidebarContent className="p-2 flex-1 flex flex-col">
            <SidebarMenu className="flex-1">
              {visibleNavItems.map((item, index) => {
                const href = item.href!;
                const isActive = pathname === href || (href !== '/' && !['/dashboard', '/accounts'].includes(href) && pathname.startsWith(href));
                
                return (
                    <SidebarMenuItem key={href} className="group-data-[collapsible=icon]:justify-center">
                        <SidebarMenuButton
                            asChild
                            size="sm"
                            isActive={isActive}
                            tooltip={{ children: item.label, side: 'right' }}
                        >
                            <Link href={href}>
                                <item.icon />
                                <span>{item.label}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarContent>
            <SidebarFooter>
                <SidebarMenu>
                    {visibleFooterNavItems.map(item => {
                        return (
                            <SidebarMenuItem key={item.href} className="group-data-[collapsible=icon]:justify-center">
                                <SidebarMenuButton
                                    asChild
                                    size="sm"
                                    isActive={pathname.startsWith(item.href)}
                                    tooltip={{ children: item.label, side: 'right' }}
                                    className="text-muted-foreground"
                                >
                                    <Link href={item.href}>
                                        <item.icon />
                                        <span>{item.label}</span>
                                    </Link>
                                </SidebarMenuButton>
                            </SidebarMenuItem>
                        )
                    })}
                    <SidebarMenuItem className="group-data-[collapsible=icon]:justify-center">
                        <SidebarMenuButton
                            onClick={handleSignOut}
                            size="sm"
                            tooltip={{ children: "Logout", side: 'right' }}
                            className="text-muted-foreground hover:bg-destructive hover:text-destructive-foreground focus:bg-destructive focus:text-destructive-foreground"
                        >
                            <LogOut />
                            <span>Logout</span>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarFooter>
            <SidebarRail />
        </Sidebar>
        <div className="flex flex-col flex-1 w-full">
            <header className="sticky top-0 z-10 grid h-14 w-full grid-cols-2 items-center border-b bg-sidebar px-4 sm:px-6 lg:px-8 print:hidden">
                <div className="flex items-center gap-4">
                    <SidebarTrigger className="md:hidden"/>
                    <Breadcrumbs homePath={homePath} customLabels={breadcrumbs} />
                </div>

                <div className="flex items-center justify-end gap-4">
                     <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" className="h-9 w-9 relative" asChild>
                            <Link href="/notifications" aria-label="Notifications">
                                <Bell className="h-4 w-4" />
                            </Link>
                        </Button>
                        <Button variant="outline" size="icon" className="h-9 w-9" asChild>
                            <Link href="/ai-assistant" aria-label="AI Assistant">
                                <Bot className="h-4 w-4" />
                            </Link>
                        </Button>
                    </div>

                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                       <Button variant="ghost" size="icon" className="rounded-full h-9 w-9 hover:ring-2 hover:ring-ring relative">
                            <Avatar className="h-9 w-9">
                                <AvatarFallback>{getInitials(user?.name || user?.email)}</AvatarFallback>
                            </Avatar>
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64" align="end" forceMount>
                    <DropdownMenuLabel className="font-normal p-2">
                        <div className="flex flex-col items-center gap-2">
                            <Avatar className="h-12 w-12">
                                <AvatarFallback className="text-lg">{getInitials(user?.name || user?.email)}</AvatarFallback>
                            </Avatar>
                            <div className="text-center">
                                <p className="text-sm font-medium leading-none">{user?.name || user?.email?.split('@')[0] || 'User'}</p>
                                <p className="text-[0.7rem] leading-none text-muted-foreground truncate">{obscureEmail(user?.email)}</p>
                            </div>
                            <Badge variant={getRoleBadgeVariant(user.role)}>{user.role}</Badge>
                        </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                     <DropdownMenuItem asChild>
                        <Link href="/dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                        <Link href="/profile">
                          <User className="mr-2 h-4 w-4" />
                          <span>Profile</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/settings">
                          <Settings className="mr-2 h-4 w-4" />
                          <span>Settings</span>
                        </Link>
                      </DropdownMenuItem>
                     <DropdownMenuItem asChild>
                        <Link href="/support">
                          <HelpCircle className="mr-2 h-4 w-4" />
                          <span>Support</span>
                        </Link>
                      </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleSignOut} className="text-muted-foreground focus:text-destructive-foreground hover:text-destructive-foreground focus:bg-destructive hover:bg-destructive">
                        <LogOut className="mr-2 h-4 w-4" />
                        Logout
                    </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
                </div>
            </header>
            <main className="flex-1 p-4 sm:p-6 lg:p-8 print:p-0" id="main-content">
                <div className="w-full h-full">
                    {children}
                </div>
            </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
