

import { addDays, subDays, format, subMonths, isWithinInterval } from 'date-fns';
import type { CollectionName, Customer, Agent, Campaign, Prospect, Invoice, SystemNotification, DemoLead, IdentifiedVisitor, UserProfile, UserRole, Interaction, FlowTemplate, ReusableFlow, ContractFormValues, LegalDocument, HelpCategory, CustomerContract, HomePageFormValues, AboutPageFormValues, CareersPageFormValues, ContactPageFormValues, FaqPageFormValues, PlatformPageFormValues, PersonalizedVideosPageFormValues, LandingPageFormValues, VisitorVaultPageFormValues, WatchDemoPageFormValues, PricingPageFormValues, CookieBannerFormValues, Asset, VideoTemplate, LandingPageTemplate } from '@/lib/types';
import {faker} from '@faker-js/faker';
import { defaultClauses } from '@/components/admin/contract-preview';

import homeData from '@/lib/data/cms/home.json';
import aboutData from '@/lib/data/cms/about.json';
import careersData from '@/lib/data/cms/careers.json';
import contactData from '@/lib/data/cms/contact.json';
import cookieData from '@/lib/data/cms/cookies.json';
import faqData from '@/lib/data/cms/faq.json';
import legalData from '@/lib/data/cms/legal.json';
import personalizedLandingPagesData from '@/lib/data/cms/personalized-landing-pages.json';
import personalizedVideosData from '@/lib/data/cms/personalized-videos.json';
import platformData from '@/lib/data/cms/platform.json';
import pricingData from '@/lib/data/cms/pricing.json';
import visitorVaultData from '@/lib/data/cms/visitor-vault.json';
import watchDemoData from '@/lib/data/cms/watch-demo.json';
import { listFiles, deleteFile, uploadFile as storageUploadFile } from '@/lib/firebase/storage';


// --- In-memory store for local development ---
// This is now only for server-side fetching. Client-side fetching will use a separate mechanism.
const localDataStore = {
    home: homeData,
    about: aboutData,
    careers: careersData,
    contact: contactData,
    cookies: cookieData,
    faq: faqData,
    legal: legalData,
    personalizedLandingPages: personalizedLandingPagesData,
    personalizedVideos: personalizedVideosData,
    platform: platformData,
    pricing: pricingData,
    visitorVault: visitorVaultData,
    watchDemo: watchDemoData,
    assets: [] as Asset[],
};


const BATCH_SIZE = 250; // Firestore batch limit is 500 operations

// --- DATA GENERATION CONFIG ---
const NUM_CUSTOMERS = 3;
const CAMPAIGNS_PER_CUSTOMER = 1;
const AGENTS_PER_CAMPAIGN = 1;
const MIN_LEADS_PER_CAMPAIGN = 2;
const MAX_LEADS_PER_CAMPAIGN = 3;
const MIN_REUSABLE_FLOWS = 1;
const MAX_REUSABLE_FLOWS = 2;
const AVG_AGENT_PRICE_PER_MONTH = 795;


const USER_ROLES: UserRole[] = ['Owner', 'Admin', 'Team Owner', 'Team Admin', 'Customer Admin', 'Customer User'];

// --- MOCK DATA ARRAYS ---
const campaignGoals = ['Book Demos', 'Generate Leads', 'Re-engage Prospects', 'Event Sign-ups', 'Product Feedback', 'Close High-Value Deals', 'Onboard New Users'];
const campaignStatuses: Campaign['status'][] = ['Active', 'Paused', 'Completed', 'Active', 'Active']; // Skew towards active
const agentStatuses: Agent['status'][] = ['Active', 'Paused', 'Active', 'Active', 'Active']; // Skew towards active
const prospectStatuses: Prospect['status'][] = ['New', 'Contacted', 'Engaged', 'Converted', 'Not Interested', 'Awaiting Re-engagement'];
const invoiceStatuses: Invoice['status'][] = ['Paid', 'Pending', 'Overdue', 'Paid', 'Paid']; // Skew towards paid
const agentNames = ['Artemis', 'Apollo', 'Athena', 'Hermes', 'Zeus', 'Hera', 'Poseidon', 'Ares', 'Hephaestus', 'Dionysus', 'Orion', 'Lyra', 'Cygnus', 'Vega'];
const interactionTemplates = [
    { type: 'email', description: (name:string) => `Opened email: "Innovate Inc. & ${name}"`, icon: 'Mail', score: 5 },
    { type: 'webpage', description: () => 'Clicked link to personalized landing page.', icon: 'MousePointerClick', score: 10 },
    { type: 'sms', description: () => 'Agent sent follow-up SMS about the case study.', icon: 'MessageSquare', score: 2 },
    { type: 'email', description: () => 'Agent sent email with "Acme Corp Case Study" attached.', icon: 'Mail', score: 8 },
    { type: 'video', description: () => 'Viewed personalized video on landing page.', icon: 'Video', score: 15 },
    { type: 'voice', description: (name: string) => `Had 5-minute call with ${name}.`, icon: 'Phone', score: 20 },
    { type: 'voice', description: () => 'Agent left voicemail about integration capabilities.', icon: 'Phone', score: 7 },
    { type: 'webpage', description: () => 'Filled out "Contact Us" form on landing page.', icon: 'FileText', score: 25 },
    { type: 'email', description: (name: string) => `Replied to email from ${name}.`, icon: 'Mail', score: 18 },
    { type: 'support_ticket', description: () => 'Prospect submitted a support ticket.', icon: 'Ticket', score: -5 },
];


