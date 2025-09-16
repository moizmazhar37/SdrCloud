

import type { UserProfile, UserRole } from '@/hooks/use-role';
import { z } from 'zod';

export type Interaction = {
  id: string;
  type: 'email' | 'sms' | 'voice' | 'video' | 'webpage' | 'note' | 'support_ticket';
  timestamp: string;
  description: string;
  details?: Record<string, string | number>;
  icon: string;
};

export type Asset = {
  id: string; // fullPath
  name: string;
  url: string;
  size: number;
  type: 'image' | 'video' | 'document' | 'other';
  createdAt: string; // ISO date string
};

export type Prospect = {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  avatarUrl: string;
  agentName: string;
  campaignId: string;
  status: 'New' | 'Engaged' | 'Contacted' | 'Converted' | 'Not Interested' | 'Awaiting Re-engagement';
  score: number;
  lastContacted: string;
  interactionHistory: Interaction[];
  engagementData: {
    emailOpenRate: number;
    clickThroughRate: number;
    smsResponseRate: number;
    voiceCallDuration: number;
    preferredChannel: string;
    interactionHistory?: string[];
  };
};

export type CampaignDocument = {
  name: string;
  path: string;
}

export type Campaign = {
  id: string;
  name: string;
  goal: string;
  status: 'Active' | 'Paused' | 'Completed';
  prospects: number;
  conversionRate: number;
  sellerName?: string;
  companyName: string;
  channels: {
    email: boolean;
    sms: boolean;
    voice: boolean;
  };
  creativeTools: {
    video: boolean;
    landingPage: boolean;
  };
  videoTemplate?: string;
  landingPageTemplate?: string;
  documents?: CampaignDocument[];
};

export type DemoLead = {
  id: string;
  name: string;
  email: string;
  submissionDate: string; // ISO Date string
  videosWatched: number[]; // Array of video IDs
  status: 'New' | 'Contacted' | 'Archived';
  campaignId: string;
  campaignName: string;
  companyName?: string;
};

export type IdentifiedVisitor = {
  id: string;
  companyName: string;
  location: string;
  firstVisit: string; // ISO Date string
  status: 'New' | 'Contacted' | 'Archived';
  campaignId: string;
  campaignName: string;
  sourceType: 'HVO Page' | 'Video Page';
  sourceProspectName: string;
  // Enriched Data
  firstName?: string;
  lastName?: string;
  title?: string;
  email?: string;
  workEmail?: string;
  phone?: string;
  mobilePhone?: string;
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  incomeRange?: string;
  birthDate?: string; // ISO Date string
};

export type SystemNotification = {
  id: string;
  title: string;
  description: string;
  icon: string; // Store icon name as string
  channel: 'Email' | 'In-App';
  status: 'Active' | 'Draft';
  subject?: string;
  body: string;
  variables: string[];
  // These fields are for generated notifications, not templates
  timestamp?: string; // ISO date string
  isRead?: boolean;
  link?: string;
  userId?: string;
};


export type HelpArticle = {
  q: string;
  a: string;
};

export type HelpCategory = {
  category: string;
  articles: HelpArticle[];
};

export type Agent = {
  id: string;
  name: string;
  sellerName: string;
  campaignId: string;
  campaignName: string;
  companyName: string;
  prospectsReached: number;
  conversions: number;
  status: 'Active' | 'Paused';
  performanceHistory: {
    month: string;
    creditsUsed: number;
    prospectsEngaged: number;
    conversions: number;
  }[];
};

export type CustomerStatus = "Active" | "Trial" | "Suspended" | "Inactive";
export type CustomerPlan = "Enterprise" | "Mid-Market" | "SMB";

export type Customer = {
  id: string;
  name: string;
  campaignCount: number;
  agentCount: number;
  status: CustomerStatus;
  plan: CustomerPlan;
  creditsUsed: number;
  planSince: string; // ISO Date string
  renewalDate: string; // ISO Date string
  adminId: string; // Assigned SDRCloud Admin
  campaignIds?: string[];
};

