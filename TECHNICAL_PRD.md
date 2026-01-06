# Technical Product Requirements Document
## TopLine 2.0 - AI-Powered Sales Operations Platform

**Document Version:** 1.0  
**Last Updated:** December 28, 2024  
**Status:** Active Development  
**Target Release:** Q1 2026 MVP (March 31, 2026)  
**Audience:** Internal Development Team  
**Parent Documents:** PRODUCT_REQUIREMENTS.md, TECHNICAL_ARCHITECTURE.md

---

## Table of Contents

1. [Document Overview](#1-document-overview)
2. [Technical Requirements by Milestone](#2-technical-requirements-by-milestone)
3. [Epics & Acceptance Criteria](#3-epics--acceptance-criteria)
4. [API Contracts & TypeScript Interfaces](#4-api-contracts--typescript-interfaces)
5. [Data Model Specifications](#5-data-model-specifications)
6. [Non-Functional Requirements](#6-non-functional-requirements)
7. [Testing Requirements](#7-testing-requirements)
8. [Error Handling & Edge Cases](#8-error-handling--edge-cases)
9. [Dependency & Integration Matrix](#9-dependency--integration-matrix)
10. [Appendix](#10-appendix)

---

## 1. Document Overview

### 1.1 Purpose

This Technical PRD bridges the gap between the business-focused Product Requirements Document and the deep technical specifications in the Technical Architecture Document. It provides:

- **Epics with acceptance criteria** for sprint planning
- **TypeScript interface definitions** for API contracts
- **SQL DDL and ERD diagrams** for database implementation
- **Non-functional requirements** with specific thresholds
- **Testing requirements** and acceptance criteria

### 1.2 Document Relationships

```
┌─────────────────────────────────────────────────────────────────────────┐
│                          DOCUMENT HIERARCHY                              │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │              PRODUCT_REQUIREMENTS.md (PRD)                       │    │
│  │                                                                  │    │
│  │  • Business vision & value proposition                          │    │
│  │  • User personas & flows                                        │    │
│  │  • Feature requirements (what)                                  │    │
│  │  • Success metrics & adoption strategy                          │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                               │                                          │
│                               ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │              TECHNICAL_PRD.md (This Document)                    │    │
│  │                                                                  │    │
│  │  • Epics with acceptance criteria                               │    │
│  │  • API contracts (TypeScript interfaces)                        │    │
│  │  • Data model specifications (DDL + ERD)                        │    │
│  │  • Non-functional requirements                                  │    │
│  │  • Testing requirements                                         │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                               │                                          │
│                               ▼                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │              TECHNICAL_ARCHITECTURE.md                           │    │
│  │                                                                  │    │
│  │  • System architecture diagrams                                 │    │
│  │  • Technology stack decisions                                   │    │
│  │  • Implementation patterns (how)                                │    │
│  │  • Security & infrastructure                                    │    │
│  └─────────────────────────────────────────────────────────────────┘    │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 1.3 Key Stakeholders

| Role | Responsibility |
|------|----------------|
| **Engineering Lead** | Technical decisions, architecture alignment |
| **Full Stack Developers** | Feature implementation, API development |
| **AI/ML Engineer** | AI integration, prompt engineering, RAG pipeline |
| **QA Engineer** | Test planning, acceptance validation |
| **DevOps** | Infrastructure, deployment, monitoring |

---

## 2. Technical Requirements by Milestone

### 2.1 Milestone 1 (January 31, 2026)

| Category | Requirement | Priority | Complexity |
|----------|-------------|----------|------------|
| **AUTH-001** | Email/password authentication with session management | P0 | Medium |
| **AUTH-002** | RBAC with 4 roles (Admin, Manager, AE, Viewer) | P0 | High |
| **AUTH-003** | Audit logging for all authenticated actions | P0 | Medium |
| **AUTH-004** | Session timeout and refresh token handling | P1 | Medium |
| **DATA-001** | FuturiOS/FDP API connection for prospect data | P0 | High |
| **DATA-002** | ZoomInfo MCP integration for firmographics | P1 | High |
| **DATA-003** | S3 document storage with signed URLs | P0 | Medium |
| **AI-001** | Document upload and processing pipeline | P0 | High |
| **AI-002** | Prompt injection protection middleware | P0 | Medium |
| **AI-003** | RAG pipeline with knowledge base integration | P0 | High |

### 2.2 MVP Release (March 31, 2026)

| Category | Requirement | Priority | Complexity |
|----------|-------------|----------|------------|
| **SF-001** | Salesforce OAuth 2.0 authentication | P0 | High |
| **SF-002** | Bi-directional account sync | P0 | High |
| **SF-003** | Activity logging to Salesforce | P0 | Medium |
| **SF-004** | Opportunity stage tracking | P1 | Medium |
| **BIZ-001** | Lead scoring engine (0-1000 scale) | P0 | High |
| **BIZ-002** | Business rules engine for triggers | P1 | High |
| **BIZ-003** | Stage transition logic | P1 | Medium |
| **MR-001** | Market research with DMA/NAICS selection | P0 | Medium |
| **MR-002** | Research report comparison | P1 | Medium |
| **MR-003** | PDF export and public sharing | P1 | Low |
| **AE-001** | Account search with filters | P0 | Medium |
| **AE-002** | AI research with chat interface | P0 | High |
| **AE-003** | Multi-format outreach generation | P0 | High |
| **PC-001** | Drag-drop stage management | P0 | Medium |
| **PC-002** | Template configuration per stage | P0 | Medium |
| **PC-003** | AI model selection per stage | P1 | Low |
| **KB-001** | Document upload with processing | P0 | Medium |
| **KB-002** | Tag management and search | P1 | Low |
| **KB-003** | Version control for documents | P2 | Medium |

---

## 3. Epics & Acceptance Criteria

### Epic 1: Authentication & RBAC

**Epic ID:** AUTH  
**Sprint:** 1-2  
**Owner:** Full Stack Developer  
**Dependencies:** None

#### User Stories

**AUTH-US-001: User Registration**
```
AS A new user
I WANT TO create an account with email and password
SO THAT I can access the TopLine platform
```

**Acceptance Criteria:**
- [ ] Email validation with format checking
- [ ] Password requirements: 8+ chars, 1 uppercase, 1 number, 1 special
- [ ] Duplicate email prevention with clear error message
- [ ] Email confirmation (auto-confirm enabled for development)
- [ ] Redirect to dashboard on successful signup
- [ ] Error toast for all failure scenarios

**Technical Notes:**
- Use Supabase Auth with `signUp()` method
- Auto-confirm enabled via `supabase--configure-auth` tool
- Store additional profile data in `profiles` table

---

**AUTH-US-002: User Login**
```
AS A registered user
I WANT TO log in with my credentials
SO THAT I can access my account and data
```

**Acceptance Criteria:**
- [ ] Email/password authentication
- [ ] "Remember me" checkbox for persistent session
- [ ] Password visibility toggle
- [ ] Redirect to original destination after login
- [ ] Account lockout after 5 failed attempts (15 min)
- [ ] Clear error messages for invalid credentials

---

**AUTH-US-003: Role-Based Access Control**
```
AS A system administrator
I WANT TO assign roles to users
SO THAT they have appropriate access levels
```

**Acceptance Criteria:**
- [ ] Four roles implemented: Admin, Manager, AE, Viewer
- [ ] Role stored in separate `user_roles` table (not on profile)
- [ ] `has_role()` security definer function for RLS policies
- [ ] Role-based route protection on frontend
- [ ] API endpoints validate role before processing
- [ ] Role changes take effect immediately

**Role Permission Matrix:**

| Permission | Admin | Manager | AE | Viewer |
|------------|-------|---------|----|----|
| View own research | ✅ | ✅ | ✅ | ✅ |
| Generate outreach | ✅ | ✅ | ✅ | ❌ |
| Configure stages | ✅ | ✅ | ❌ | ❌ |
| Manage users | ✅ | ❌ | ❌ | ❌ |
| View all research | ✅ | ✅ | ❌ | ❌ |
| AI model config | ✅ | ❌ | ❌ | ❌ |
| Audit logs | ✅ | ❌ | ❌ | ❌ |

---

**AUTH-US-004: Audit Logging**
```
AS A compliance officer
I WANT TO view audit logs of user actions
SO THAT I can ensure security and compliance
```

**Acceptance Criteria:**
- [ ] Log all CRUD operations on sensitive tables
- [ ] Capture: user_id, action, resource_type, resource_id, timestamp
- [ ] Store IP address and user agent
- [ ] Retain logs for 90 days (configurable)
- [ ] Admin-only access to audit log viewer
- [ ] Export capability to CSV

---

### Epic 2: Market Research Engine

**Epic ID:** MR  
**Sprint:** 3-4  
**Owner:** AI/ML Engineer + Full Stack Developer  
**Dependencies:** AUTH, AI-003 (RAG)

#### User Stories

**MR-US-001: DMA/NAICS Selection**
```
AS AN Account Executive
I WANT TO select geographic and industry filters
SO THAT I can target specific market segments
```

**Acceptance Criteria:**
- [ ] Searchable DMA dropdown with 210 Nielsen markets
- [ ] Multi-select NAICS codes with hierarchy display
- [ ] Recent selections remembered per user
- [ ] Clear all / select all functionality
- [ ] Validation: at least 1 DMA and 1 NAICS required
- [ ] Display selection count and summary

---

**MR-US-002: Research Generation**
```
AS AN Account Executive
I WANT TO generate market research reports
SO THAT I can understand my target market
```

**Acceptance Criteria:**
- [ ] Single-click research initiation
- [ ] Real-time progress indicator with stage labels
- [ ] Streaming markdown output as generated
- [ ] Research includes: market overview, key players, trends, opportunities
- [ ] Prospect list with 10-25 companies
- [ ] TAM/SAM/SOM breakdown with pie chart
- [ ] Citations from Perplexity sources
- [ ] Save to history automatically
- [ ] Generation time < 30 seconds typical

---

**MR-US-003: Research Comparison**
```
AS A Sales Manager
I WANT TO compare two research reports
SO THAT I can identify market changes over time
```

**Acceptance Criteria:**
- [ ] Side-by-side report display
- [ ] AI-generated comparison summary (BLUF format)
- [ ] Highlight: new companies, removed companies, metric changes
- [ ] Shareable comparison link
- [ ] Comparison cached for 30 days

---

**MR-US-004: Research Export & Sharing**
```
AS AN Account Executive
I WANT TO export and share research reports
SO THAT I can collaborate with my team
```

**Acceptance Criteria:**
- [ ] PDF export with TopLine branding
- [ ] Public share link with optional expiration
- [ ] Email share with custom message
- [ ] Copy link to clipboard
- [ ] Share link accessible without authentication

---

### Epic 3: AE Experience & Outreach Generation

**Epic ID:** AE  
**Sprint:** 4-5  
**Owner:** Full Stack Developer + AI/ML Engineer  
**Dependencies:** AUTH, MR, SF

#### User Stories

**AE-US-001: Account Search & Selection**
```
AS AN Account Executive
I WANT TO search and filter my accounts
SO THAT I can find specific prospects quickly
```

**Acceptance Criteria:**
- [ ] Full-text search on company name
- [ ] Filter by: industry, size, location, pipeline stage
- [ ] Sort by: name, lead score, last activity, created date
- [ ] Quick stats: total accounts, active, pipeline value
- [ ] Pagination with 25 accounts per page
- [ ] Account cards with key info visible

---

**AE-US-002: Account Research View**
```
AS AN Account Executive
I WANT TO view AI-generated research for an account
SO THAT I understand the prospect before outreach
```

**Acceptance Criteria:**
- [ ] Research displayed in collapsible markdown sections
- [ ] Sections: Overview, Key Contacts, Recent News, Competitors, Opportunities
- [ ] Refresh research button with confirmation
- [ ] Research age indicator (e.g., "Generated 3 days ago")
- [ ] Citations displayed with clickable links
- [ ] Chat with researcher button for follow-up questions

---

**AE-US-003: Chat with AI Researcher**
```
AS AN Account Executive
I WANT TO ask follow-up questions about an account
SO THAT I can get specific information
```

**Acceptance Criteria:**
- [ ] Conversational interface with streaming responses
- [ ] Context-aware: uses existing research as context
- [ ] Real-time web search via Perplexity when needed
- [ ] Chat history preserved per account/session
- [ ] Clear conversation button
- [ ] Copy response to clipboard

---

**AE-US-004: Outreach Generation**
```
AS AN Account Executive
I WANT TO generate personalized outreach content
SO THAT I can engage prospects effectively
```

**Acceptance Criteria:**
- [ ] Three outreach types: Email, Call Script, Voicemail
- [ ] Stage-aware templates (different content per pipeline stage)
- [ ] Incorporates account research automatically
- [ ] Knowledge base documents used as context
- [ ] Tone selector: Professional, Friendly, Direct
- [ ] Regenerate button with variation
- [ ] Copy to clipboard with success toast
- [ ] Activity logged for analytics

**Output Quality Requirements:**
- Email: Subject (50 chars max) + Body (150-300 words)
- Call Script: Opening, value prop, questions, close (200-400 words)
- Voicemail: 30-45 second script (~75-100 words)

---

### Epic 4: Pipeline Configuration

**Epic ID:** PC  
**Sprint:** 3-4  
**Owner:** Full Stack Developer  
**Dependencies:** AUTH

#### User Stories

**PC-US-001: Stage Management**
```
AS A Sales Manager
I WANT TO configure pipeline stages
SO THAT outreach matches our sales process
```

**Acceptance Criteria:**
- [ ] Drag-and-drop reordering of stages
- [ ] Add new stage with name and description
- [ ] Edit existing stage properties
- [ ] Delete stage with confirmation (orphan handling)
- [ ] Parent-child stage hierarchy support
- [ ] Display order persisted to database
- [ ] Maximum 15 stages

---

**PC-US-002: Template Configuration**
```
AS A Sales Manager
I WANT TO configure templates for each stage
SO THAT AEs generate consistent content
```

**Acceptance Criteria:**
- [ ] Email subject template with variables
- [ ] Email body template with variables
- [ ] Call script template
- [ ] Voicemail script template
- [ ] Variable picker: {{company_name}}, {{contact_name}}, etc.
- [ ] Preview with sample data
- [ ] Version history with rollback

---

**PC-US-003: Knowledge Base Integration**
```
AS A Sales Manager
I WANT TO link documents to stages
SO THAT relevant content is used in generation
```

**Acceptance Criteria:**
- [ ] Multi-select document picker per stage
- [ ] Document preview on hover
- [ ] Order documents by priority
- [ ] Display document processing status
- [ ] Maximum 5 documents per stage

---

### Epic 5: Knowledge Base Management

**Epic ID:** KB  
**Sprint:** 2-3  
**Owner:** Full Stack Developer + AI/ML Engineer  
**Dependencies:** AUTH, DATA-003 (S3)

#### User Stories

**KB-US-001: Document Upload**
```
AS A Sales Manager
I WANT TO upload sales collateral documents
SO THAT the AI can reference them
```

**Acceptance Criteria:**
- [ ] Drag-and-drop upload zone
- [ ] Supported formats: PDF, DOCX, PPTX, TXT, MD
- [ ] File size limit: 10MB per file
- [ ] Multiple file upload
- [ ] Progress indicator per file
- [ ] Automatic processing on upload
- [ ] Error handling for unsupported formats

---

**KB-US-002: Document Processing**
```
AS A system
I WANT TO extract text from uploaded documents
SO THAT the AI can use the content
```

**Acceptance Criteria:**
- [ ] Status progression: pending → processing → complete/error
- [ ] Text extraction for all supported formats
- [ ] PDF OCR for scanned documents
- [ ] Processing time < 60 seconds for most documents
- [ ] Error message stored on failure
- [ ] Retry capability for failed documents

---

**KB-US-003: Document Organization**
```
AS A Sales Manager
I WANT TO organize documents with tags
SO THAT they are easy to find and manage
```

**Acceptance Criteria:**
- [ ] Add/remove tags on documents
- [ ] Filter document list by tag
- [ ] Search documents by name or content
- [ ] Bulk tag operations
- [ ] Document detail view with metadata
- [ ] Edit description field

---

### Epic 6: Salesforce Integration

**Epic ID:** SF  
**Sprint:** 5-6  
**Owner:** Full Stack Developer  
**Dependencies:** AUTH

#### User Stories

**SF-US-001: Salesforce OAuth Connection**
```
AS A System Administrator
I WANT TO connect TopLine to Salesforce
SO THAT data syncs between systems
```

**Acceptance Criteria:**
- [ ] OAuth 2.0 authorization flow
- [ ] Secure token storage (encrypted)
- [ ] Automatic token refresh
- [ ] Connection status indicator
- [ ] Disconnect capability
- [ ] Multi-org support (sandbox + production)

---

**SF-US-002: Account Sync**
```
AS A System Administrator
I WANT TO sync accounts from Salesforce
SO THAT AEs see their assigned accounts
```

**Acceptance Criteria:**
- [ ] Initial full sync of Accounts
- [ ] Incremental sync every 15 minutes
- [ ] Field mapping configuration
- [ ] Conflict resolution: Salesforce wins
- [ ] Sync status and last sync timestamp
- [ ] Manual sync trigger button

---

**SF-US-003: Activity Logging**
```
AS AN Account Executive
I WANT my TopLine activities logged to Salesforce
SO THAT I have a complete activity history
```

**Acceptance Criteria:**
- [ ] Log outreach generation as Task
- [ ] Log research views as Activity
- [ ] Include TopLine reference ID
- [ ] Batch activity push every 5 minutes
- [ ] Retry failed pushes up to 3 times
- [ ] Activity type mapping configurable

---

---

## 4. API Contracts & TypeScript Interfaces

### 4.1 Common Types

```typescript
// Common response wrapper
interface ApiResponse<T> {
  data: T;
  error?: ApiError;
  metadata?: {
    timestamp: string;
    request_id: string;
    cache_hit?: boolean;
    generation_time_ms?: number;
  };
}

interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
}

// Pagination
interface PaginationParams {
  page?: number;
  limit?: number;
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total_count: number;
    total_pages: number;
    has_next: boolean;
    has_prev: boolean;
  };
}

// User & Auth
interface User {
  id: string;
  email: string;
  display_name?: string;
  avatar_url?: string;
  created_at: string;
}

type AppRole = 'admin' | 'manager' | 'ae' | 'viewer';

interface UserWithRole extends User {
  role: AppRole;
  permissions: string[];
}
```

### 4.2 Market Research API

```typescript
// POST /functions/v1/research-market
interface MarketResearchRequest {
  dma: string;                              // Required: Nielsen DMA code (e.g., "501")
  naics_codes: string[];                    // Required: Array of NAICS codes
  company_size?: 'small' | 'medium' | 'large' | 'enterprise';
  additional_context?: string;              // Optional: Extra research context
  deep_research?: boolean;                  // Optional: Enhanced depth mode
  knowledge_document_ids?: string[];        // Optional: RAG document UUIDs
  custom_config?: {
    model?: string;                         // AI model override
    prompts?: Record<string, string>;       // Custom prompt overrides
  };
}

interface MarketResearchResponse {
  session_id: string;                       // UUID of saved session
  report_markdown: string;                  // Full markdown report
  prospects: Prospect[];                    // Generated prospect list
  tam_breakdown: TAMBreakdown;
  citations?: Citation[];
  metadata: GenerationMetadata;
}

interface Prospect {
  id: string;
  company_name: string;
  contact_name: string;
  email: string;
  title: string;
  industry: string;
  size: string;
  location: string;
  lead_score: number;                       // 0-1000 scale
  contacts?: Contact[];
}

interface Contact {
  name: string;
  title: string;
  email?: string;
  phone?: string;
  linkedin_url?: string;
}

interface TAMBreakdown {
  total_addressable: number;                // TAM in dollars
  serviceable: number;                      // SAM in dollars
  obtainable: number;                       // SOM in dollars
  company_count: number;
}

interface Citation {
  url: string;
  title: string;
  snippet?: string;
}

interface GenerationMetadata {
  model_used: string;
  generation_time_ms: number;
  cache_hit: boolean;
  tokens_used?: number;
}
```

### 4.3 Account Research API

```typescript
// POST /functions/v1/research-account
interface AccountResearchRequest {
  account_name: string;                     // Required: Company name
  website?: string;                         // Optional: Company website URL
  industry?: string;                        // Optional: Industry context
  sub_industry?: string;                    // Optional: Sub-industry
  knowledge_document_ids?: string[];        // Optional: RAG context
  force_refresh?: boolean;                  // Optional: Bypass cache
}

interface AccountResearchResponse {
  research_id: string;                      // UUID of saved research
  research_markdown: string;                // Full markdown content
  structured_data: AccountStructuredData;
  citations: Citation[];
  metadata: GenerationMetadata;
}

interface AccountStructuredData {
  company_overview: string;
  key_contacts: Contact[];
  recent_news: NewsItem[];
  competitors: string[];
  opportunities: string[];
  pain_points: string[];
  industry_trends: string[];
}

interface NewsItem {
  title: string;
  url: string;
  date: string;
  summary: string;
  sentiment?: 'positive' | 'neutral' | 'negative';
}
```

### 4.4 Outreach Generation API

```typescript
// POST /functions/v1/generate-email
interface GenerateOutreachRequest {
  stage_name: string;                       // Required: Pipeline stage
  outreach_type: OutreachType;              // Required: Content type
  account_name: string;                     // Required: Target company
  account_research?: string;                // Optional: Pre-fetched research
  stage_config: StageConfiguration;         // Required: Full stage config
  knowledge_document_ids?: string[];        // Optional: Case studies
  tone?: ToneOfVoice;                       // Optional: Override tone
  regenerate?: boolean;                     // Optional: Force new generation
  custom_instructions?: string;             // Optional: Additional guidance
}

type OutreachType = 'email' | 'call_script' | 'voicemail' | 'presentation';

type ToneOfVoice = 
  | 'professional' 
  | 'friendly' 
  | 'direct' 
  | 'consultative' 
  | 'custom';

interface GenerateOutreachResponse {
  subject?: string;                         // Email subject (email only)
  body: string;                             // Main content
  call_to_action?: string;                  // Extracted CTA
  metadata: {
    model_used: string;
    tone: string;
    word_count: number;
    generation_time_ms: number;
    cache_hit: boolean;
  };
}

interface StageConfiguration {
  id: string;
  stage_name: string;
  stage_description?: string;
  parent_stage?: string;
  display_order: number;
  
  // Templates
  prompt: string;
  email_subject_template?: string;
  email_body_template?: string;
  call_script_template?: string;
  voicemail_template?: string;
  
  // AI Configuration
  ai_model?: string;
  custom_system_prompt?: string;
  custom_parameters?: Record<string, unknown>;
  
  // Tone
  tone_of_voice?: string;
  custom_tone?: string;
  
  // Data sources
  data_sources: DataSource[];
  knowledge_document_ids: string[];
  trigger_rule?: string;
}

interface DataSource {
  id: string;
  name: string;
  type: 'internal' | 'external';
  enabled: boolean;
}
```

### 4.5 Chat Researcher API

```typescript
// POST /functions/v1/chat-researcher
// Response: Server-Sent Events (streaming)

interface ChatResearcherRequest {
  messages: ChatMessage[];                  // Conversation history
  account_name: string;                     // Account context
  existing_research?: string;               // Prior research markdown
  company_details?: CompanyDetails;
  session_id?: string;                      // For message persistence
}

interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp?: string;
}

interface CompanyDetails {
  website?: string;
  industry?: string;
  size?: string;
  location?: string;
}

// SSE Response format (streamed line by line)
// data: {"choices":[{"delta":{"content":"token"}}]}
// data: [DONE]
```

### 4.6 Knowledge Base API

```typescript
// Document management via Supabase client
// Storage: supabase.storage.from('knowledge-base')
// Metadata: supabase.from('knowledge_documents')

interface KnowledgeDocument {
  id: string;
  file_name: string;
  file_path: string;                        // Storage path
  file_type: string;                        // MIME type
  file_size: number;                        // Bytes
  description?: string;
  tags: string[];
  
  // Processing
  is_processed: boolean;
  processing_status: ProcessingStatus;
  processing_error?: string;
  extracted_content?: string;
  
  // Timestamps
  created_at: string;
  updated_at: string;
}

type ProcessingStatus = 'pending' | 'processing' | 'complete' | 'error';

// POST /functions/v1/parse-document
interface ParseDocumentRequest {
  document_id: string;                      // UUID of document to process
}

interface ParseDocumentResponse {
  success: boolean;
  content?: string;                         // Extracted text
  word_count?: number;
  error?: string;
}
```

### 4.7 Salesforce Integration API

```typescript
// Planned for MVP - SF-001 through SF-003

// OAuth callback handler
// GET /functions/v1/salesforce-callback?code=xxx&state=xxx

interface SalesforceConnection {
  id: string;
  org_id: string;
  instance_url: string;
  access_token: string;                     // Encrypted
  refresh_token: string;                    // Encrypted
  expires_at: string;
  connected_by: string;
  connected_at: string;
  last_sync_at?: string;
  status: 'active' | 'expired' | 'error';
}

interface SalesforceAccount {
  sf_id: string;                            // Salesforce record ID
  name: string;
  website?: string;
  industry?: string;
  annual_revenue?: number;
  employee_count?: number;
  billing_city?: string;
  billing_state?: string;
  owner_id: string;
  owner_name?: string;
  last_modified: string;
}

interface SalesforceActivity {
  sf_id?: string;                           // Salesforce Task ID (after push)
  subject: string;
  description: string;
  activity_type: 'Email' | 'Call' | 'Other';
  status: 'Completed' | 'Not Started';
  related_to_id: string;                    // Account SF ID
  topline_reference_id: string;             // Our internal ID
  created_at: string;
  pushed_at?: string;
  push_status: 'pending' | 'success' | 'error';
  push_error?: string;
}
```

---

## 5. Data Model Specifications

### 5.1 Entity Relationship Diagram (ERD)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              TOPLINE 2.0 DATA MODEL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              AUTHENTICATION & RBAC                               │    │
│  │                                                                                  │    │
│  │  ┌───────────────┐      ┌───────────────┐      ┌───────────────┐               │    │
│  │  │  auth.users   │      │   profiles    │      │  user_roles   │               │    │
│  │  │ (Supabase)    │◄─────│               │      │               │               │    │
│  │  │               │  1:1 │  - user_id FK │◄─────│  - user_id FK │               │    │
│  │  │  - id (PK)    │      │  - email      │  1:* │  - role       │               │    │
│  │  │  - email      │      │  - display_   │      │               │               │    │
│  │  │  - created_at │      │    name       │      └───────────────┘               │    │
│  │  └───────────────┘      │  - avatar_url │                                       │    │
│  │                         │  - team       │                                       │    │
│  │                         │  - preferences│                                       │    │
│  │                         └───────────────┘                                       │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              MARKET RESEARCH                                     │    │
│  │                                                                                  │    │
│  │  ┌─────────────────────┐               ┌─────────────────────┐                  │    │
│  │  │market_research_     │               │     prospects       │                  │    │
│  │  │    sessions         │               │                     │                  │    │
│  │  │                     │◄──────────────│  - session_id FK    │                  │    │
│  │  │  - id (PK)          │     1:*       │  - user_id FK       │                  │    │
│  │  │  - prompt           │               │  - company_name     │                  │    │
│  │  │  - report_markdown  │               │  - contact_name     │                  │    │
│  │  │  - custom_name      │               │  - email            │                  │    │
│  │  │  - notes            │               │  - title            │                  │    │
│  │  │  - is_favorite      │               │  - industry         │                  │    │
│  │  │  - is_public        │               │  - lead_score       │                  │    │
│  │  │  - share_token      │               │  - contacts (JSONB) │                  │    │
│  │  │  - created_at       │               └─────────────────────┘                  │    │
│  │  └─────────────────────┘                                                        │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              PIPELINE CONFIGURATION                              │    │
│  │                                                                                  │    │
│  │  ┌─────────────────────┐               ┌─────────────────────┐                  │    │
│  │  │stage_configurations │               │   prompt_versions   │                  │    │
│  │  │                     │               │                     │                  │    │
│  │  │  - id (PK)          │◄──────────────│  - stage_name FK    │                  │    │
│  │  │  - stage_name (UQ)  │     1:*       │  - version_number   │                  │    │
│  │  │  - stage_description│               │  - prompt           │                  │    │
│  │  │  - parent_stage     │               │  - created_by       │                  │    │
│  │  │  - display_order    │               │  - notes            │                  │    │
│  │  │  - prompt           │               │  - created_at       │                  │    │
│  │  │  - email_templates  │               └─────────────────────┘                  │    │
│  │  │  - call_templates   │                                                        │    │
│  │  │  - ai_model         │                                                        │    │
│  │  │  - data_sources     │                                                        │    │
│  │  │  - knowledge_doc_ids│                                                        │    │
│  │  │  - tone_of_voice    │                                                        │    │
│  │  └─────────────────────┘                                                        │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              KNOWLEDGE BASE                                      │    │
│  │                                                                                  │    │
│  │  ┌─────────────────────┐               ┌─────────────────────┐                  │    │
│  │  │knowledge_documents  │               │  document_versions  │                  │    │
│  │  │                     │               │                     │                  │    │
│  │  │  - id (PK)          │◄──────────────│  - document_id FK   │                  │    │
│  │  │  - file_name        │     1:*       │  - version_number   │                  │    │
│  │  │  - file_path        │               │  - change_type      │                  │    │
│  │  │  - file_type        │               │  - description      │                  │    │
│  │  │  - file_size        │               │  - tags             │                  │    │
│  │  │  - description      │               │  - created_at       │                  │    │
│  │  │  - tags[]           │               └─────────────────────┘                  │    │
│  │  │  - is_processed     │                                                        │    │
│  │  │  - processing_status│                                                        │    │
│  │  │  - extracted_content│                                                        │    │
│  │  └─────────────────────┘                                                        │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              ACCOUNT & OUTREACH                                  │    │
│  │                                                                                  │    │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐      │    │
│  │  │  account_research   │  │  custom_outreaches  │  │   saved_emails      │      │    │
│  │  │                     │  │                     │  │                     │      │    │
│  │  │  - id (PK)          │  │  - id (PK)          │  │  - id (PK)          │      │    │
│  │  │  - account_name     │  │  - account_name     │  │  - stage_name       │      │    │
│  │  │  - research_markdown│  │  - name             │  │  - subject          │      │    │
│  │  │  - research_data    │  │  - outreach_type    │  │  - body             │      │    │
│  │  │  - created_at       │  │  - subject          │  │  - parameters       │      │    │
│  │  └─────────────────────┘  │  - body             │  │  - data_sources     │      │    │
│  │                           │  - created_at       │  │  - email_template   │      │    │
│  │                           └─────────────────────┘  └─────────────────────┘      │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              AE ACTIVITY TRACKING                                │    │
│  │                                                                                  │    │
│  │  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐      │    │
│  │  │   ae_activities     │  │    ae_feedback      │  │  ae_chat_messages   │      │    │
│  │  │                     │  │                     │  │                     │      │    │
│  │  │  - id (PK)          │  │  - id (PK)          │  │  - id (PK)          │      │    │
│  │  │  - outreach_card_   │  │  - outreach_card_   │  │  - session_id       │      │    │
│  │  │    name             │  │    name             │  │  - account_name     │      │    │
│  │  │  - activity_type    │  │  - feedback_type    │  │  - user_id FK       │      │    │
│  │  │  - metadata (JSONB) │  │  - comment          │  │  - role             │      │    │
│  │  │  - created_at       │  │  - created_at       │  │  - content          │      │    │
│  │  └─────────────────────┘  └─────────────────────┘  │  - created_at       │      │    │
│  │                                                    └─────────────────────┘      │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              CACHING                                             │    │
│  │                                                                                  │    │
│  │  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌───────────────┐  │    │
│  │  │perplexity_cache │ │generation_cache │ │comparison_cache │ │model_comp_    │  │    │
│  │  │                 │ │                 │ │                 │ │  cache        │  │    │
│  │  │ - query_hash    │ │ - cache_key     │ │ - cache_key     │ │ - cache_key   │  │    │
│  │  │ - query_text    │ │ - stage_name    │ │ - report1_id FK │ │ - stage_name  │  │    │
│  │  │ - response_     │ │ - outreach_type │ │ - report2_id FK │ │ - left_model  │  │    │
│  │  │   content       │ │ - subject       │ │ - comparison_   │ │ - right_model │  │    │
│  │  │ - citations     │ │ - body          │ │   markdown      │ │ - metrics     │  │    │
│  │  │ - expires_at    │ │ - expires_at    │ │ - expires_at    │ │ - expires_at  │  │    │
│  │  └─────────────────┘ └─────────────────┘ └─────────────────┘ └───────────────┘  │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                              ANALYTICS & AUDIT                                   │    │
│  │                                                                                  │    │
│  │  ┌─────────────────────────────┐        ┌─────────────────────────────┐         │    │
│  │  │     ai_usage_tracking       │        │       audit_logs            │         │    │
│  │  │                             │        │       (PLANNED)             │         │    │
│  │  │  - id (PK)                  │        │                             │         │    │
│  │  │  - function_name            │        │  - id (PK)                  │         │    │
│  │  │  - stage_name               │        │  - user_id FK               │         │    │
│  │  │  - outreach_type            │        │  - action                   │         │    │
│  │  │  - tokens_used              │        │  - resource_type            │         │    │
│  │  │  - success                  │        │  - resource_id              │         │    │
│  │  │  - error_message            │        │  - old_value (JSONB)        │         │    │
│  │  │  - created_at               │        │  - new_value (JSONB)        │         │    │
│  │  └─────────────────────────────┘        │  - ip_address               │         │    │
│  │                                         │  - created_at               │         │    │
│  │                                         └─────────────────────────────┘         │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 5.2 SQL DDL - RBAC Tables (Milestone 1)

```sql
-- ============================================
-- RBAC IMPLEMENTATION
-- ============================================

-- Step 1: Create role enum
CREATE TYPE public.app_role AS ENUM ('admin', 'manager', 'ae', 'viewer');

-- Step 2: Create user_roles table (separate from profiles for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role app_role NOT NULL DEFAULT 'viewer',
  assigned_by UUID REFERENCES auth.users(id),
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);

-- Step 3: Create profiles table
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  team TEXT,
  department TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Step 4: Create has_role security definer function
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Step 5: Create function to get user's role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  LIMIT 1
$$;

-- Step 6: Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Step 7: RLS Policies for user_roles
CREATE POLICY "Users can view their own role"
  ON public.user_roles
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- Step 8: RLS Policies for profiles
CREATE POLICY "Users can view all profiles"
  ON public.profiles
  FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Step 9: Trigger to create profile on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create profile
  INSERT INTO public.profiles (user_id, email, display_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data ->> 'display_name', split_part(NEW.email, '@', 1))
  );
  
  -- Assign default role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'viewer');
  
  RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Step 10: Indexes
CREATE INDEX idx_user_roles_user ON public.user_roles(user_id);
CREATE INDEX idx_user_roles_role ON public.user_roles(role);
CREATE INDEX idx_profiles_user ON public.profiles(user_id);
CREATE INDEX idx_profiles_email ON public.profiles(email);
```

### 5.3 SQL DDL - Audit Logging (Milestone 1)

```sql
-- ============================================
-- AUDIT LOGGING
-- ============================================

CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id),
  user_email TEXT,
  action TEXT NOT NULL,                    -- 'create', 'read', 'update', 'delete', 'export', 'login'
  resource_type TEXT NOT NULL,             -- 'research', 'prospect', 'outreach', 'document', 'config'
  resource_id TEXT,
  old_value JSONB,
  new_value JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Only admins can view audit logs
CREATE POLICY "Admins can view audit logs"
  ON public.audit_logs
  FOR SELECT
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

-- Service role can insert (from edge functions)
CREATE POLICY "Service role can insert audit logs"
  ON public.audit_logs
  FOR INSERT
  TO service_role
  WITH CHECK (true);

-- Indexes for common queries
CREATE INDEX idx_audit_user ON public.audit_logs(user_id);
CREATE INDEX idx_audit_action ON public.audit_logs(action);
CREATE INDEX idx_audit_resource ON public.audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_created ON public.audit_logs(created_at DESC);

-- Function to log audit events (call from edge functions)
CREATE OR REPLACE FUNCTION public.log_audit(
  _user_id UUID,
  _user_email TEXT,
  _action TEXT,
  _resource_type TEXT,
  _resource_id TEXT DEFAULT NULL,
  _old_value JSONB DEFAULT NULL,
  _new_value JSONB DEFAULT NULL,
  _ip_address INET DEFAULT NULL,
  _user_agent TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _log_id UUID;
BEGIN
  INSERT INTO public.audit_logs (
    user_id, user_email, action, resource_type, resource_id,
    old_value, new_value, ip_address, user_agent
  ) VALUES (
    _user_id, _user_email, _action, _resource_type, _resource_id,
    _old_value, _new_value, _ip_address, _user_agent
  )
  RETURNING id INTO _log_id;
  
  RETURN _log_id;
END;
$$;
```

### 5.4 SQL DDL - Salesforce Integration (MVP)

```sql
-- ============================================
-- SALESFORCE INTEGRATION
-- ============================================

-- Salesforce connection configuration
CREATE TABLE public.salesforce_connections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id TEXT NOT NULL UNIQUE,             -- Salesforce Org ID
  instance_url TEXT NOT NULL,              -- e.g., https://na1.salesforce.com
  access_token TEXT NOT NULL,              -- Encrypted
  refresh_token TEXT NOT NULL,             -- Encrypted
  token_expires_at TIMESTAMPTZ NOT NULL,
  connected_by UUID NOT NULL REFERENCES auth.users(id),
  connected_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_sync_at TIMESTAMPTZ,
  sync_status TEXT DEFAULT 'idle',         -- 'idle', 'syncing', 'error'
  sync_error TEXT,
  is_sandbox BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Synced Salesforce accounts
CREATE TABLE public.salesforce_accounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sf_id TEXT NOT NULL UNIQUE,              -- Salesforce Account ID
  name TEXT NOT NULL,
  website TEXT,
  industry TEXT,
  annual_revenue DECIMAL(15, 2),
  employee_count INTEGER,
  billing_city TEXT,
  billing_state TEXT,
  billing_country TEXT,
  owner_sf_id TEXT,
  owner_name TEXT,
  sf_last_modified TIMESTAMPTZ,
  local_last_sync TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Activity sync queue
CREATE TABLE public.salesforce_activity_queue (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sf_account_id TEXT NOT NULL,
  activity_type TEXT NOT NULL,             -- 'Email', 'Call', 'Other'
  subject TEXT NOT NULL,
  description TEXT,
  topline_reference_id TEXT NOT NULL,      -- Our internal activity ID
  status TEXT DEFAULT 'pending',           -- 'pending', 'pushed', 'error'
  sf_task_id TEXT,                         -- After successful push
  push_attempts INTEGER DEFAULT 0,
  last_push_at TIMESTAMPTZ,
  push_error TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- RLS
ALTER TABLE public.salesforce_connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salesforce_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salesforce_activity_queue ENABLE ROW LEVEL SECURITY;

-- Only admins can manage SF connections
CREATE POLICY "Admins can manage SF connections"
  ON public.salesforce_connections
  FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'admin'))
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

-- All authenticated users can view synced accounts
CREATE POLICY "Users can view SF accounts"
  ON public.salesforce_accounts
  FOR SELECT
  TO authenticated
  USING (true);

-- Indexes
CREATE INDEX idx_sf_accounts_name ON public.salesforce_accounts(name);
CREATE INDEX idx_sf_accounts_industry ON public.salesforce_accounts(industry);
CREATE INDEX idx_sf_activity_status ON public.salesforce_activity_queue(status);
CREATE INDEX idx_sf_activity_created ON public.salesforce_activity_queue(created_at DESC);
```

---

## 6. Non-Functional Requirements

### 6.1 Performance Requirements

| Metric | Target | Measurement |
|--------|--------|-------------|
| **Page Load Time** | < 2 seconds | Time to First Contentful Paint |
| **API Response Time** | < 500ms | 95th percentile (non-AI endpoints) |
| **AI Generation Time** | < 30 seconds | Market research generation |
| **AI Generation Time** | < 10 seconds | Outreach content generation |
| **Chat Response Start** | < 2 seconds | Time to first token (streaming) |
| **Database Query Time** | < 100ms | 95th percentile |
| **Concurrent Users** | 100 | Without degradation |
| **Cache Hit Rate** | > 70% | For repeated queries |

### 6.2 Availability & Reliability

| Metric | Target |
|--------|--------|
| **Uptime** | 99.5% (excludes planned maintenance) |
| **Recovery Time Objective (RTO)** | < 4 hours |
| **Recovery Point Objective (RPO)** | < 1 hour |
| **Mean Time Between Failures (MTBF)** | > 720 hours (30 days) |
| **Error Rate** | < 0.1% of requests |

### 6.3 Scalability

| Dimension | Current | Target (MVP) | Target (Scale) |
|-----------|---------|--------------|----------------|
| **Users** | 50 | 200 | 1,000 |
| **Accounts (synced)** | 1,000 | 10,000 | 100,000 |
| **Documents** | 100 | 500 | 5,000 |
| **Daily AI Requests** | 500 | 5,000 | 50,000 |
| **Storage** | 1 GB | 10 GB | 100 GB |

### 6.4 Security Requirements

| Requirement | Implementation |
|-------------|----------------|
| **Authentication** | Email/password with session management |
| **Authorization** | RBAC with 4 role levels |
| **Data Encryption** | TLS 1.3 in transit, AES-256 at rest |
| **Session Management** | JWT with 1-hour expiry, refresh tokens |
| **Audit Logging** | All CRUD operations logged |
| **Input Validation** | Zod schemas on frontend, sanitization on backend |
| **Prompt Injection** | Input sanitization, output validation |
| **Secrets Management** | Environment variables, never in code |
| **RLS** | All tables have Row Level Security enabled |

### 6.5 Accessibility

| Standard | Requirement |
|----------|-------------|
| **WCAG Level** | 2.1 AA |
| **Keyboard Navigation** | Full support |
| **Screen Reader** | ARIA labels on interactive elements |
| **Color Contrast** | Minimum 4.5:1 ratio |
| **Focus Indicators** | Visible on all interactive elements |

### 6.6 Browser Support

| Browser | Minimum Version |
|---------|-----------------|
| Chrome | Last 2 versions |
| Firefox | Last 2 versions |
| Safari | Last 2 versions |
| Edge | Last 2 versions |
| Mobile Safari | iOS 14+ |
| Mobile Chrome | Android 10+ |

---

## 7. Testing Requirements

### 7.1 Testing Strategy Overview

| Test Type | Coverage Target | Tools | Responsibility |
|-----------|-----------------|-------|----------------|
| **Unit Tests** | 80% of utilities | Vitest | Developers |
| **Component Tests** | 70% of components | Vitest + Testing Library | Developers |
| **Integration Tests** | Critical paths | Vitest | Developers + QA |
| **E2E Tests** | Happy paths | Playwright | QA |
| **API Tests** | All endpoints | Vitest | Developers |
| **Load Tests** | Key endpoints | k6 | DevOps |
| **Security Tests** | Quarterly | OWASP ZAP | Security |

### 7.2 Unit Test Requirements

**Coverage Requirements:**
- All utility functions in `src/lib/`
- All custom hooks in `src/hooks/`
- All data transformation functions
- Zod validation schemas

**Example Test Case:**
```typescript
// src/lib/utils.test.ts
describe('generateCacheKey', () => {
  it('should generate consistent hash for same input', () => {
    const input = { dma: '501', naics: ['5411'] };
    const key1 = generateCacheKey(input);
    const key2 = generateCacheKey(input);
    expect(key1).toBe(key2);
  });

  it('should generate different hash for different input', () => {
    const key1 = generateCacheKey({ dma: '501' });
    const key2 = generateCacheKey({ dma: '502' });
    expect(key1).not.toBe(key2);
  });
});
```

### 7.3 Integration Test Requirements

**Critical User Journeys:**

1. **Authentication Flow**
   - [ ] User registration with valid data
   - [ ] User login with valid credentials
   - [ ] Login failure with invalid credentials
   - [ ] Password reset request
   - [ ] Session timeout and refresh
   - [ ] Logout clears session

2. **Market Research Flow**
   - [ ] DMA/NAICS selection persists
   - [ ] Research generation completes
   - [ ] Report saved to history
   - [ ] Report export to PDF
   - [ ] Share link generation
   - [ ] Report comparison works

3. **Outreach Generation Flow**
   - [ ] Account selection loads research
   - [ ] Email generation completes
   - [ ] Call script generation completes
   - [ ] Copy to clipboard works
   - [ ] Activity logged correctly

4. **Knowledge Base Flow**
   - [ ] Document upload succeeds
   - [ ] Processing status updates
   - [ ] Processed content available
   - [ ] Document tagging works
   - [ ] Document deletion works

### 7.4 E2E Test Scenarios

**Scenario: Complete AE Workflow**
```gherkin
Feature: AE generates personalized outreach

  Scenario: AE generates email for existing account
    Given I am logged in as an AE
    And I have an account "Acme Corp" with existing research
    When I navigate to the AE View tab
    And I select "Acme Corp" from the account list
    And I click "Generate Email" for stage "Initial Outreach"
    Then I should see a loading indicator
    And within 15 seconds I should see generated email content
    And the email should contain "Acme Corp"
    When I click "Copy to Clipboard"
    Then I should see a success toast
    And the activity should be logged
```

### 7.5 API Test Requirements

**Edge Function Tests:**

| Endpoint | Test Cases |
|----------|------------|
| `research-market` | Valid request, missing DMA, invalid NAICS, cache hit, rate limit |
| `research-account` | Valid request, unknown company, force refresh, with knowledge docs |
| `generate-email` | All outreach types, missing config, regenerate, custom tone |
| `chat-researcher` | Single message, conversation, streaming, context injection |
| `parse-document` | PDF, DOCX, TXT, oversized file, unsupported format |

### 7.6 Load Test Requirements

**Target Scenarios:**

| Scenario | Users | Duration | Success Criteria |
|----------|-------|----------|------------------|
| Normal Load | 50 concurrent | 15 minutes | p95 < 500ms, 0% errors |
| Peak Load | 100 concurrent | 10 minutes | p95 < 2s, < 1% errors |
| Stress Test | 200 concurrent | 5 minutes | No crashes, graceful degradation |
| Soak Test | 25 concurrent | 2 hours | No memory leaks, stable response times |

---

## 8. Error Handling & Edge Cases

### 8.1 Error Classification

| Category | HTTP Code | User Impact | Logging |
|----------|-----------|-------------|---------|
| **Validation Error** | 400 | User sees inline errors | Debug |
| **Authentication Error** | 401 | Redirect to login | Info |
| **Authorization Error** | 403 | Access denied message | Warn |
| **Not Found** | 404 | Friendly 404 page | Debug |
| **Rate Limit** | 429 | Retry after message | Warn |
| **Payment Required** | 402 | Upgrade prompt | Warn |
| **Server Error** | 500 | Generic error + retry | Error |
| **AI Timeout** | 504 | Timeout message + retry | Error |

### 8.2 Frontend Error Handling

```typescript
// Error boundary for component crashes
class ErrorBoundary extends React.Component {
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log to error tracking service
    console.error('Component error:', error, errorInfo);
    
    // Show user-friendly error UI
    this.setState({ hasError: true });
  }
}

// API error handling pattern
async function handleApiError(error: unknown): Promise<void> {
  if (error instanceof Response) {
    switch (error.status) {
      case 401:
        // Redirect to login
        navigate('/auth');
        break;
      case 429:
        toast.error('Too many requests. Please wait a moment.');
        break;
      case 402:
        toast.error('Please add credits to continue using AI features.');
        break;
      default:
        toast.error('Something went wrong. Please try again.');
    }
  } else {
    toast.error('Network error. Please check your connection.');
  }
}
```

### 8.3 Edge Function Error Handling

```typescript
// Standard error response format
interface ErrorResponse {
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
    retry_after?: number;  // For rate limits
  };
}

// Error handling in edge functions
try {
  // Process request
} catch (error) {
  console.error('Edge function error:', error);
  
  // Categorize error
  if (error.message.includes('rate limit')) {
    return new Response(JSON.stringify({
      error: {
        code: 'RATE_LIMIT_EXCEEDED',
        message: 'Too many requests. Please try again later.',
        retry_after: 60
      }
    }), {
      status: 429,
      headers: { ...corsHeaders, 'Retry-After': '60' }
    });
  }
  
  if (error.message.includes('payment')) {
    return new Response(JSON.stringify({
      error: {
        code: 'PAYMENT_REQUIRED',
        message: 'Please add credits to your workspace.'
      }
    }), { status: 402, headers: corsHeaders });
  }
  
  // Generic server error
  return new Response(JSON.stringify({
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred.'
    }
  }), { status: 500, headers: corsHeaders });
}
```

### 8.4 Edge Cases by Feature

**Market Research:**
- No results for DMA/NAICS combination → Show "No data available" with suggestion
- Perplexity API down → Fallback to LLM-only generation with disclaimer
- Very long generation time (>60s) → Show timeout message, offer retry
- Duplicate session detection → Offer to view existing or create new

**Account Research:**
- Unknown company → Proceed with limited public data, flag as "limited research"
- Company website down → Skip website analysis, note in research
- No recent news → State "No recent news found" in research

**Outreach Generation:**
- Missing stage configuration → Show configuration prompt
- Empty research → Generate generic content, flag for review
- Knowledge docs unavailable → Generate without, note limitation

**Document Processing:**
- Corrupted PDF → Mark as error, suggest re-upload
- Password-protected file → Reject with clear message
- Unsupported language → OCR may fail, note limitation
- Very large file (>10MB) → Reject with size limit message

---

## 9. Dependency & Integration Matrix

### 9.1 External Service Dependencies

| Service | Purpose | Criticality | Fallback |
|---------|---------|-------------|----------|
| **Lovable AI Gateway** | LLM access | Critical | OpenAI direct (if key configured) |
| **Perplexity API** | Real-time search | High | LLM-only research |
| **Supabase Auth** | Authentication | Critical | None |
| **Supabase DB** | Data storage | Critical | None |
| **Supabase Storage** | File storage | High | Error messaging |
| **Salesforce API** | CRM sync | Medium | Offline queue |
| **FuturiOS/FDP** | Prospect data | Medium | Cache/manual entry |
| **ZoomInfo MCP** | Firmographics | Low | Skip enrichment |

### 9.2 Internal Dependencies

```
┌─────────────────────────────────────────────────────────────────────────┐
│                      INTERNAL DEPENDENCY GRAPH                           │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌───────────────┐                                                      │
│  │     Auth      │◄─────────────────────────────────────────┐           │
│  │   Module      │                                          │           │
│  └───────┬───────┘                                          │           │
│          │                                                   │           │
│          ▼                                                   │           │
│  ┌───────────────┐     ┌───────────────┐     ┌───────────────┐          │
│  │   Knowledge   │     │   Pipeline    │     │    RBAC       │          │
│  │     Base      │     │    Config     │     │   Module      │          │
│  └───────┬───────┘     └───────┬───────┘     └───────────────┘          │
│          │                     │                                         │
│          ▼                     ▼                                         │
│  ┌───────────────┐     ┌───────────────┐                                │
│  │    Market     │────▶│   Outreach    │                                │
│  │   Research    │     │  Generation   │                                │
│  └───────────────┘     └───────────────┘                                │
│          │                     │                                         │
│          ▼                     ▼                                         │
│  ┌───────────────────────────────────────┐                              │
│  │              AE View                   │                              │
│  │  (Consumes all above modules)          │                              │
│  └───────────────────────────────────────┘                              │
│                      │                                                   │
│                      ▼                                                   │
│  ┌───────────────────────────────────────┐                              │
│  │         Salesforce Sync                │                              │
│  │    (Pushes activities to CRM)          │                              │
│  └───────────────────────────────────────┘                              │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### 9.3 Feature Flag Dependencies

| Feature | Flag Name | Default | Rollout Plan |
|---------|-----------|---------|--------------|
| RBAC Enforcement | `ENABLE_RBAC` | false → true | Milestone 1 |
| Salesforce Sync | `ENABLE_SF_SYNC` | false | MVP |
| Knowledge RAG | `ENABLE_RAG` | true | Available now |
| Model Comparison | `ENABLE_MODEL_COMPARE` | true | Available now |
| Audit Logging | `ENABLE_AUDIT_LOG` | false → true | Milestone 1 |
| Public Sharing | `ENABLE_SHARING` | true | Available now |

---

## 10. Appendix

### 10.1 Glossary

| Term | Definition |
|------|------------|
| **AE** | Account Executive — primary end user of the platform |
| **DMA** | Designated Market Area — Nielsen geographic regions |
| **NAICS** | North American Industry Classification System |
| **RAG** | Retrieval-Augmented Generation — AI pattern using document context |
| **RBAC** | Role-Based Access Control — permission system |
| **RLS** | Row Level Security — database access control |
| **TAM/SAM/SOM** | Total/Serviceable/Obtainable Addressable Market |
| **MCP** | Model Context Protocol — ZoomInfo data access |
| **FDP** | Futuri Data Platform — internal prospect database |

### 10.2 Reference Documents

| Document | Location | Purpose |
|----------|----------|---------|
| Product Requirements | `./PRODUCT_REQUIREMENTS.md` | Business requirements |
| Technical Architecture | `./TECHNICAL_ARCHITECTURE.md` | System design |
| Competitive Analysis | `./COMPETITIVE_ANALYSIS.md` | Market positioning |
| API Documentation | (In this document) | Integration specs |

### 10.3 Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | December 28, 2024 | Engineering Team | Initial Technical PRD |

### 10.4 Open Questions

| # | Question | Owner | Status |
|---|----------|-------|--------|
| 1 | FuturiOS API specifications needed | Data Team | 🟡 In Progress |
| 2 | Salesforce field mapping requirements | CRM Team | 🔴 Not Started |
| 3 | SSO provider selection (Okta vs Azure AD) | IT | 🔴 Not Started |
| 4 | Lead scoring algorithm weights | Product | 🟡 In Progress |

---

*This document is maintained by the TopLine 2.0 Engineering Team and should be updated at each sprint boundary.*