// --- GENERATION FUNCTIONS ---

const generateFlowTemplates = (): FlowTemplate[] => [
    { id: 'generate-personalized-messages', name: 'Generate Personalized Messages', description: 'Generates personalized email, SMS, and voice messages tailored to each prospect.', icon: 'Bot' },
    { id: 'optimize-content-realtime', name: 'Optimize Content in Real-time', description: 'Analyzes prospect engagement in real-time to adjust message content and channels.', icon: 'Cpu' },
    { id: 'summarize-prospect-activity', name: 'Summarize Prospect Activity', description: 'Consolidates all prospect information and interactions into a comprehensive summary.', icon: 'Workflow' },
    { id: 'generate-hvo-landing-page', name: 'Generate HVO Landing Page', description: 'Creates unique, personalized High-Value Offer (HVO) landing pages for prospects.', icon: 'FileText' },
    { id: 'ai-assistant-flow', name: 'AI Assistant', description: 'An AI assistant that can answer questions about using the platform.', icon: 'HelpCircle' }
];

// This now defines the MASTER TEMPLATES for all notifications.
const generateSystemNotificationTemplates = (): SystemNotification[] => [
    { id: 'template-welcome', title: 'Welcome to SDRCloud.AI', description: 'Sent to a new user upon their first login.', icon: 'Megaphone', channel: 'In-App', status: 'Active', subject: 'Welcome, {{user.name}}!', body: 'Welcome to SDRCloud.AI! Your account is ready. Start by creating a campaign or inviting your team members.', variables: ['{{user.name}}'] },
    { id: 'template-user-invited', title: 'User Invited', description: 'Sent to an admin when they invite a new user.', icon: 'Users', channel: 'Email', status: 'Active', subject: 'You have invited {{invited_user.name}}', body: 'You have successfully invited {{invited_user.name}} ({{invited_user.email}}) to join your team as a {{invited_user.role}}.', variables: ['{{invited_user.name}}', '{{invited_user.email}}', '{{invited_user.role}}'] },
    { id: 'template-goal-achieved', title: 'Goal Achieved', description: 'Sent to the assigned seller when a prospect meets the campaign goal.', icon: 'CheckCircleIcon', channel: 'Email', status: 'Active', subject: 'Goal Achieved: {{prospect.name}} in campaign {{campaign.name}}', body: 'Great news, {{user.name}}! Your prospect, {{prospect.name}}, has achieved the campaign goal. Please follow up accordingly.', variables: ['{{prospect.name}}', '{{campaign.name}}', '{{user.name}}'] },
    { id: 'template-campaign-paused', title: 'Campaign Auto-Paused', description: 'Alerts the user when a campaign is automatically paused due to performance issues.', icon: 'AlertTriangle', channel: 'In-App', status: 'Active', subject: 'Action Required: Campaign {{campaign.name}} Paused', body: 'Campaign \'{{campaign.name}}\' was automatically paused due to a high bounce rate of {{bounce.rate}}%. Please review the prospect list and resume the campaign.', variables: ['{{campaign.name}}', '{{bounce.rate}}'] },
    { id: 'template-new-lead', title: 'New Inbound Lead', description: 'Sent when a new lead is captured from a public-facing page.', icon: 'Bot', channel: 'In-App', status: 'Draft', subject: 'New Demo Request from {{lead.company}}', body: 'A new lead, {{lead.name}}, from {{lead.company}} has submitted a request to watch the demo.', variables: ['{{lead.name}}', '{{lead.company}}'] },
    { id: 'template-weekly-summary', title: 'Weekly Performance Summary', description: 'A weekly digest of campaign and agent performance.', icon: 'BarChart', channel: 'Email', status: 'Active', subject: 'Your Weekly Performance Summary is Here', body: 'Hi {{user.name}}, here is your performance report for the past week. View the full report here: {{report.link}}', variables: ['{{user.name}}', '{{report.link}}'] },
    { id: 'template-contract-saved', title: 'Contract Saved', description: 'Confirmation sent when a contract is successfully saved.', icon: 'FileText', channel: 'In-App', status: 'Active', subject: '', body: 'The contract for {{customer.name}} has been updated successfully.', variables: ['{{customer.name}}'] },
    { id: 'template-account-suspended', title: 'Account Suspended', description: 'Alert sent to an admin when a customer account is suspended.', icon: 'AlertTriangle', channel: 'Email', status: 'Active', subject: 'Account Suspended: {{customer.name}}', body: 'The account for {{customer.name}} has been suspended. All their campaigns and agents have been paused.', variables: ['{{customer.name}}'] },
    { id: 'template-impersonation-start', title: 'Impersonation Started', description: 'Banner displayed when an admin starts impersonating a user.', icon: 'UserCog', channel: 'In-App', status: 'Active', subject: '', body: 'You are now viewing the app as {{impersonated_user.name}}.', variables: ['{{impersonated_user.name}}'] },
    { id: 'template-signature-link-copied', title: 'Signature Link Copied', description: 'Confirmation that the e-signature link has been copied.', icon: 'LinkIcon', channel: 'In-App', status: 'Active', subject: '', body: 'The unique link for signing has been copied to your clipboard.', variables: [] },
];


