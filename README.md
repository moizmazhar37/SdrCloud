
# **SDRCloud.AI: Product Requirements Document (PRD)**

**Version:** 1.1
**Date:** 2024-08-02
**Status:** In Development

---

## 1. Introduction & Vision

SDRCloud.AI is a sophisticated, AI-powered sales automation platform designed to revolutionize prospect engagement. It leverages autonomous AI agents to generate personalized messages, optimize outreach in real-time, and manage prospects across multiple channels, including email, SMS, and voice. The platform's vision is to augment sales professionals, not replace them, by automating top-of-funnel activities and providing deep insights, thereby allowing sales teams to focus on building relationships and closing high-value deals.

## 2. Project Status (As of 2024-08-02)

### Completed
*   **Public-Facing Website**: All pages are implemented and editable via the CMS.
*   **Authentication & RBAC**: A robust role-based access control system is in place, including user impersonation for admins.
*   **Dashboard**: Main dashboard with separate views for SaaS Metrics (Admin) and User Performance (Customer) is complete.
*   **Asset Library**: Fully functional feature for uploading, viewing, and managing assets in Firebase Storage.
*   **AI-Assisted Outreach Composer**: Functional on the Prospect Details page, capable of generating and refining messages via AI.
*   **Prospect Management**: Core CRUD (Create, Read, Update, Delete) and import functionality for prospects is complete.
*   **AI Assistant**: The support chat for answering platform questions is functional.

### In Progress (WIP)
*   **Campaign Management**:
    *   **Done**: UI for creating and viewing campaigns.
    *   **To-Do**: Backend logic for agents to execute outreach based on campaign rules.
*   **AI Agent Management**:
    *   **Done**: UI for creating and viewing agents and their performance history.
    *   **To-Do**: Connecting agents to their underlying automation flows to make them operational.

### To-Do
*   **Website CMS (Live Editor)**: The live-preview editor for managing public site content needs to be built.
*   **Lead Inbox (Visitor Vault)**: The backend service for de-anonymizing website visitors and enriching their data needs to be implemented.
*   **High-Value Offer (HVO) Generation**: The UI to trigger and manage AI-generated landing pages is not yet built.
*   **Contracts & e-Signature**: Backend integration with a digital signature service is required.
*   **Billing Management**: Integration with a payment processor (e.g., Stripe) is needed to manage subscriptions.
*   **Third-Party Integrations**: The backend logic for syncing with CRMs like Salesforce and HubSpot needs to be implemented.

---

## 3. Terminology / Glossary

| Term                      | Definition                                                                                                                              |
| :------------------------ | :-------------------------------------------------------------------------------------------------------------------------------------- |
| **AI Agent**              | An autonomous entity assigned to a campaign. It executes outreach across channels based on the campaign's configuration and rules.         |
| **Campaign**              | The primary container for an outreach effort, defining goals, rules, channels, and assets for its assigned AI Agents.                     |
| **Prospect**              | An individual (lead) that AI agents contact. Prospects have detailed profiles and interaction timelines.                                  |
| **Channel**               | A method of communication used by AI Agents (e.g., Email, SMS, Voice).                                                                  |
| **Asset Library**         | A centralized, cloud-based repository for storing, managing, and sharing assets (images, videos, documents) used in campaigns.            |
| **Visitor Vault**         | A feature that de-anonymizes anonymous website visitors, identifying the companies they work for and enriching their data.                |
| **High-Value Offer (HVO)**| A personalized, one-to-one landing page or video created by an AI Agent, tailored specifically to a high-value prospect.                  |
| **Engagement Score**      | A numerical value (0-100) that represents a prospect's level of engagement based on their interactions.                                   |
| **RBAC**                  | Role-Based Access Control. The system of permissions governing what a user can see and do within the application.                         |
| **Impersonation**         | A feature allowing high-level users (e.g., Owner, Admin) to view the application from the perspective of another user for support.        |

## 4. Feature Mind Map (Text Representation)

This mind map outlines the application's features, organized by user accessibility and function.

