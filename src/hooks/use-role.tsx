


"use client";

import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { getUserProfile, UserProfile, updateUserProfile as firebaseUpdateUserProfile, getSystemNotifications, getCampaigns, getAgents, getProspects, getIdentifiedVisitors, getDemoLeads, getReusableFlows } from '@/lib/data';
import { onAuthStateChangedHelper } from '@/lib/firebase/auth';
import type { User } from 'firebase/auth';
import { checkPermission as rbacCheck } from '@/lib/rbac';
import { subDays } from 'date-fns';

export type UserRole = 'Owner' | 'Admin' | 'Team Owner' | 'Team Admin' | 'Customer Admin' | 'Customer User';

const ALL_ROLES: UserRole[] = ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin', 'Customer User'];

interface RoleContextType {
  role: UserRole;
  isLoading: boolean;
  originalRole: UserRole | null;
  isReadOnly: boolean;
  userProfile: UserProfile | null;
  firebaseUser: User | null;
  checkPermission: (path: string, roleToCheck?: UserRole) => boolean;
  setRole: (impersonatedUser: UserProfile) => Promise<void>;
  updateProfile: (data: Partial<Omit<UserProfile, 'id' | 'email'>>) => Promise<void>;
  exitViewAs: () => void;
  // Badge counts
  unreadCount: number;
  leadInboxCount: number;
  campaignCount: number;
  agentCount: number;
  prospectCount: number;
  reusableFlowCount: number;
}

const RoleContext = createContext<RoleContextType | undefined>(undefined);