export type LegalDocument = {
  id: string;
  title: string;
  slug?: string;
  content: string;
  visibility: 'public' | 'in-app' | 'both';
  status: 'Active' | 'Draft';
  lastUpdated: string; // ISO date string
};

export type FlowTemplate = {
    id: string;
    name: string;
    description: string;
    icon: string;
};

export type ReusableFlow = {
    id: string;
    name: string;
    templateId: string;
    templateName: string;
    companyId: string;
    createdBy: string; // User ID
    createdAt: string; // ISO Date string
    agentCount: number;
};

export type CollectionName = 'customers' | 'users' | 'campaigns' | 'agents' | 'prospects' | 'invoices' | 'systemNotifications' | 'demoLeads' | 'identifiedVisitors' | 'flowTemplates' | 'reusableFlows';

export type ContractStatus = 'Pending' | 'Created';
export type SignatureStatus = 'N/A' | 'Sent' | 'Signed';

export type CustomerContract = Customer & {
    contractStatus: ContractStatus;
    signatureStatus: SignatureStatus;
    views: number;
    lastViewed: string | null;
}

const agentTierSchema = z.object({
  tier: z.string(),
  price: z.number(),
  credits: z.number(),
});

const creditTierSchema = z.object({
  tier: z.string(),
  price: z.number(),
});

const contractFormSchema = z.object({
  effectiveDate: z.date(),
  arbitrationCity: z.string().min(1, 'City is required.'),
  arbitrationState: z.string().min(1, 'State is required.'),
  agentCount: z.number().min(1, 'Agent count is required.'),
  creditsPerMonth: z.number().min(1, 'Credits are required.'),
  clauses: z.object({
    subscriptionGrant: z.string().min(1, 'Subscription grant clause is required.'),
    term: z.string().min(1, 'Term clause is required.'),
    terminationForCause: z.string().min(1, 'Termination for cause clause is required.'),
    terminationForInsolvency: z.string().min(1, 'Termination for insolvency clause is required.'),
    effectOfTermination: z.string().min(1, 'Effect of termination clause is required.'),
    limitationOfLiability: z.string().min(1, 'Limitation of liability clause is required.'),
    confidentiality: z.string().min(1, 'Confidentiality clause is required.'),
  }),
  agentTiers: z.array(agentTierSchema),
  creditTiers: z.array(creditTierSchema),
});

export type ContractFormValues = z.infer<typeof contractFormSchema>;

const platformPillarSchema = z.object({
    title: z.string().min(1, 'Title is required.'),
    description: z.string().min(1, 'Description is required.'),
    image: z.string().url('Please provide an image URL.'),
});

const coreFeatureSchema = z.object({
    title: z.string().min(1, 'Title is required.'),
    description: z.string().min(1, 'Description is required.'),
});

const platformPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  platformPillars: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(platformPillarSchema),
  }),
  coreFeatures: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(coreFeatureSchema),
  }),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    buttonText: z.string().min(1, 'Button text is required.'),
    buttonLink: z.string().url('Please enter a valid URL.'),
  }),
});

export type PlatformPageFormValues = z.infer<typeof platformPageSchema>;

