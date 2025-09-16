


'use client';

import type { HomePageFormValues, AboutPageFormValues, CareersPageFormValues, ContactPageFormValues, CookieBannerFormValues, FaqPageFormValues, LandingPageFormValues, LegalDocument, PersonalizedVideosPageFormValues, PlatformPageFormValues, PricingPageFormValues, VisitorVaultPageFormValues, WatchDemoPageFormValues } from '@/lib/types';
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

// --- Client-side data functions using localStorage ---

const getFromLocalStorage = <T>(key: string, defaultValue: T): T => {
    if (typeof window === 'undefined') {
        return defaultValue;
    }
    const stored = window.localStorage.getItem(key);
    if (stored) {
        try {
            return JSON.parse(stored);
        } catch (e) {
            console.error("Failed to parse localStorage item", e);
            return defaultValue;
        }
    }
    return defaultValue;
}

const updateLocalStorage = <T>(key: string, data: T): void => {
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(key, JSON.stringify(data));
    }
}

// --- HOME ---
export async function getHomePageContent(): Promise<HomePageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_home', homeData));
}
export async function updateHomePageContent(data: HomePageFormValues): Promise<void> {
    updateLocalStorage('cms_home', data);
    return Promise.resolve();
};

// --- ABOUT ---
export async function getAboutPageContent(): Promise<AboutPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_about', aboutData));
}
export async function updateAboutPageContent(data: AboutPageFormValues): Promise<void> {
    updateLocalStorage('cms_about', data);
    return Promise.resolve();
}

// --- CAREERS ---
export async function getCareersPageContent(): Promise<CareersPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_careers', careersData));
}
export async function updateCareersPageContent(data: CareersPageFormValues): Promise<void> {
    updateLocalStorage('cms_careers', data);
    return Promise.resolve();
}

// --- CONTACT ---
export async function getContactPageContent(): Promise<ContactPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_contact', contactData));
}
export async function updateContactPageContent(data: ContactPageFormValues): Promise<void> {
    updateLocalStorage('cms_contact', data);
    return Promise.resolve();
}

// --- FAQ ---
export async function getFaqPageContent(): Promise<FaqPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_faq', faqData));
}
export async function updateFaqPageContent(data: FaqPageFormValues): Promise<void> {
    updateLocalStorage('cms_faq', data);
    return Promise.resolve();
}

// --- LEGAL ---
export async function getLegalDocs(): Promise<LegalDocument[]> {
    return Promise.resolve(getFromLocalStorage('cms_legal', legalData).docs);
}
export async function updateLegalDocs(docs: LegalDocument[]): Promise<void> {
    updateLocalStorage('cms_legal', { docs });
    return Promise.resolve();
}
export async function updateLegalDoc(doc: LegalDocument): Promise<void> {
    const legalContent = getFromLocalStorage('cms_legal', legalData);
    const docIndex = legalContent.docs.findIndex(d => d.id === doc.id);
    if (docIndex > -1) {
        legalContent.docs[docIndex] = doc;
    } else {
        legalContent.docs.push(doc);
    }
    updateLocalStorage('cms_legal', legalContent);
    return Promise.resolve();
}
export async function createLegalDoc(doc: Omit<LegalDocument, 'id'>): Promise<string> {
    const newId = `doc-${Date.now()}`;
    const newDoc = { ...doc, id: newId, lastUpdated: new Date().toISOString() };
    const legalContent = getFromLocalStorage('cms_legal', legalData);
    legalContent.docs.push(newDoc);
    updateLocalStorage('cms_legal', legalContent);
    return Promise.resolve(newId);
}

// --- COOKIE BANNER ---
export async function getCookieBannerContent(): Promise<CookieBannerFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_cookies', cookieData));
}
export async function updateCookieBannerContent(data: CookieBannerFormValues): Promise<void> {
    updateLocalStorage('cms_cookies', data);
    return Promise.resolve();
}

// --- PLATFORM ---
export async function getPlatformPageContent(): Promise<PlatformPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_platform', platformData));
}
export async function updatePlatformPageContent(data: PlatformPageFormValues): Promise<void> {
    updateLocalStorage('cms_platform', data);
    return Promise.resolve();
}

// --- PERSONALIZED VIDEOS ---
export async function getPersonalizedVideosPageContent(): Promise<PersonalizedVideosPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_personalizedVideos', personalizedVideosData));
}
export async function updatePersonalizedVideosPageContent(data: PersonalizedVideosPageFormValues): Promise<void> {
    updateLocalStorage('cms_personalizedVideos', data);
    return Promise.resolve();
}

// --- PERSONALIZED LANDING PAGES ---
export async function getPersonalizedLandingPagesContent(): Promise<LandingPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_personalizedLandingPages', personalizedLandingPagesData));
}
export async function updatePersonalizedLandingPagesContent(data: LandingPageFormValues): Promise<void> {
    updateLocalStorage('cms_personalizedLandingPages', data);
    return Promise.resolve();
}

// --- VISITOR VAULT ---
export async function getVisitorVaultPageContent(): Promise<VisitorVaultPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_visitorVault', visitorVaultData));
}
export async function updateVisitorVaultPageContent(data: VisitorVaultPageFormValues): Promise<void> {
    updateLocalStorage('cms_visitorVault', data);
    return Promise.resolve();
}

// --- WATCH DEMO ---
export async function getWatchDemoPageContent(): Promise<WatchDemoPageFormValues> {
    return Promise.resolve(getFromLocalStorage('cms_watchDemo', watchDemoData));
}
export async function updateWatchDemoPageContent(data: WatchDemoPageFormValues): Promise<void> {
    updateLocalStorage('cms_watchDemo', data);
    return Promise.resolve();
}

// --- PRICING ---
export async function getPricingPageContent(): Promise<PricingPageFormValues> {
    const data = getFromLocalStorage('cms_pricing', pricingData);
    const formattedTiers = data.tiers.map((t: any) => ({...t, features: (t.features || []).map((f: any) => (typeof f === 'string' ? {value: f} : f))}))
    return Promise.resolve({ ...data, tiers: formattedTiers });
}
export async function updatePricingPageContent(data: PricingPageFormValues): Promise<void> {
    const dataToSave = { ...data, tiers: data.tiers.map((t: any) => ({ ...t, features: t.features.map((f: any) => f.value) })) };
    updateLocalStorage('cms_pricing', dataToSave);
    return Promise.resolve();
}