const generateUsers = (): UserProfile[] => {
    const users: UserProfile[] = [
        // Owners & Admins
        { id: 'nsGtVbwZFLTPd1Pp2X9ScyNIsGl1', name: 'Jonny Admin', email: 'jangel@experience.com', avatarUrl: 'https://lh3.googleusercontent.com/a/ACg8ocJu3056d1WFJBcziWoOpvCcn1-g_QMvA3Y3h94aVXmnkxrTuy9r=s96-c', role: 'Owner' },
        { id: 'NRP0HpC7b0afgdovqh9NKWYvtF93', name: 'Scott Harris', email: 'scott@experience.com', avatarUrl: 'https://lh3.googleusercontent.com/a/ACg8ocLgfpGgSPt1e4puE5qIYWr3SWE0DqYGKbtjr0uFMS9BW3q82MZR=s96-c', role: 'Admin' },
        // Team Roles
        { id: 'team-owner-1', name: 'Olivia Chen', email: 'olivia.chen@sdrcloud.ai', avatarUrl: faker.image.avatar(), role: 'Team Owner'},
        { id: 'team-admin-1', name: 'Benjamin Carter', email: 'ben.carter@sdrcloud.ai', avatarUrl: faker.image.avatar(), role: 'Team Admin'},
        { id: 'team-admin-2', name: 'Chloe Davis', email: 'chloe.davis@sdrcloud.ai', avatarUrl: faker.image.avatar(), role: 'Team Admin'},
    ];
    return users;
};