const urlOrRelativePath = z.string().refine(value => {
    if (!value) return true; // Allow empty string
    return /^\/([a-zA-Z0-9-._~:/?#[\]@!$&'()*+,;=%]*|)$/.test(value) || /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/.test(value);
}, {
    message: 'Please enter a valid URL or a relative path starting with /',
});

const testimonialSchema = z.object({
  quote: z.string().min(1, 'Quote is required.'),
  name: z.string().min(1, 'Name is required.'),
  title: z.string().min(1, 'Title is required.'),
  avatar: z.string().url('Please provide a valid URL.'),
});

const homePageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    cta1: z.string().min(1, 'CTA text is required.'),
    cta1_link: urlOrRelativePath,
    cta2: z.string().min(1, 'CTA text is required.'),
    cta2_link: urlOrRelativePath,
    image: z.string().url('Please provide an image URL.'),
  }),
  features: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
      title: z.string().min(1, 'Title is required.'),
      description: z.string().min(1, 'Description is required.'),
    })).min(3).max(3),
  }),
  howItWorks: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    image: z.string().url('Please provide an image URL.'),
    steps: z.array(z.object({
      title: z.string().min(1, 'Title is required.'),
      description: z.string().min(1, 'Description is required.'),
    })).min(3).max(3),
  }),
  omniChannel: z.object({
      title: z.string().min(1, 'Title is required.'),
      subtitle: z.string().min(1, 'Subtitle is required.'),
      items: z.array(z.object({
          label: z.string().min(1, 'Label is required.')
      })).min(6).max(6),
      singleViewTitle: z.string().min(1, 'Title is required.'),
      singleViewSubtitle: z.string().min(1, 'Subtitle is required.'),
      singleViewImage: z.string().url('Please provide an image URL.'),
  }),
  testimonials: z.array(testimonialSchema),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    cta1_text: z.string().min(1, 'Button text is required.'),
    cta1_link: urlOrRelativePath,
    cta2_text: z.string().min(1, 'Button text is required.'),
    cta2_link: urlOrRelativePath,
  }),
});

export type HomePageFormValues = z.infer<typeof homePageSchema>;

const personalizedVideosPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    ctaText: z.string().min(1, 'CTA text is required.'),
    ctaLink: z.string().url('Please enter a valid URL.'),
  }),
  howItWorks: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    steps: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
        image: z.string().url('Please provide an image URL.'),
        imageHint: z.string(),
    })),
  }),
  benefits: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
    })),
  }),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    buttonText: z.string().min(1, 'Button text is required.'),
    buttonLink: z.string().url('Please enter a valid URL.'),
  }),
});

export type PersonalizedVideosPageFormValues = z.infer<typeof personalizedVideosPageSchema>;

const landingPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    cta1_text: z.string().min(1, 'Button text is required.'),
    cta1_link: z.string().url('Please enter a valid URL.'),
    cta2_text: z.string().min(1, 'Button text is required.'),
    cta2_link: z.string().url('Please enter a valid URL.'),
  }),
  features: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
        image: z.string().url('Please provide an image URL.'),
    })),
  }),
  benefits: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
    })),
  }),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    buttonText: z.string().min(1, 'Button text is required.'),
    buttonLink: z.string().url('Please enter a valid URL.'),
  }),
});

export type LandingPageFormValues = z.infer<typeof landingPageSchema>;


const visitorVaultPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    cta1_text: z.string().min(1, 'Button text is required.'),
    cta1_link: z.string().url('Please enter a valid URL.'),
    cta2_text: z.string().min(1, 'Button text is required.'),
    cta2_link: z.string().url('Please enter a valid URL.'),
  }),
  howItWorks: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
    })),
  }),
  features: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
        title: z.string().min(1, 'Title is required.'),
        description: z.string().min(1, 'Description is required.'),
    })),
  }),
  finalCta: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    buttonText: z.string().min(1, 'Button text is required.'),
    buttonLink: z.string().url('Please enter a valid URL.'),
  }),
});

export type VisitorVaultPageFormValues = z.infer<typeof visitorVaultPageSchema>;

const videoSchema = z.object({
  id: z.number(),
  title: z.string().min(1, 'Title is required.'),
  description: z.string().min(1, 'Description is required.'),
  duration: z.string().min(1, 'Duration is required.'),
  image: z.string().url('Please enter a valid image URL.'),
  imageHint: z.string().optional(),
  videoUrl: z.string().url('Please enter a valid video URL.'),
});

const watchDemoPageSchema = z.object({
  gate: z.object({
    title: z.string().min(1, 'Gate title is required.'),
    subtitle: z.string().min(1, 'Gate subtitle is required.'),
  }),
  videos: z.array(videoSchema),
});