export const RoleProvider = ({ children }: { children: React.ReactNode }) => {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [originalUserProfile, setOriginalUserProfile] = useState<UserProfile | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Badge counts
  const [unreadCount, setUnreadCount] = React.useState(0);
  const [leadInboxCount, setLeadInboxCount] = React.useState(0);
  const [campaignCount, setCampaignCount] = React.useState(0);
  const [agentCount, setAgentCount] = React.useState(0);
  const [prospectCount, setProspectCount] = React.useState(0);
  const [reusableFlowCount, setReusableFlowCount] = React.useState(0);
  
  const role = userProfile?.role || 'Customer User';
  const originalRole = originalUserProfile?.role || null;
  const isImpersonating = !!originalRole;
  
  const isReadOnly = useMemo(() => {
    if (!originalRole || !userProfile) return false;
    if (originalRole === 'Team Owner' || originalRole === 'Team Admin') {
        return ['Customer Admin', 'Customer User'].includes(userProfile.role);
    }
    return false;
  }, [originalRole, userProfile]);

  const setProfile = useCallback(async (profile: UserProfile | null, impersonating = false) => {
      const profileToSet = profile ? { ...profile, impersonating } : null;
      setUserProfile(profileToSet);
  }, []);

  const fetchBadgeCounts = useCallback(async (profile: UserProfile) => {
    if (!profile) return;
    const currentRole = profile.role;

    const [notifications, allCampaigns, allAgents, allProspects, demoLeads, identifiedVisitors, allReusableFlows] = await Promise.all([
        getSystemNotifications(profile.id),
        getCampaigns(),
        getAgents(),
        getProspects(),
        getDemoLeads(),
        getIdentifiedVisitors(),
        getReusableFlows(),
    ]);

    setUnreadCount(notifications.filter(n => !n.isRead).length);
    
    const sevenDaysAgo = subDays(new Date(), 7);
    const newLeads = demoLeads.filter(lead => new Date(lead.submissionDate) >= sevenDaysAgo);
    const newVisitors = identifiedVisitors.filter(visitor => new Date(visitor.firstVisit) >= sevenDaysAgo);
    
    const activeCampaigns = allCampaigns.filter(c => c.status === 'Active');
    const activeAgents = allAgents.filter(a => a.status === 'Active');
    const activeProspects = allProspects.filter(p => ['New', 'Contacted', 'Engaged'].includes(p.status));

    const isCustomerRole = currentRole === 'Customer Admin' || currentRole === 'Customer User';
    const isAdminRole = ['Owner', 'Admin', 'Team Owner', 'Team Admin'].includes(currentRole);

    if (isCustomerRole && profile.companyId) {
        const companyCampaigns = activeCampaigns.filter(c => c.companyName === profile.companyName);
        const companyAgents = activeAgents.filter(a => a.companyName === profile.companyName);
        const companyCampaignIds = companyCampaigns.map(c => c.id);
        const companyFlows = allReusableFlows.filter(f => f.companyId === profile.companyId);
        
        setCampaignCount(companyCampaigns.length);
        setAgentCount(companyAgents.length);
        setReusableFlowCount(companyFlows.length);
        
        if (currentRole === 'Customer User') {
            const userAgentNames = companyAgents.filter(a => a.sellerName === profile.name).map(a => a.name);
            setProspectCount(allProspects.filter(p => userAgentNames.includes(p.agentName)).length);
        } else {
            setProspectCount(allProspects.filter(p => companyCampaignIds.includes(p.campaignId)).length);
        }
        setLeadInboxCount(newLeads.filter(l => l.companyName === profile.companyName).length + newVisitors.filter(v => v.companyName === profile.companyName).length);
    } else if (isAdminRole) {
        setCampaignCount(activeCampaigns.length);
        setAgentCount(activeAgents.length);
        setProspectCount(activeProspects.length);
        setLeadInboxCount(newLeads.length + newVisitors.length);
        setReusableFlowCount(allReusableFlows.length);
    }
  }, []);

  // Effect for authenticating and fetching the initial user profile
  useEffect(() => {
    const unsubscribe = onAuthStateChangedHelper(async (user) => {
      setIsLoading(true);
      if (user) {
        setFirebaseUser(user);
        const storedImpersonation = sessionStorage.getItem('impersonatedUser');
        let currentProfile: UserProfile | null = null;
        if (storedImpersonation) {
          const impersonated = JSON.parse(storedImpersonation);
          currentProfile = impersonated;
          await setProfile(impersonated, true);
          const original = await getUserProfile(user.uid);
          setOriginalUserProfile(original);
        } else {
          const profile = await getUserProfile(user.uid);
          currentProfile = profile;
          await setProfile(profile);
          setOriginalUserProfile(null);
        }
        if(currentProfile) {
            await fetchBadgeCounts(currentProfile);
        }
      } else {
        // Clear all state on logout
        setFirebaseUser(null);
        await setProfile(null);
        setOriginalUserProfile(null);
        sessionStorage.clear();
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [setProfile, fetchBadgeCounts]);
  
  const setRole = async (impersonatedUser: UserProfile) => {
    if (!userProfile) return;

    setOriginalUserProfile(userProfile); // The current user becomes the original
    sessionStorage.setItem('impersonatedUser', JSON.stringify(impersonatedUser));
    await setProfile(impersonatedUser, true);
    router.push('/dashboard');
  };
  
  const exitViewAs = async () => {
    sessionStorage.removeItem('impersonatedUser');
    await setProfile(originalUserProfile);
    setOriginalUserProfile(null);
    router.push('/dashboard');
  };

  const updateProfile = useCallback(async (data: Partial<Omit<UserProfile, 'id' | 'email'>>) => {
      if (!userProfile) throw new Error("No user profile to update.");
      await firebaseUpdateUserProfile(userProfile.id, data);
      const updatedProfile = { ...userProfile, ...data };
      await setProfile(updatedProfile, isImpersonating);
  }, [userProfile, setProfile, isImpersonating]);

  const checkPermission = useCallback((path: string, roleToCheck?: UserRole) => {
    return rbacCheck(path, roleToCheck || role);
  }, [role]);

  const contextValue = useMemo(() => {
    return {
      role,
      isLoading,
      originalRole,
      isReadOnly,
      userProfile,
      firebaseUser,
      checkPermission,
      setRole,
      updateProfile,
      exitViewAs,
      unreadCount,
      leadInboxCount,
      campaignCount,
      agentCount,
      prospectCount,
      reusableFlowCount,
    }
  }, [role, isLoading, originalRole, isReadOnly, userProfile, firebaseUser, checkPermission, updateProfile, exitViewAs, unreadCount, leadInboxCount, campaignCount, agentCount, prospectCount, reusableFlowCount]);

  return (
    <RoleContext.Provider value={contextValue as RoleContextType}>
      {children}
    </RoleContext.Provider>
  );
};

export const useRole = (): RoleContextType & { impersonatedUser?: UserProfile | null } => {
  const context = useContext(RoleContext);
  if (context === undefined) {
    throw new Error('useRole must be used within a RoleProvider');
  }
  return { ...context, impersonatedUser: context.userProfile };
};