const generateCustomersAndRelatedData = (users: UserProfile[], flowTemplates: FlowTemplate[]) => {
    const now = new Date();
    const customers: Customer[] = [];
    const customerUsers: UserProfile[] = [];
    const campaigns: Campaign[] = [];
    const agents: Agent[] = [];
    const prospects: Prospect[] = [];
    const invoices: Invoice[] = [];
    const notifications: SystemNotification[] = []; // This will be populated with generated notifications, not templates.
    const demoLeads: DemoLead[] = [];
    const identifiedVisitors: IdentifiedVisitor[] = [];
    const reusableFlows: ReusableFlow[] = [];
    const contracts: Record<string, ContractFormValues> = {};
    
    const teamAdmins = users.filter(u => u.role === 'Team Owner' || u.role === 'Team Admin');
    const companyNames = ['Innovate Inc.', 'Apex Solutions', 'QuantumLeap'];

    for (let i = 0; i < NUM_CUSTOMERS; i++) {
        const companyName = companyNames[i];
        const customerId = `cust-${i+1}`;
        const adminId = faker.helpers.arrayElement(teamAdmins).id;
        const customerCampaignIds: string[] = [];
        
        // Create Customer Admin
        const caFirstName = faker.person.firstName();
        const caLastName = faker.person.lastName();
        const customerAdmin: UserProfile = {
            id: `cust-admin-${i+1}`,
            name: `${caFirstName} ${caLastName}`,
            email: faker.internet.email({firstName: caFirstName, lastName: caLastName, provider: companyName.toLowerCase().replace(/[^a-z0-9]/g, '') + '.com'}),
            avatarUrl: faker.image.avatar(),
            role: 'Customer Admin',
            companyId: customerId,
            companyName: companyName,
        };
        customerUsers.push(customerAdmin);
        
        // No more Customer Users generated here as per request

        // Create Reusable Flows for the customer
        const numFlows = faker.number.int({ min: MIN_REUSABLE_FLOWS, max: MAX_REUSABLE_FLOWS });
        for (let f=0; f < numFlows; f++) {
            const template = faker.helpers.arrayElement(flowTemplates);
            reusableFlows.push({
                id: `flow-${customerId}-${f}`,
                name: `${faker.commerce.productAdjective()} ${template.name}`,
                templateId: template.id,
                templateName: template.name,
                companyId: customerId,
                createdBy: customerAdmin.id,
                createdAt: faker.date.recent({ days: 90 }).toISOString(),
                agentCount: 0,
            });
        }
        
        for (let j = 0; j < CAMPAIGNS_PER_CUSTOMER; j++) {
            const campaignId = `camp-${customerId}-${j}`;
            customerCampaignIds.push(campaignId);
            const campaign: Campaign = {
                id: campaignId,
                name: `${faker.commerce.productAdjective()} ${faker.commerce.department()} Push`,
                goal: faker.helpers.arrayElement(campaignGoals),
                status: 'Active',
                prospects: 0, // Calculated later
                conversionRate: 0, // Calculated later
                sellerName: customerAdmin.name, // Assign to the admin
                companyName: companyName,
                channels: { email: true, sms: faker.datatype.boolean(), voice: true },
                creativeTools: { video: faker.datatype.boolean(), landingPage: true },
                documents: [
                    { name: 'Product_One_Pager.pdf', path: `#doc1-${i}-${j}` },
                    { name: 'Q3_Case_Study.pdf', path: `#doc2-${i}-${j}` }
                ],
            };
            campaigns.push(campaign);
            
            for (let k = 0; k < AGENTS_PER_CAMPAIGN; k++) {
                const agent: Agent = {
                    id: `agent-${campaignId}-${k}`,
                    name: faker.helpers.arrayElement(agentNames),
                    sellerName: customerAdmin.name,
                    campaignId: campaignId,
                    campaignName: campaign.name,
                    companyName: companyName,
                    prospectsReached: 0,
                    conversions: 0,
                    status: 'Active',
                    performanceHistory: Array.from({ length: 12 }, (_, m) => ({
                        month: format(subMonths(now, m), 'MMM yy'),
                        creditsUsed: faker.number.int({ min: 500, max: 3000 }),
                        prospectsEngaged: faker.number.int({ min: 50, max: 400 }),
                        conversions: faker.number.int({ min: 2, max: 30 }),
                    })).reverse()
                };
                agents.push(agent);
                
                const agentFlow = faker.helpers.arrayElement(reusableFlows.filter(rf => rf.companyId === customerId));
                if(agentFlow) agentFlow.agentCount++;
            }
            
            const numLeads = faker.number.int({ min: MIN_LEADS_PER_CAMPAIGN, max: MAX_LEADS_PER_CAMPAIGN });
            const campaignAgents = agents.filter(a => a.campaignId === campaignId);
            if(campaignAgents.length === 0) continue;
            campaign.prospects = numLeads;

            for (let l = 0; l < numLeads; l++) {
                 const prospectAgent = faker.helpers.arrayElement(campaignAgents);
                 const interactionCount = faker.number.int({ min: 1, max: 8 });
                 const interactionHistory: Interaction[] = [];
                 let score = 0;
                 let lastTimestamp = subDays(now, faker.number.int({ min: 1, max: 90 })).toISOString();

                 for(let m = 0; m < interactionCount; m++) {
                     const template = faker.helpers.arrayElement(interactionTemplates);
                     lastTimestamp = addDays(new Date(lastTimestamp), faker.number.int({min: 1, max: 5})).toISOString();
                     interactionHistory.push({
                         id: `int-${prospectAgent.id}-${l}-${m}`,
                         type: template.type as any,
                         timestamp: lastTimestamp,
                         description: template.description(prospectAgent.name),
                         icon: template.icon,
                     });
                     score += template.score;
                 }
                 
                 const finalStatus = score > 60 ? 'Converted' : score > 30 ? 'Engaged' : 'Contacted';

                 const prospect: Prospect = {
                     id: `prospect-${campaignId}-${l}`,
                     name: faker.person.fullName(),
                     title: faker.person.jobTitle(),
                     company: faker.helpers.arrayElement([companyName, faker.company.name()]),
                     email: faker.internet.email(),
                     phone: faker.phone.number(),
                     avatarUrl: faker.image.avatar(),
                     agentName: prospectAgent.name,
                     campaignId: campaignId,
                     status: finalStatus,
                     score: Math.min(score, 100),
                     lastContacted: interactionHistory.length > 0 ? format(new Date(lastTimestamp), 'MMM dd, yyyy') : 'Never',
                     interactionHistory: interactionHistory.sort((a,b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()),
                     engagementData: {
                         emailOpenRate: faker.number.int({ min: 50, max: 95 }),
                         clickThroughRate: faker.number.int({ min: 10, max: 50 }),
                         smsResponseRate: faker.number.int({ min: 10, max: 30 }),
                         voiceCallDuration: faker.number.int({ min: 0, max: 600 }),
                         preferredChannel: faker.helpers.arrayElement(['email', 'sms', 'voice']),
                     }
                 };
                 prospects.push(prospect);
                 prospectAgent.prospectsReached++;
                 if (finalStatus === 'Converted') prospectAgent.conversions++;

                // Generate recent demo leads for positive outlook
                demoLeads.push({ 
                    id: `lead-${campaignId}-${l}`, 
                    name: faker.person.fullName(), 
                    email: faker.internet.email(), 
                    submissionDate: faker.date.recent({days: 7}).toISOString(), // Very recent submissions
                    videosWatched: [1], 
                    status: 'New', 
                    campaignId, 
                    campaignName: campaign.name,
                    companyName: companyName 
                });
                
                // Generate recent identified visitors
                const visitorFirstName = faker.person.firstName();
                const visitorLastName = faker.person.lastName();
                identifiedVisitors.push({
                    id: `visitor-${campaignId}-${l}`,
                    companyName: faker.company.name(),
                    firstName: visitorFirstName,
                    lastName: visitorLastName,
                    title: faker.person.jobTitle(),
                    email: faker.internet.email({ firstName: visitorFirstName, lastName: visitorLastName }),
                    workEmail: faker.internet.email({ firstName: visitorFirstName, lastName: visitorLastName, provider: faker.company.name().toLowerCase().replace(/[^a-z0-9]/g, '') + '.com' }),
                    phone: faker.phone.number(),
                    mobilePhone: faker.phone.number(),
                    linkedin: `https://linkedin.com/in/${visitorFirstName.toLowerCase()}${visitorLastName.toLowerCase()}`,
                    twitter: `https://x.com/${visitorFirstName.toLowerCase()}`,
                    facebook: `https://facebook.com/${visitorFirstName.toLowerCase()}`,
                    instagram: `https://instagram.com/${visitorFirstName.toLowerCase()}`,
                    location: `${faker.location.city()}, ${faker.location.state({ abbreviated: true })}`,
                    firstVisit: faker.date.recent({ days: 14 }).toISOString(),
                    status: 'New',
                    campaignId,
                    campaignName: campaign.name,
                    sourceType: faker.helpers.arrayElement(['HVO Page', 'Video Page']),
                    sourceProspectName: prospect.name,
                    incomeRange: `$${faker.number.int({ min: 80, max: 250 })}k - $${faker.number.int({ min: 251, max: 500 })}k`
                });
            }

            const totalConversions = campaignAgents.reduce((acc, a) => acc + a.conversions, 0);
            campaign.conversionRate = numLeads > 0 ? (totalConversions / numLeads) : 0;
        }

        const customerAgentCount = agents.filter(a => customerCampaignIds.includes(a.campaignId)).length;
        
        const customer: Customer = {
            id: customerId,
            name: companyName,
            campaignCount: CAMPAIGNS_PER_CUSTOMER,
            agentCount: customerAgentCount,
            status: 'Active',
            plan: customerAgentCount < 10 ? 'SMB' : customerAgentCount < 40 ? 'Mid-Market' : 'Enterprise',
            creditsUsed: faker.number.int({min: 1000, max: 150000}),
            planSince: faker.date.past({years: 1}).toISOString(),
            renewalDate: faker.date.future({years: 1}).toISOString(),
            adminId,
            campaignIds: customerCampaignIds
        };
        customers.push(customer);

        // Generate Invoice for the customer
        const totalAmount = customer.agentCount * AVG_AGENT_PRICE_PER_MONTH;
        const invoice: Invoice = {
            id: `invoice-${customerId}`,
            customerId: customerId,
            customerName: customer.name,
            customerAddress: `${faker.location.streetAddress()}, ${faker.location.city()}, ${faker.location.state({ abbreviated: true })} ${faker.location.zipCode()}`,
            customerEmail: customerAdmin.email,
            invoiceNumber: `INV-${faker.string.numeric(5)}`,
            invoiceDate: faker.date.recent({ days: 30 }).toISOString(),
            dueDate: addDays(new Date(), 30).toISOString(),
            items: [
                {
                    description: `SDRCloud.AI - ${customer.plan} Plan (${customer.agentCount} Agents)`,
                    quantity: 1,
                    unitPrice: totalAmount,
                    total: totalAmount,
                },
            ],
            subtotal: totalAmount,
            tax: 0,
            total: totalAmount,
            status: 'Paid',
        };
        invoices.push(invoice);

        // Generate Contract for the customer
        contracts[customerId] = {
            effectiveDate: new Date(customer.planSince),
            arbitrationCity: 'San Francisco',
            arbitrationState: 'California',
            agentCount: customer.agentCount,
            creditsPerMonth: customer.creditsUsed,
            clauses: defaultClauses,
            agentTiers: [
              { tier: '1-9 Agents', price: 995, credits: 2000 },
              { tier: '10-39 Agents', price: 895, credits: 2500 },
              { tier: '40+ Agents', price: 795, credits: 3000 },
            ],
            creditTiers: [
                { tier: 'Overage', price: 0.10 }
            ],
        }
    }

    // Generate Notifications for a specific user to test the feed
    const testUserId = 'nsGtVbwZFLTPd1Pp2X9ScyNIsGl1'; // Jonny Admin
    notifications.push({ id: `notif-${testUserId}-1`, title: 'Campaign Auto-Paused', description: "Campaign 'Q4 Enterprise Push' was paused due to high bounce rate (5.2%).", timestamp: subDays(new Date(), 1).toISOString(), isRead: false, icon: 'AlertTriangle', link: '/campaigns/camp-cust-1-0', userId: testUserId });
    notifications.push({ id: `notif-${testUserId}-2`, title: 'Goal Achieved', description: "Prospect 'John Doe' has achieved the campaign goal.", timestamp: subDays(new Date(), 2).toISOString(), isRead: false, icon: 'CheckCircleIcon', link: '/prospects/prospect-camp-cust-1-0-0', userId: testUserId });
    notifications.push({ id: `notif-${testUserId}-3`, title: 'New Inbound Lead', description: "A new lead from 'Innovate Inc.' submitted the demo form.", timestamp: subDays(new Date(), 3).toISOString(), isRead: true, icon: 'Bot', link: '/demo-submissions', userId: testUserId });


    return { customers, users: [...generateUsers(), ...customerUsers], campaigns, agents, prospects, invoices, notifications, demoLeads, identifiedVisitors, reusableFlows, contracts, flowTemplates: generateFlowTemplates(), notificationTemplates: generateSystemNotificationTemplates() };
};

const allData = generateCustomersAndRelatedData(generateUsers(), generateFlowTemplates());


// --- EXPORTED GETTER FUNCTIONS ---

export async function getUsers(): Promise<UserProfile[]> {
    return Promise.resolve(allData.users);
}

export async function getUserProfile(id: string): Promise<UserProfile | null> {
    const user = allData.users.find(u => u.id === id) || null;
    return Promise.resolve(user);
}

export async function createUserProfile(id: string, data: Omit<UserProfile, 'id'>): Promise<void> {
    const newUser = { id, ...data };
    allData.users.push(newUser);
    return Promise.resolve();
}

export async function createUser(data: Omit<UserProfile, 'id'>): Promise<string> {
    const newId = `user-${allData.users.length + 1}`;
    const newUser = { ...data, id: newId };
    allData.users.push(newUser);
    return Promise.resolve(newId);
}


export async function updateUserProfile(id: string, data: Partial<UserProfile>): Promise<void> {
    const index = allData.users.findIndex(u => u.id === id);
    if (index > -1) {
        allData.users[index] = { ...allData.users[index], ...data };
    }
    return Promise.resolve();
}

export async function deleteUser(id: string): Promise<void> {
    const index = allData.users.findIndex(u => u.id === id);
    if (index > -1) {
        allData.users.splice(index, 1);
    }
    return Promise.resolve();
}

export async function getCustomers(): Promise<Customer[]> {
  return Promise.resolve(allData.customers);
}

export async function createCustomer(customerData: Omit<Customer, 'id' | 'campaignIds'>): Promise<string> {
    const newId = `cust-${allData.customers.length + 1}`;
    const newCustomer = { ...customerData, id: newId, campaignIds: [] };
    allData.customers.push(newCustomer);
    return Promise.resolve(newId);
}

export async function getCampaigns(): Promise<Campaign[]> {
  return Promise.resolve(allData.campaigns);
}

export async function getCampaign(id: string): Promise<Campaign | null> {
    const campaign = allData.campaigns.find(c => c.id === id) || null;
    return Promise.resolve(campaign);
}

export async function createCampaign(campaignData: Omit<Campaign, 'id'>): Promise<string> {
    const newId = `camp-${allData.campaigns.length + 1}`;
    const newCampaign = { ...campaignData, id: newId };
    allData.campaigns.push(newCampaign);
    return Promise.resolve(newId);
}

export async function updateCampaign(id: string, campaignData: Partial<Campaign>): Promise<void> {
    const index = allData.campaigns.findIndex(c => c.id === id);
    if (index > -1) {
        allData.campaigns[index] = { ...allData.campaigns[index], ...campaignData };
    }
    return Promise.resolve();
}


export async function getAgents(): Promise<Agent[]> {
  return Promise.resolve(allData.agents);
}

export async function getAgent(id: string): Promise<Agent | null> {
    const agent = allData.agents.find(a => a.id === id) || null;
    return Promise.resolve(agent);
}

export async function getAgentsByCampaign(campaignId: string): Promise<Agent[]> {
  const agents = allData.agents.filter(a => a.campaignId === campaignId);
  return Promise.resolve(agents);
}

export async function createAgent(agentData: Omit<Agent, 'id'>): Promise<string> {
    const newId = `agent-${allData.agents.length + 1}`;
    const newAgent = { ...agentData, id: newId };
    allData.agents.push(newAgent);
    return Promise.resolve(newId);
}

export async function getProspects(): Promise<Prospect[]> {
  return Promise.resolve(allData.prospects);
}

export async function getProspect(id: string): Promise<Prospect | null> {
    const prospect = allData.prospects.find(p => p.id === id) || null;
    return Promise.resolve(prospect);
}

export async function getProspectsByCampaign(campaignId: string): Promise<Prospect[]> {
    const prospects = allData.prospects.filter(p => p.campaignId === campaignId);
    return Promise.resolve(prospects);
}

export async function createProspect(prospectData: Omit<Prospect, 'id'>): Promise<string> {
    const newId = `prospect-${allData.prospects.length + 1}`;
    const newProspect = { ...prospectData, id: newId };
    allData.prospects.push(newProspect);
    return Promise.resolve(newId);
}

export async function updateProspect(id: string, data: Partial<Prospect>): Promise<void> {
    const index = allData.prospects.findIndex(p => p.id === id);
    if (index > -1) {
        allData.prospects[index] = { ...allData.prospects[index], ...data };
    }
    return Promise.resolve();
}

export async function deleteProspect(prospectId: string): Promise<void> {
    const index = allData.prospects.findIndex(p => p.id === prospectId);
    if (index > -1) {
        allData.prospects.splice(index, 1);
    }
    return Promise.resolve();
}


export async function getInvoices(): Promise<Invoice[]> {
  return Promise.resolve(allData.invoices);
}

export async function getInvoice(id: string): Promise<Invoice | null> {
    const invoice = allData.invoices.find(i => i.id === id) || null;
    return Promise.resolve(invoice);
}

// This function gets the editable MASTER TEMPLATES
export async function getSystemNotificationTemplates(): Promise<SystemNotification[]> {
  return Promise.resolve(allData.notificationTemplates);
}

// This function gets the generated notifications FOR a specific user.
export async function getSystemNotifications(userId?: string): Promise<SystemNotification[]> {
  if (userId) {
      return Promise.resolve(allData.notifications.filter(n => n.userId === userId));
  }
  return Promise.resolve(allData.notifications);
}

export async function updateSystemNotification(id: string, data: Partial<SystemNotification>): Promise<void> {
    const index = allData.notificationTemplates.findIndex(n => n.id === id);
    if (index > -1) {
        allData.notificationTemplates[index] = { ...allData.notificationTemplates[index], ...data };
    }
    return Promise.resolve();
}

export async function createSystemNotification(notification: SystemNotification): Promise<void> {
    allData.notificationTemplates.push(notification);
    return Promise.resolve();
}

export async function getDemoLeads(): Promise<DemoLead[]> {
  return Promise.resolve(allData.demoLeads);
}

export async function getIdentifiedVisitors(): Promise<IdentifiedVisitor[]> {
  return Promise.resolve(allData.identifiedVisitors);
}

export async function updateDemoLeadStatus(id: string, status: 'New' | 'Contacted' | 'Archived'): Promise<void> {
    const index = allData.demoLeads.findIndex(l => l.id === id);
    if (index > -1) {
        allData.demoLeads[index].status = status;
    }
    return Promise.resolve();
}

export async function updateVisitorStatus(id: string, status: 'New' | 'Contacted' | 'Archived'): Promise<void> {
    const index = allData.identifiedVisitors.findIndex(v => v.id === id);
    if (index > -1) {
        allData.identifiedVisitors[index].status = status;
    }
    return Promise.resolve();
}

export async function getFlowTemplates(): Promise<FlowTemplate[]> {
    return Promise.resolve(allData.flowTemplates);
}

export async function createFlowTemplate(templateData: Omit<FlowTemplate, 'id'>): Promise<string> {
    const newId = `template-${allData.flowTemplates.length + 1}`;
    const newTemplate = { ...templateData, id: newId };
    allData.flowTemplates.push(newTemplate);
    return Promise.resolve(newId);
}

export async function updateFlowTemplate(id: string, templateData: Partial<FlowTemplate>): Promise<void> {
    const index = allData.flowTemplates.findIndex(t => t.id === id);
    if (index > -1) {
        allData.flowTemplates[index] = { ...allData.flowTemplates[index], ...templateData };
    }
    return Promise.resolve();
}

export async function deleteFlowTemplate(id: string): Promise<void> {
    const index = allData.flowTemplates.findIndex(t => t.id === id);
    if (index > -1) {
        allData.flowTemplates.splice(index, 1);
    }
    return Promise.resolve();
}

export async function getReusableFlows(companyId?: string): Promise<ReusableFlow[]> {
  if (companyId) {
    return Promise.resolve(allData.reusableFlows.filter(f => f.companyId === companyId));
  }
  return Promise.resolve(allData.reusableFlows);
}

export async function createReusableFlow(flowData: Omit<ReusableFlow, 'id'>): Promise<string> {
    const newId = `flow-${allData.reusableFlows.length + 1}`;
    const newFlow = { ...flowData, id: newId };
    allData.reusableFlows.push(newFlow);
    return Promise.resolve(newId);
}

// --- CMS DATA FUNCTIONS (SERVER-SAFE) ---
export * from './data/client-data';

export async function getHelpArticles(): Promise<HelpCategory[]> {
    return [
        {
            category: "Getting Started",
            articles: [
                { q: "How do I create my first campaign?", a: "<p>Navigate to the 'Campaigns' page from the sidebar and click the 'Create Campaign' button. The wizard will guide you through the process of setting a goal, choosing channels, and configuring your AI agent.</p>" },
                { q: "How do I add prospects to a campaign?", a: "<p>You can add prospects in two ways: 1) Click 'Import Prospects' on the Prospects page to upload a CSV file. 2) Click 'Add Prospect' to manually enter a single lead's information.</p>" }
            ]
        },
        {
            category: "AI Agents",
            articles: [
                { q: "How do I train my AI agent?", a: "<p>You can train your agent by uploading documents in the Campaign Details page. Provide product one-pagers, case studies, or links to your website's FAQ or pricing pages. The more context you provide, the better the agent will perform.</p>" },
                { q: "Can I have multiple agents in one campaign?", a: "<p>Yes, you can assign multiple AI agents to a single campaign. This is useful for A/B testing different agent personas or outreach strategies.</p>" }
            ]
        }
    ];
}

export async function getDefaultContractData(agentCount: number, creditsUsed: number): Promise<ContractFormValues> {
  return {
    effectiveDate: new Date(),
    arbitrationCity: 'San Francisco',
    arbitrationState: 'California',
    agentCount: agentCount || 5,
    creditsPerMonth: creditsUsed || 25000,
    clauses: defaultClauses,
    agentTiers: [
      { tier: '1-9 Agents', price: 995, credits: 2000 },
      { tier: '10-39 Agents', price: 895, credits: 2500 },
      { tier: '40+ Agents', price: 795, credits: 3000 },
    ],
    creditTiers: [
        { tier: 'Overage', price: 0.10 }
    ],
  };
}

export async function getContracts(): Promise<Record<string, ContractFormValues>> {
    return Promise.resolve(allData.contracts);
}

export async function getContract(customerId: string): Promise<ContractFormValues | null> {
    const contract = allData.contracts[customerId] || null;
    return Promise.resolve(contract);
}

export async function saveContract(customerId: string, data: ContractFormValues): Promise<void> {
    allData.contracts[customerId] = data;
    return Promise.resolve();
}

// Asset Library data functions
export async function getAssets(): Promise<Asset[]> {
    const assets = await listFiles('assets/');
    localDataStore.assets = assets;
    return assets;
}

export async function addAsset(asset: Asset): Promise<void> {
    localDataStore.assets.unshift(asset);
    return Promise.resolve();
}

export async function deleteAsset(assetId: string): Promise<void> {
    await deleteFile(assetId);
    localDataStore.assets = localDataStore.assets.filter(a => a.id !== assetId);
    return Promise.resolve();
}

export async function uploadFile(file: File, path: string, onProgress?: (progress: number) => void): Promise<string> {
    return storageUploadFile(file, path, onProgress);
}

export async function getVideoTemplates(): Promise<VideoTemplate[]> {
    return Promise.resolve([
        { id: 'template-1', name: 'Standard Outreach Template' },
        { id: 'template-2', name: 'Follow-up Video Template' },
        { id: 'template-3', name: 'High-Value Offer (HVO) Template' },
    ]);
}

export async function getLandingPageTemplates(): Promise<LandingPageTemplate[]> {
    return Promise.resolve([
        { id: 'lp-template-1', name: 'Standard HVO Page' },
        { id: 'lp-template-2', name: 'Case Study Focus Page' },
        { id: 'lp-template-3', name: 'Demo Request Page' },
    ]);
}