- **SDRCloud.AI Platform**
    - **Public-Facing Website**
        - Home Page
        - Platform Features Page
        - Personalized Videos Page
        - Personalized Landing Pages Page
        - Visitor Vault Page
        - Pricing Page
        - About Us, Careers, Contact
        - Legal (Terms, Privacy, Accessibility)
        - Watch Demo (Gated Content)
        - Login / Signup
    - **Authenticated Application (`/dashboard`)**
        - **Core Navigation (Role-Dependent)**
            - `Dashboard`: SaaS Metrics (Admin/Team) vs. User Performance (Customer)
            - `Campaigns`: View List, Create New, View Details
            - `AI Agents`: View List, Create New, View Details
            - `Automation`: Flow Templates, Reusable Flows
            - `Prospects`: View List, Create New, Import (CSV), View Details
            - `Lead Inbox`: Identified Visitors, Demo Submissions
            - `Asset Library`: View, Upload, Search, Delete Assets
            - `Support`: Knowledge Base, New Ticket, AI Assistant
            - `Notifications`: View personal notifications
            - `Settings`: User Profile, Company Settings, etc.
        - **Admin & Owner Features**
            - `Manage Accounts`: View, Create, and Manage all customer accounts.
            - `Website CMS`: Live editor for all public-facing pages.
            - `Asset Library`: Full access to upload, manage, and delete all assets.
            - **Settings Sub-menu**
                - `User Management`: Manage all users across all accounts.
                - `Contracts & Signatures`: Create and manage customer contracts.
                - `Manage Automations`: Manage core AI Flow Templates.
                - `Manage Notifications`: Configure system-wide notification templates.
                - `Legal Documents`: Manage Terms of Service, Privacy Policy, etc.
        - **Customer-Facing Features**
            - **Campaign Management**
                - Create Campaign Wizard (Multi-step process)
                - Campaign Details View (Analytics, Agent Management, Training Docs)
            - **AI Agent Management**
                - Create Agent Form
                - Agent Details View (Performance Analytics, Assigned Prospects)
            - **Prospect Management**
                - Prospect List (Search, Filter, Sort)
                - Prospect Details View (360° View, AI Summary, Timeline, Manual Outreach)
                - Import Wizard (Upload, Column Mapping, Review)
            - **Lead Inbox**
                - View Identified Visitors -> Open Enriched Lead Card
                - View Demo Submissions
            - **Settings Sub-menu**
                - `Profile`: Manage personal details.
                - `Manage Users`: (Customer Admin only) Manage their own company's users.
                - `Billing`: (Customer Admin only) View invoices and subscription details.
                - `Integrations`: (Customer Admin only) Connect to CRM, Slack, etc.

## 5. Data Schemas

These schemas define the core data structures for the application.

```typescript
// /src/lib/types.ts

// User & Role Management
type UserRole = 'Owner' | 'Admin' | 'Team Owner' | 'Team Admin' | 'Customer Admin' | 'Customer User';

interface UserProfile {
  id: string; // Firebase UID
  name: string;
  email: string;
  avatarUrl: string;
  role: UserRole;
  companyId?: string; // Links to Customer ID
  companyName?: string;
}

// Customer Account
type CustomerStatus = "Active" | "Trial" | "Suspended" | "Inactive";
type CustomerPlan = "Enterprise" | "Mid-Market" | "SMB";

interface Customer {
  id: string;
  name: string;
  status: CustomerStatus;
  plan: CustomerPlan;
  agentCount: number;
  creditsUsed: number;
  planSince: string; // ISO Date
  renewalDate: string; // ISO Date
  adminId: string; // SDRCloud Admin responsible
}

// Campaign & Agent
interface Campaign {
  id:string;
  name: string;
  goal: string;
  status: 'Active' | 'Paused' | 'Completed';
  companyName: string;
  channels: { email: boolean; sms: boolean; voice: boolean; };
  creativeTools: { video: boolean; landingPage: boolean; };
  documents?: { name: string; path: string; }[];
}

interface Agent {
  id: string;
  name: string;
  campaignId: string;
  sellerName: string; // The human this agent works for
  status: 'Active' | 'Paused';
  performanceHistory: {
    month: string; // "Jan 24"
    prospectsEngaged: number;
    conversions: number;
  }[];
}

// Prospect & Interactions
interface Interaction {
  id: string;
  type: 'email' | 'sms' | 'voice' | 'video' | 'webpage' | 'note';
  timestamp: string; // ISO Date
  description: string;
  details?: Record<string, string | number>;
  icon: string; // Lucide icon name
}

interface Prospect {
  id: string;
  name: string;
  title: string;
  company: string;
  email: string;
  phone: string;
  avatarUrl: string;
  agentName: string;
  campaignId: string;
  status: 'New' | 'Engaged' | 'Contacted' | 'Converted' | 'Not Interested';
  score: number;
  lastContacted: string; // "Today", "2 days ago", etc.
  interactionHistory: Interaction[];
}

// Asset Management
interface Asset {
  id: string; // Corresponds to Firebase fullPath
  name: string;
  url: string; // Public download URL
  size: number; // In bytes
  type: 'image' | 'video' | 'document' | 'other';
  createdAt: string; // ISO Date
}
```

## 6. Feature Specifications

### 6.1. Feature: Asset Library

- **User Story**: As an Admin or Owner, I want a central place to upload, view, and manage all shared assets (images, documents, videos) for campaigns so that my team can easily reuse content.
- **Access Control**: Limited to 'Owner' and 'Admin' roles.

#### Frontend (UI/UX) - `src/app/(dashboard)/asset-library/page.tsx`

- **Main View**:
    - A page located at `/asset-library`.
    - Displays a prominent "Upload Asset" button.
    - Features a search input to filter assets by name.
    - Includes tabs to filter assets by type: "All", "Image", "Video", "Document".
    - Presents assets in a responsive grid of `AssetCard` components.
    - If no assets are found, a clear message is displayed.
    - Shows a `AssetLibrarySkeleton` loader while fetching data.

