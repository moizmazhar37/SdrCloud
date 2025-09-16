

import { getCustomers } from './data';
import type { Customer } from './types';
import { differenceInDays, differenceInMonths, startOfMonth, format, subMonths, isWithinInterval, addDays, subDays } from 'date-fns';

const AVG_AGENT_PRICE_PER_MONTH = 795;

export const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffDays = differenceInDays(now, date);
    if (diffDays < 1) return 'Today';
    return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
}

export const calculateSaaSMetrics = async () => {
    const customers = await getCustomers();
    const now = new Date();
    const oneMonthAgo = subMonths(now, 1);
    
    // --- Core Metrics ---
    const activeCustomersList = customers.filter(c => c.status === 'Active' || c.status === 'Trial');
    const payingCustomersList = customers.filter(c => c.status === 'Active');

    const mrr = payingCustomersList.reduce((acc, c) => acc + (c.agentCount * AVG_AGENT_PRICE_PER_MONTH), 0);
    const arr = mrr * 12;

    const activeCustomers = activeCustomersList.length;

    // --- Growth Metrics ---
    const newCustomers = activeCustomersList.filter(c => new Date(c.planSince) > oneMonthAgo);
    const netNewCustomers = newCustomers.length;

    // --- Churn Metrics ---
    const churnedCustomers = customers.filter(c => c.status === 'Inactive' && new Date(c.renewalDate) > oneMonthAgo).length;
    const beginningOfMonthCustomers = activeCustomers - netNewCustomers + churnedCustomers;
    const churnRate = beginningOfMonthCustomers > 0 ? (churnedCustomers / beginningOfMonthCustomers) * 100 : 0;

    // --- Unit Economics ---
    const arpa = activeCustomers > 0 ? mrr / activeCustomers : 0;
    const ltv = churnRate > 0 ? arpa / (churnRate / 100) : 0; // Simplified LTV

    // --- MRR History (Last 12 Months) ---
    const mrrHistory = Array.from({ length: 12 }).map((_, i) => {
        const date = subMonths(now, i);
        const monthKey = format(date, 'MMM yy');
        // This is a mock calculation. In a real app, you'd pull this from historical data.
        const mockMrr = mrr * (1 - (i * 0.05)); // Simulate 5% growth per month
        return { month: monthKey, mrr: mockMrr };
    }).reverse();
    
    const mrrGrowthRate = mrrHistory.length > 1 ? ((mrrHistory[11].mrr - mrrHistory[10].mrr) / mrrHistory[10].mrr) * 100 : 0;
    
    // --- Customer Churn History ---
    const customerChurnHistory = Array.from({ length: 12 }).map((_, i) => {
        const date = subMonths(now, i);
        const monthKey = format(date, 'MMM yy');
        return {
            month: monthKey,
            active: Math.floor(Math.random() * 5 + 20 - i), // mock data
            expansion: Math.floor(Math.random() * 2), // mock data
            churned: Math.floor(Math.random() * 3), // mock data
        };
    }).reverse();

    // --- MRR Breakdown ---
    const mrrBreakdown = [
        { name: 'Enterprise', value: 0, fill: 'hsl(var(--chart-3))' },
        { name: 'Mid-Market', value: 0, fill: 'hsl(var(--chart-2))' },
        { name: 'SMB', value: 0, fill: 'hsl(var(--chart-1))' },
    ];
    payingCustomersList.forEach(c => {
        const customerMrr = c.agentCount * AVG_AGENT_PRICE_PER_MONTH;
        if (c.plan === 'SMB') mrrBreakdown[2].value += customerMrr;
        else if (c.plan === 'Mid-Market') mrrBreakdown[1].value += customerMrr;
        else if (c.plan === 'Enterprise') mrrBreakdown[0].value += customerMrr;
    });

    // --- Renewals ---
    const upcomingRenewals = customers.filter(c => 
        isWithinInterval(new Date(c.renewalDate), { start: now, end: addDays(now, 90) }) && c.status === 'Active'
    ).sort((a,b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());


    // --- Expansions ---
    const expansions = [
        { id: 'cust-1', name: 'Innovate Inc.', previous: 12, current: 15, date: subDays(now, 10).toISOString() },
        { id: 'cust-5', name: 'Apex Innovations', previous: 35, current: 40, date: subDays(now, 25).toISOString() },
    ].filter(exp => new Date(exp.date) > oneMonthAgo);


    return {
        mrr,
        arr,
        activeCustomers,
        ltv,
        churnRate,
        netNewCustomers,
        newCustomers,
        mrrHistory,
        mrrGrowthRate,
        customerChurnHistory,
        mrrBreakdown,
        upcomingRenewals,
        expansions
    };
};