export type WatchDemoPageFormValues = z.infer<typeof watchDemoPageSchema>;

const pricingTierSchema = z.object({
  name: z.string().min(1, 'Tier name is required.'),
  tierLabel: z.string().optional(),
  monthlyPrice: z.number().min(0),
  minAgents: z.number().min(1),
  maxAgents: z.number().min(1),
  creditsPerAgent: z.number().min(0),
  description: z.string().min(1, 'Description is required.'),
  features: z.array(z.object({ value: z.string().min(1, 'Feature cannot be empty.') })),
  cta: z.string().min(1, 'CTA text is required.'),
});

const pricingPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  tiers: z.array(pricingTierSchema),
});

export type PricingPageFormValues = z.infer<typeof pricingPageSchema>;

const aboutPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  mission: z.object({
    title: z.string().min(1, 'Title is required.'),
    description: z.string().min(1, 'Description is required.'),
    image: z.string().url('Please provide an image URL.'),
    imageHint: z.string().optional(),
  }),
  coreValues: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
    items: z.array(z.object({
      title: z.string().min(1, 'Title is required.'),
      description: z.string().min(1, 'Description is required.'),
    })),
  }),
});

export type AboutPageFormValues = z.infer<typeof aboutPageSchema>;

const jobOpeningSchema = z.object({
  title: z.string().min(1, 'Title is required.'),
  department: z.string().min(1, 'Department is required.'),
  location: z.string().min(1, 'Location is required.'),
  description: z.string().min(1, 'Description is required.'),
  applyLink: z.string().url('Please enter a valid URL.'),
});

const careersPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  jobOpenings: z.array(jobOpeningSchema),
});

export type CareersPageFormValues = z.infer<typeof careersPageSchema>;

const cookieCategorySchema = z.object({
  id: z.string(),
  name: z.string().min(1, 'Category name is required.'),
  description: z.string().min(1, 'Description is required.'),
  isEditable: z.boolean().default(true),
  isEnabled: z.boolean().default(true),
});

const cookieBannerSchema = z.object({
  bannerStyle: z.enum(['bar', 'dialog', 'none']),
  position: z.enum(['bottom-left', 'bottom-center', 'bottom-right']),
  mainTitle: z.string().min(1, 'Title is required.'),
  mainDescription: z.string().min(1, 'Description is required.'),
  acceptButtonText: z.string().min(1, 'Button text is required.'),
  declineButtonText: z.string().min(1, 'Button text is required.'),
  manageButtonText: z.string().min(1, 'Button text is required.'),
  preferencesTitle: z.string().min(1, 'Title is required.'),
  preferencesDescription: z.string().min(1, 'Description is required.'),
  saveButtonText: z.string().min(1, 'Button text is required.'),
  cookieCategories: z.array(cookieCategorySchema),
});

export type CookieBannerFormValues = z.infer<typeof cookieBannerSchema>;

const contactPageSchema = z.object({
  hero: z.object({
    title: z.string().min(1, 'Title is required.'),
    subtitle: z.string().min(1, 'Subtitle is required.'),
  }),
  contactInfo: z.object({
    address: z.string().min(1, 'Address is required.'),
    generalEmail: z.string().email('Please enter a valid email.'),
    salesEmail: z.string().email('Please enter a valid email.'),
    phone: z.string().min(1, 'Phone number is required.'),
  }),
});

export type ContactPageFormValues = z.infer<typeof contactPageSchema>;

const faqItemSchema = z.object({
  question: z.string().min(5, 'Question must be at least 5 characters long.'),
  answer: z.string().min(10, 'Answer must be at least 10 characters long.'),
});

const faqPageSchema = z.object({
  faqs: z.array(faqItemSchema),
});

export type FaqPageFormValues = z.infer<typeof faqPageSchema>;

export type VideoTemplate = {
  id: string;
  name: string;
};

export type LandingPageTemplate = {
  id: string;
  name: string;
};

export type { UserProfile, UserRole };