- **Asset Card (`AssetCard` component)**:
    - Displays a thumbnail preview of the asset. For non-images, a relevant icon (e.g., `Video`, `FileText`) is shown.
    - Shows the asset's `name`, `size` (formatted, e.g., "2.1 MB"), and `createdAt` date.
    - On hover, reveals a dropdown menu with options: "Copy URL", "Download", and "Delete".

- **Upload Dialog (`UploadAssetDialog` component)**:
    - A modal dialog triggered by the "Upload Asset" button.
    - Contains a drag-and-drop area (`react-dropzone`) for file uploads.
    - Shows the selected file's name.
    - During upload, displays a `Progress` bar showing the percentage complete.
    - Displays an `Alert` with an error message inside the dialog if the upload fails.
    - Disables upload/cancel buttons during the upload process.
    - On successful upload, the dialog closes, and the asset grid refreshes.

#### Backend (Logic) - `src/lib/data.ts` & `src/lib/firebase/storage.ts`

- **`getAssets()` function**:
    - Calls `listFiles('assets/')` from `storage.ts`.
    - `listFiles` uses the Firebase Storage SDK's `listAll` to get all files in the `assets/` directory.
    - For each file, it fetches metadata (`getMetadata`) and the public download URL (`getDownloadURL`).
    - It maps this data to the `Asset` type and returns an array of asset objects, sorted by creation date.

- **`uploadFile()` function**:
    - Takes a `File` object, a `path` string, and an optional `onProgress` callback.
    - Uses Firebase Storage SDK's `uploadBytesResumable` to upload the file to the specified path.
    - Uses the `on('state_changed')` listener to calculate and report the upload progress via the `onProgress` callback.
    - On success, it resolves with the public `downloadURL`.
    - On failure, it rejects with a detailed error message, handling specific Firebase error codes (e.g., `storage/unauthorized`).

- **`deleteAsset()` function**:
    - Takes the asset's `id` (which is its full path in storage).
    - Calls `deleteFile(id)` from `storage.ts`.
    - `deleteFile` uses the Firebase Storage SDK's `deleteObject` to permanently remove the file from the bucket.

### 6.2. Feature: AI-Assisted Outreach Composer

- **User Story**: As a sales user viewing a prospect, I want to manually send a message, using AI to help me generate or refine the content, so I can make a timely and effective intervention.
- **Access Control**: Available on the Prospect Details page (`/prospects/[id]`) for all roles with access to prospects.

#### Frontend (UI/UX) - `src/components/prospects/outreach-composer.tsx`

- **Main View**:
    - A `Card` component on the Prospect Details page.
    - Contains a `Select` dropdown to choose the outreach channel: "Email", "SMS", or "Voice Script".
    - A `Textarea` for composing the message.
- **AI Action Buttons**:
    - **"Generate with AI"**:
        - Disabled while a request is in progress.
        - Triggers the `handleGenerateMessage` server action.
        - Populates the `Textarea` with the AI-generated response.
    - **"Refine with AI"**:
        - Disabled if the textarea is empty or a request is in progress.
        - Triggers the `handleOptimizeMessage` server action.
        - Replaces the `Textarea` content with the optimized version and may change the selected channel.
- **Send Action**:
    - A primary "Send from [Agent Name]" `Button`.
    - Disabled if the textarea is empty or a request is in progress.
    - On click, it logs the interaction to the prospect's timeline, clears the textarea, and shows a success toast.

#### Backend (Logic) - `src/lib/actions/prospects.ts` & `src/ai/flows/*`

- **`handleGenerateMessage(data)` Server Action**:
    - Validates input using a Zod schema.
    - Calls the `generatePersonalizedMessages` Genkit flow.
    - The flow takes the prospect's profile, interaction history, campaign goals, and desired message type.
    - It uses a structured prompt with the `gemini-1.5-pro-latest` model to generate a personalized message.
    - The flow returns a `GeneratePersonalizedMessagesOutput` object containing the `message` string.

- **`handleOptimizeMessage(data)` Server Action**:
    - Validates input using a Zod schema.
    - Calls the `optimizeContentRealTime` Genkit flow.
    - The flow takes the prospect's real-time engagement data (open rates, etc.), the current draft message, and the current channel.
    - It uses a structured prompt to analyze the data and recommend an optimized message and a potentially different, more effective channel.
    - The flow returns an `OptimizeContentRealTimeOutput` object with the `optimizedMessage` and `recommendedChannel`.

- **On Send Logic**:
    - The client-side `onSend` function calls `updateProspect` from `src/lib/data.ts`.
    - It constructs a new `Interaction` object with the message content and current timestamp.
    - It prepends this new interaction to the prospect's `interactionHistory` array and updates the `lastContacted` timestamp.
    - `updateProspect` saves the entire updated prospect object back to the data store.

    