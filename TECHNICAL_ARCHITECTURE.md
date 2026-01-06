# Technical Architecture Document
## TopLine 2.0 - AI-Powered Sales Operations Platform

**Version:** 2.0  
**Last Updated:** December 28, 2024  
**Status:** Q1 2026 MVP Target  
**Owner:** Engineering Team  
**Audience:** Internal Development Team

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Overview](#2-system-overview)
3. [Technology Stack](#3-technology-stack)
4. [Frontend Architecture](#4-frontend-architecture)
5. [Backend Architecture](#5-backend-architecture)
6. [Database Design](#6-database-design)
7. [AI/ML Integration](#7-aiml-integration)
8. [External Integrations](#8-external-integrations)
9. [Authentication & Authorization](#9-authentication--authorization)
10. [API Specifications](#10-api-specifications)
11. [Security Architecture](#11-security-architecture)
12. [Infrastructure & Deployment](#12-infrastructure--deployment)
13. [Caching Strategy](#13-caching-strategy)
14. [Monitoring & Observability](#14-monitoring--observability)
15. [Testing Strategy](#15-testing-strategy)
16. [Development Guidelines](#16-development-guidelines)
17. [Migration & Data Strategy](#17-migration--data-strategy)
18. [Appendices](#appendices)

---

## 1. Executive Summary

### 1.1 Document Purpose

This document provides a comprehensive technical reference for the TopLine 2.0 platform development team. It covers all architectural decisions, integration patterns, development standards, and operational procedures required to build and maintain the system.

### 1.2 System Context

TopLine 2.0 is an AI-powered sales operations platform that automates research, prospecting, and outreach generation for iHeartMedia's B2B sales organization. The platform leverages multiple AI models, real-time web search, and enterprise data integrations to deliver personalized, research-backed sales content.

### 1.3 Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| **React SPA** | Rich interactive UI, component reusability, ecosystem maturity |
| **Supabase/Lovable Cloud** | Rapid development, managed infrastructure, built-in auth |
| **Edge Functions (Deno)** | Serverless scalability, TypeScript native, global distribution |
| **Multi-model AI Strategy** | Flexibility, cost optimization, capability matching |
| **PostgreSQL with RLS** | Enterprise-grade security, complex queries, JSONB flexibility |

### 1.4 Q1 2026 Architecture Goals

- **Milestone 1 (Jan 31):** Auth, RBAC, audit logging, base integrations
- **MVP Release (Mar 31):** Full integration suite, RAG pipeline, production deployment

---

## 2. System Overview

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    CLIENT LAYER                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                          React SPA (Vite + TypeScript)                           │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐      │    │
│  │  │  Auth &  │  │  Market  │  │    AE    │  │ Pipeline │  │ AI Config &  │      │    │
│  │  │   RBAC   │  │ Research │  │   View   │  │  Config  │  │ Knowledge    │      │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────────┘      │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
                                            ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    API LAYER                                             │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                        Supabase Edge Functions (Deno)                            │    │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌──────────┐  │    │
│  │  │  research  │  │  research  │  │  generate  │  │   chat     │  │  parse   │  │    │
│  │  │  -market   │  │  -account  │  │  -email    │  │ -researcher│  │ -document│  │    │
│  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘  └──────────┘  │    │
│  │  ┌────────────┐  ┌────────────┐  ┌────────────┐  ┌────────────┐               │    │
│  │  │  compare   │  │  optimize  │  │   share    │  │   sync     │               │    │
│  │  │  -research │  │  -prompt   │  │ -report    │  │ -salesforce│ (planned)    │    │
│  │  └────────────┘  └────────────┘  └────────────┘  └────────────┘               │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
                                            ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    DATA LAYER                                            │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                      Supabase (PostgreSQL + Auth + Storage)                      │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐      │    │
│  │  │  Tables  │  │   Auth   │  │ Storage  │  │ Realtime │  │   pgvector   │      │    │
│  │  │  + RLS   │  │  + RBAC  │  │ (Files)  │  │  (WS)    │  │  (Planned)   │      │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └──────────┘  └──────────────┘      │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                            │
                                            ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              EXTERNAL SERVICES LAYER                                     │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐   │
│  │  Lovable AI │  │  Perplexity │  │  OpenAI API │  │  Salesforce │  │  FuturiOS/  │   │
│  │   Gateway   │  │     API     │  │  (Fallback) │  │    MCP      │  │    FDP      │   │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘   │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐                    │
│  │  ZoomInfo   │  │   Seismic/  │  │  AWS S3/    │  │   SMTP      │                    │
│  │    MCP      │  │   The Mic   │  │    Lambda   │  │  (Email)    │                    │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘                    │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.2 Key Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Separation of Concerns** | Clear boundaries: UI → Edge Functions → Database → External APIs |
| **Component-Based UI** | Atomic design with shadcn/ui + custom components |
| **Serverless Backend** | Deno edge functions for auto-scaling and cost efficiency |
| **AI-First Design** | AI capabilities embedded at every layer with graceful degradation |
| **Security by Default** | RLS policies, RBAC, audit logging, encrypted secrets |
| **RAG-Ready Architecture** | Document processing pipeline ready for vector embeddings |
| **Cache-Aware** | Multi-layer caching for AI responses, research, and static data |
| **Integration-First** | MCP connectors and webhooks for enterprise data sources |

### 2.3 Data Flow Patterns

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                          MARKET RESEARCH DATA FLOW                                       │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  User Input          Edge Function        External APIs        Storage                  │
│  ─────────           ─────────────        ─────────────        ───────                  │
│                                                                                          │
│  DMA + NAICS   ────▶  research-market  ──┬──▶ Perplexity  ───┬──▶ perplexity_cache     │
│  + Filters           (orchestrator)      │    (real-time)    │                          │
│                                          │                   │                          │
│                                          ├──▶ FuturiOS/FDP   ├──▶ market_research_     │
│                                          │    (account data) │    sessions             │
│                                          │                   │                          │
│                                          ├──▶ Knowledge Base ├──▶ prospects            │
│                                          │    (RAG context)  │                          │
│                                          │                   │                          │
│                                          └──▶ Lovable AI     │                          │
│                                               (synthesis)  ──┘                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                          OUTREACH GENERATION DATA FLOW                                   │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  AE Action           Edge Function        Data Sources         Output                   │
│  ─────────           ─────────────        ────────────         ──────                   │
│                                                                                          │
│  Generate     ────▶  generate-email  ──┬──▶ Account Research ───┬──▶ Email (subject +  │
│  Outreach           (orchestrator)     │                        │    body)             │
│                                        │                        │                       │
│                                        ├──▶ Stage Config        ├──▶ Call Script       │
│                                        │    (prompts/templates) │                       │
│                                        │                        │                       │
│                                        ├──▶ Knowledge Base      ├──▶ Voicemail Script  │
│                                        │    (case studies)      │                       │
│                                        │                        │                       │
│                                        ├──▶ Seismic/The Mic     ├──▶ Presentation      │
│                                        │    (assets)            │                       │
│                                        │                        │                       │
│                                        └──▶ Lovable AI ─────────┘                       │
│                                             (generation)                                │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 3. Technology Stack

### 3.1 Frontend Technologies

| Category | Technology | Version | Purpose | Notes |
|----------|------------|---------|---------|-------|
| **Framework** | React | 18.3.x | UI component library | Hooks-first approach |
| **Build Tool** | Vite | Latest | Fast dev/bundling | HMR, ESBuild |
| **Language** | TypeScript | 5.x | Type-safe JavaScript | Strict mode enabled |
| **Styling** | Tailwind CSS | 3.x | Utility-first CSS | Design system tokens |
| **UI Components** | shadcn/ui | Latest | Accessible components | Radix primitives |
| **State Management** | TanStack Query | 5.x | Server state | Caching, sync, optimistic updates |
| **Routing** | React Router | 6.x | Client-side routing | Protected routes |
| **Forms** | React Hook Form + Zod | Latest | Form handling | Schema validation |
| **Charts** | Recharts | 2.x | Data visualization | Responsive, composable |
| **Drag & Drop** | @dnd-kit | 6.x | DnD interactions | Keyboard accessible |
| **Markdown** | react-markdown + remark-gfm | 10.x | Markdown rendering | GFM support |
| **PDF Generation** | jsPDF | 3.x | Export to PDF | Client-side |
| **Animations** | Tailwind Animate + Framer Motion | Latest | UI animations | CSS + JS animations |

### 3.2 Backend Technologies

| Category | Technology | Purpose | Notes |
|----------|------------|---------|-------|
| **Platform** | Supabase (Lovable Cloud) | Backend-as-a-Service | Managed, auto-scaling |
| **Database** | PostgreSQL 15+ | Relational storage | JSONB, full-text search |
| **Edge Functions** | Deno Runtime | Serverless APIs | TypeScript native |
| **Authentication** | Supabase Auth | User auth | JWT, sessions |
| **File Storage** | Supabase Storage | File uploads | S3-compatible |
| **Realtime** | Supabase Realtime | Live subscriptions | WebSocket |
| **Vector Store** | pgvector (Planned) | Embeddings storage | RAG support |

### 3.3 AI/ML Stack

| Category | Technology | Purpose | Priority |
|----------|------------|---------|----------|
| **Primary Gateway** | Lovable AI | Managed AI access | Production |
| **Search AI** | Perplexity API | Real-time web search | Production |
| **Direct OpenAI** | OpenAI API | Fallback/specific models | Fallback |
| **Embeddings** | OpenAI Ada-3 | Vector embeddings | Planned Q2 |
| **RAG Pipeline** | Custom + pgvector | Document retrieval | Planned Q1 |

#### 3.3.1 Model Selection Matrix

| Use Case | Primary Model | Fallback | Rationale |
|----------|---------------|----------|-----------|
| Market Research | google/gemini-2.5-flash | gpt-4o | Balance of speed/quality |
| Email Generation | google/gemini-2.5-flash | gpt-4o-mini | Cost-effective, fast |
| Complex Analysis | google/gemini-2.5-pro | gpt-4o | Highest reasoning capability |
| Chat/Conversation | google/gemini-2.5-flash | gpt-4o-mini | Low latency required |
| Document Parsing | google/gemini-2.5-flash | gpt-4o | Multimodal support |

### 3.4 External Integrations

| Integration | Type | Purpose | Status | Priority |
|-------------|------|---------|--------|----------|
| **Perplexity** | API Connector | Real-time search | ✅ Active | P0 |
| **FuturiOS/FDP** | API/MCP | Account/revenue data | 🔜 Q1 | P0 |
| **ZoomInfo** | MCP | Contact enrichment | 🔜 Q1 | P1 |
| **Salesforce** | MCP | CRM sync | 🔜 Q1 | P1 |
| **Seismic/The Mic** | API/S3 | Case studies, assets | 🔜 Q1 | P1 |
| **AWS S3** | SDK | File storage | 🔜 Q1 | P2 |
| **SMTP** | Service | Email delivery | 🔜 Q2 | P2 |

### 3.5 Development Tools

| Tool | Purpose | Configuration |
|------|---------|---------------|
| **ESLint** | Code linting | Strict TypeScript rules |
| **TypeScript** | Static type checking | Strict mode |
| **Prettier** | Code formatting | Integrated with ESLint |
| **Git** | Version control | GitHub integration |
| **Lovable CLI** | Deployment | Auto-deploy on push |

---

## 4. Frontend Architecture

### 4.1 Directory Structure

```
src/
├── assets/                    # Static assets (images, fonts)
│   ├── *.png, *.jpg           # Brand assets, logos
│   └── index.ts               # Asset exports
│
├── components/                # React components
│   ├── ui/                    # shadcn/ui base components (40+ components)
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   └── ...
│   │
│   ├── ae-view/               # AE Experience components
│   │   ├── AEViewTab.tsx      # Main AE view container
│   │   ├── AccountHeader.tsx  # Account header with research
│   │   ├── OutreachCard.tsx   # Outreach content cards
│   │   ├── ActivityPanel.tsx  # Activity tracking
│   │   ├── ResearchSection.tsx
│   │   ├── ChatResearcherModal.tsx
│   │   └── CustomOutreachModal.tsx
│   │
│   ├── ai-config/             # AI configuration components
│   │   ├── ModelSelector.tsx
│   │   ├── PromptEditor.tsx
│   │   ├── ParameterManager.tsx
│   │   ├── AIModelComparison.tsx
│   │   └── VersionHistory.tsx
│   │
│   ├── icons/                 # Custom icon components
│   │
│   └── [shared]/              # Shared components
│       ├── Header.tsx
│       ├── DraggableTabs.tsx
│       ├── DashboardContent.tsx
│       ├── ProspectTable.tsx
│       ├── ProspectHeatmap.tsx
│       └── ...
│
├── data/                      # Static data files
│   ├── naics-codes.ts         # NAICS industry codes (1000+ entries)
│   └── nielsen-dmas.ts        # Nielsen DMA regions (210 entries)
│
├── hooks/                     # Custom React hooks
│   ├── useAuth.tsx            # Authentication hook (context provider)
│   ├── use-mobile.tsx         # Mobile detection
│   ├── use-toast.ts           # Toast notifications
│   └── [feature-hooks]/       # Feature-specific hooks (planned)
│
├── integrations/              # External service integrations
│   └── supabase/
│       ├── client.ts          # Supabase client (auto-generated)
│       └── types.ts           # TypeScript types (auto-generated)
│
├── lib/                       # Utility functions
│   ├── utils.ts               # General utilities (cn, etc.)
│   ├── download-utils.ts      # File download helpers
│   ├── sample-data.ts         # Sample/mock data
│   └── roadmap-content.ts     # Static content
│
├── pages/                     # Route page components
│   ├── Auth.tsx               # Authentication page
│   ├── Workspace.tsx          # Main workspace (formerly Index)
│   ├── AIConfig.tsx           # AI configuration page
│   ├── MarketResearchConfig.tsx
│   ├── SharedReport.tsx       # Public shared reports
│   └── NotFound.tsx           # 404 page
│
├── App.tsx                    # Root application component
├── App.css                    # Global styles
├── index.css                  # Tailwind + CSS variables
└── main.tsx                   # Application entry point

supabase/
├── config.toml                # Supabase configuration
└── functions/                 # Edge functions
    ├── chat-researcher/
    │   └── index.ts
    ├── compare-research/
    │   └── index.ts
    ├── generate-email/
    │   └── index.ts
    ├── optimize-prompt/
    │   └── index.ts
    ├── parse-document/
    │   └── index.ts
    ├── research-account/
    │   └── index.ts
    ├── research-market/
    │   └── index.ts
    └── share-report-email/
        └── index.ts
```

### 4.2 Component Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                      App.tsx                                             │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                              ThemeProvider                                         │  │
│  │  ┌─────────────────────────────────────────────────────────────────────────────┐  │  │
│  │  │                           AuthProvider                                       │  │  │
│  │  │  ┌───────────────────────────────────────────────────────────────────────┐  │  │  │
│  │  │  │                      QueryClientProvider                               │  │  │  │
│  │  │  │  ┌─────────────────────────────────────────────────────────────────┐  │  │  │  │
│  │  │  │  │                        BrowserRouter                             │  │  │  │  │
│  │  │  │  │  ┌───────────────────────────────────────────────────────────┐  │  │  │  │  │
│  │  │  │  │  │                         Routes                             │  │  │  │  │  │
│  │  │  │  │  │                                                            │  │  │  │  │  │
│  │  │  │  │  │  /auth ─────────────────▶ Auth Page                        │  │  │  │  │  │
│  │  │  │  │  │                                                            │  │  │  │  │  │
│  │  │  │  │  │  / ─────────────────────▶ ProtectedRoute                   │  │  │  │  │  │
│  │  │  │  │  │                              └──▶ Workspace                │  │  │  │  │  │
│  │  │  │  │  │                                     ├── Header             │  │  │  │  │  │
│  │  │  │  │  │                                     ├── DraggableTabs      │  │  │  │  │  │
│  │  │  │  │  │                                     └── TabContent         │  │  │  │  │  │
│  │  │  │  │  │                                          ├── MarketResearch│  │  │  │  │  │
│  │  │  │  │  │                                          ├── AEView        │  │  │  │  │  │
│  │  │  │  │  │                                          ├── Pipeline      │  │  │  │  │  │
│  │  │  │  │  │                                          └── KnowledgeBase │  │  │  │  │  │
│  │  │  │  │  │                                                            │  │  │  │  │  │
│  │  │  │  │  │  /ai-config ────────────▶ ProtectedRoute                   │  │  │  │  │  │
│  │  │  │  │  │                              └──▶ AIConfig                 │  │  │  │  │  │
│  │  │  │  │  │                                                            │  │  │  │  │  │
│  │  │  │  │  │  /shared/:token ────────▶ SharedReport (Public)            │  │  │  │  │  │
│  │  │  │  │  │                                                            │  │  │  │  │  │
│  │  │  │  │  │  * ─────────────────────▶ NotFound                         │  │  │  │  │  │
│  │  │  │  │  └───────────────────────────────────────────────────────────┘  │  │  │  │  │
│  │  │  │  └─────────────────────────────────────────────────────────────────┘  │  │  │  │
│  │  │  └───────────────────────────────────────────────────────────────────────┘  │  │  │
│  │  └─────────────────────────────────────────────────────────────────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                          │
│  ┌──────────────────────────────────┐                                                   │
│  │         Toaster (Global)         │                                                   │
│  └──────────────────────────────────┘                                                   │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 4.3 State Management Strategy

| State Type | Solution | Use Case | Lifecycle |
|------------|----------|----------|-----------|
| **Server State** | TanStack Query | API data, research, configs | Cache + refetch |
| **Auth State** | React Context | User session, permissions | App lifecycle |
| **Local UI State** | useState | Component-specific | Component mount |
| **Form State** | React Hook Form | Form inputs, validation | Form lifecycle |
| **URL State** | React Router | Navigation, query params | Navigation |
| **Theme State** | next-themes | Dark/light mode | Persisted |

### 4.4 Key Page Components

| Component | Route | Purpose | Auth Required |
|-----------|-------|---------|---------------|
| `Auth.tsx` | `/auth` | Login, signup, password reset | No |
| `Workspace.tsx` | `/` | Main dashboard with tabbed interface | Yes |
| `AIConfig.tsx` | `/ai-config` | AI model and prompt configuration | Yes (Admin) |
| `MarketResearchConfig.tsx` | `/market-research-config` | Market research settings | Yes |
| `SharedReport.tsx` | `/shared/:token` | Public shared reports | No |
| `NotFound.tsx` | `*` | 404 error page | No |

### 4.5 Feature Modules

#### 4.5.1 Market Research Module
```
components/
├── MarketResearchTab2.tsx      # Main research interface
├── DMASelector.tsx             # Geographic selection
├── NAICSSelector.tsx           # Industry selection
├── ResearchProgress.tsx        # Generation progress UI
├── ResearchHistory.tsx         # Past research sessions
├── ProspectTable.tsx           # Prospect list with filtering
├── ProspectHeatmap.tsx         # Geographic heat map
├── ProspectMapView.tsx         # Interactive map
├── TamPieChart.tsx             # TAM/SAM/SOM visualization
└── ShareResearchModal.tsx      # Report sharing
```

#### 4.5.2 AE View Module
```
components/ae-view/
├── AEViewTab.tsx               # Main AE interface
├── AccountHeader.tsx           # Account info and actions
├── AccountResearchModal.tsx    # Research generation modal
├── OutreachCard.tsx            # Email/call/voicemail cards
├── ActivityPanel.tsx           # Activity tracking
├── QuickStats.tsx              # Key metrics display
├── ResearchSection.tsx         # Collapsible research display
├── ResearchMarkdown.tsx        # Markdown renderer
├── ChatResearcherModal.tsx     # AI chat assistant
├── CustomOutreachModal.tsx     # Custom outreach creation
└── FarmersDogLogo.tsx          # Sample account logo
```

#### 4.5.3 Pipeline Configuration Module
```
components/
├── PipelineSidebar.tsx         # Stage list sidebar
├── StageConfig.tsx             # Individual stage settings
├── DataSourceCard.tsx          # Data source toggles
├── PromptPreviewModal.tsx      # Prompt template preview
├── EmailPreviewModal.tsx       # Email preview modal
├── PowerPointSlidePreview.tsx  # Presentation preview
└── RegenerationDialog.tsx      # Regeneration confirmation
```

#### 4.5.4 AI Configuration Module
```
components/ai-config/
├── ModelSelector.tsx           # AI model selection
├── PromptEditor.tsx            # Prompt template editor
├── VersionHistory.tsx          # Prompt version history
├── ParameterManager.tsx        # Model parameters
├── AIModelComparison.tsx       # Side-by-side comparison
├── AIOutputComparison.tsx      # Output comparison
├── ModelComparisonHistory.tsx  # Comparison history
├── PromptDiff.tsx              # Version diff view
└── ShareModelComparisonModal.tsx
```

### 4.6 Routing Configuration

```typescript
// src/App.tsx
const routes = [
  // Public routes
  { path: "/auth", element: <Auth />, auth: false },
  { path: "/shared/:token", element: <SharedReport />, auth: false },
  
  // Protected routes
  { path: "/", element: <ProtectedRoute><Workspace /></ProtectedRoute>, auth: true },
  { path: "/ai-config", element: <ProtectedRoute><AIConfig /></ProtectedRoute>, auth: true, role: "admin" },
  { path: "/market-research-config", element: <ProtectedRoute><MarketResearchConfig /></ProtectedRoute>, auth: true },
  
  // Fallback
  { path: "*", element: <NotFound />, auth: false }
];
```

### 4.7 Design System

#### 4.7.1 CSS Variables (index.css)
```css
:root {
  /* Color Palette */
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 142.1 76.2% 36.3%;      /* Green - Brand primary */
  --primary-foreground: 355.7 100% 97.3%;
  --secondary: 210 40% 96.1%;
  --accent: 210 40% 96.1%;
  --muted: 210 40% 96.1%;
  --destructive: 0 84.2% 60.2%;
  
  /* Semantic Colors */
  --success: 142.1 76.2% 36.3%;
  --warning: 38 92% 50%;
  --info: 217 91% 60%;
  
  /* Spacing, Radii */
  --radius: 0.5rem;
  
  /* Chart Colors (Recharts) */
  --chart-1: 142 76% 36%;
  --chart-2: 173 58% 39%;
  --chart-3: 197 37% 24%;
  --chart-4: 43 74% 66%;
  --chart-5: 27 87% 67%;
}

.dark {
  --background: 222.2 84% 4.9%;
  --foreground: 210 40% 98%;
  /* ... dark mode overrides */
}
```

#### 4.7.2 Tailwind Configuration
```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        // ... additional colors
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
      keyframes: {
        "accordion-down": { /* ... */ },
        "accordion-up": { /* ... */ },
        shimmer: { /* loading shimmer */ },
      },
    },
  },
  plugins: [tailwindcssAnimate],
};
```

---

## 5. Backend Architecture

### 5.1 Edge Functions Overview

```
supabase/functions/
├── chat-researcher/           # Conversational AI research
│   └── index.ts               # ~300 lines
│
├── compare-research/          # Research comparison
│   └── index.ts
│
├── generate-email/            # Outreach content generation
│   └── index.ts               # ~400 lines
│
├── optimize-prompt/           # AI prompt optimization
│   └── index.ts
│
├── parse-document/            # Document parsing (RAG prep)
│   └── index.ts
│
├── research-account/          # Account-specific research
│   └── index.ts               # ~470 lines
│
├── research-market/           # Market research generation
│   └── index.ts               # ~900 lines (largest)
│
└── share-report-email/        # Email sharing
    └── index.ts
```

### 5.2 Edge Function Configuration

```toml
# supabase/config.toml
project_id = "qglxnjocejejomgfeqze"

[functions.research-market]
verify_jwt = false              # Public access for demo

[functions.generate-email]
verify_jwt = false

[functions.research-account]
verify_jwt = false

[functions.chat-researcher]
verify_jwt = false

[functions.share-report-email]
verify_jwt = false

[functions.compare-research]
verify_jwt = false

[functions.optimize-prompt]
verify_jwt = false

[functions.parse-document]
verify_jwt = false
```

> **Note:** For MVP with RBAC, switch to `verify_jwt = true` and implement role-based middleware.

### 5.3 Edge Function Patterns

#### 5.3.1 Standard Request Flow

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────┐
│  Client  │────▶│ Edge Function│────▶│  AI Gateway  │────▶│ Database │
│          │◀────│              │◀────│              │◀────│          │
└──────────┘     └──────────────┘     └──────────────┘     └──────────┘
     │                  │                    │                  │
     │   HTTP POST      │                    │                  │
     │─────────────────▶│                    │                  │
     │                  │   Check Cache      │                  │
     │                  │───────────────────────────────────────▶
     │                  │                    │                  │
     │                  │   Cache Miss       │                  │
     │                  │◀──────────────────────────────────────│
     │                  │                    │                  │
     │                  │   AI Request       │                  │
     │                  │───────────────────▶│                  │
     │                  │                    │                  │
     │                  │   AI Response      │                  │
     │                  │◀───────────────────│                  │
     │                  │                    │                  │
     │                  │   Store + Cache    │                  │
     │                  │───────────────────────────────────────▶
     │                  │                    │                  │
     │   JSON Response  │                    │                  │
     │◀─────────────────│                    │                  │
```

#### 5.3.2 Common Edge Function Template

```typescript
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface RequestBody {
  // Define request schema
}

interface ResponseBody {
  // Define response schema
}

serve(async (req: Request) => {
  // 1. CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // 2. Parse and validate request
    const body: RequestBody = await req.json();
    
    // 3. Initialize Supabase client
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // 4. Check authentication (if required)
    const authHeader = req.headers.get("Authorization");
    if (authHeader) {
      const { data: { user }, error } = await supabase.auth.getUser(
        authHeader.replace("Bearer ", "")
      );
      if (error) throw new Error("Authentication failed");
    }

    // 5. Check cache
    const cacheKey = generateCacheKey(body);
    const cached = await checkCache(supabase, cacheKey);
    if (cached) {
      return new Response(JSON.stringify(cached), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // 6. Process with AI
    const result = await processWithAI(body);

    // 7. Store results
    await storeResults(supabase, result);

    // 8. Cache response
    await cacheResponse(supabase, cacheKey, result);

    // 9. Return response
    return new Response(JSON.stringify(result), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });

  } catch (error) {
    console.error("Edge function error:", error);
    
    // Handle specific error types
    if (error.message.includes("rate limit")) {
      return new Response(JSON.stringify({ error: "Rate limit exceeded" }), {
        status: 429,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
```

### 5.4 Edge Function Specifications

#### 5.4.1 research-market

| Attribute | Value |
|-----------|-------|
| **Endpoint** | `/functions/v1/research-market` |
| **Method** | POST |
| **Auth** | Optional (JWT) |
| **Purpose** | Generate comprehensive market research reports |
| **Primary AI** | Lovable AI Gateway → Perplexity (search) |
| **Fallback AI** | OpenAI GPT-4o |

**Request Schema:**
```typescript
interface MarketResearchRequest {
  dma: string;                        // Required: Nielsen DMA code
  naics_codes: string[];              // Required: Industry codes
  company_size?: string;              // Optional: Size filter
  additional_context?: string;        // Optional: Extra context
  deep_research?: boolean;            // Optional: Enhanced depth
  knowledgeDocumentIds?: string[];    // Optional: RAG document IDs
  customConfig?: {
    model?: string;
    prompts?: Record<string, string>;
  };
}
```

**Response Schema:**
```typescript
interface MarketResearchResponse {
  session_id: string;                 // Database session ID
  report_markdown: string;            // Full report content
  prospects: Prospect[];              // Generated prospect list
  tam_breakdown: {
    total: number;
    serviceable: number;
    obtainable: number;
  };
  citations?: string[];               // Source citations
  metadata: {
    model_used: string;
    generation_time_ms: number;
    cache_hit: boolean;
  };
}

interface Prospect {
  company_name: string;
  contact_name: string;
  email: string;
  title: string;
  industry: string;
  size: string;
  location: string;
  lead_score: number;
  contacts?: Contact[];
}
```

#### 5.4.2 research-account

| Attribute | Value |
|-----------|-------|
| **Endpoint** | `/functions/v1/research-account` |
| **Method** | POST |
| **Purpose** | Generate account-specific sales research |
| **AI Strategy** | Perplexity (search) → Lovable AI (synthesis) |

**Request Schema:**
```typescript
interface AccountResearchRequest {
  accountName: string;               // Required: Company name
  website?: string;                  // Optional: Company website
  industry?: string;                 // Optional: Industry context
  subIndustry?: string;              // Optional: Sub-industry
  knowledgeDocumentIds?: string[];   // Optional: RAG context
}
```

**Response Schema:**
```typescript
interface AccountResearchResponse {
  research: string;                  // Markdown research content
  citations: string[];               // Source URLs
  structured_data?: {
    company_overview: string;
    key_contacts: Contact[];
    recent_news: NewsItem[];
    competitors: string[];
    opportunities: string[];
  };
}
```

#### 5.4.3 generate-email

| Attribute | Value |
|-----------|-------|
| **Endpoint** | `/functions/v1/generate-email` |
| **Method** | POST |
| **Purpose** | Generate personalized outreach content |
| **AI Model** | Lovable AI (google/gemini-2.5-flash) |

**Request Schema:**
```typescript
interface GenerateEmailRequest {
  stageName: string;                 // Required: Pipeline stage
  outreachType: "email" | "call" | "voicemail" | "presentation";
  accountName: string;
  accountResearch?: string;          // Account context
  stageConfig: StageConfiguration;   // Full stage config
  knowledgeDocumentIds?: string[];   // Case studies, etc.
  regenerate?: boolean;              // Force regeneration
}
```

**Response Schema:**
```typescript
interface GenerateEmailResponse {
  subject?: string;                  // Email subject
  body: string;                      // Main content
  metadata: {
    model_used: string;
    tone: string;
    word_count: number;
  };
}
```

#### 5.4.4 chat-researcher

| Attribute | Value |
|-----------|-------|
| **Endpoint** | `/functions/v1/chat-researcher` |
| **Method** | POST |
| **Purpose** | Conversational AI research assistant |
| **Response** | Server-Sent Events (streaming) |

**Request Schema:**
```typescript
interface ChatResearcherRequest {
  messages: ChatMessage[];           // Conversation history
  accountName: string;
  existingResearch?: string;         // Context from prior research
  companyDetails?: {
    website?: string;
    industry?: string;
  };
}

interface ChatMessage {
  role: "user" | "assistant" | "system";
  content: string;
}
```

**Response:** Server-Sent Events stream

#### 5.4.5 parse-document

| Attribute | Value |
|-----------|-------|
| **Endpoint** | `/functions/v1/parse-document` |
| **Method** | POST |
| **Purpose** | Parse uploaded documents for RAG |
| **Supported** | PDF, DOCX, PPTX, TXT, MD |

**Request Schema:**
```typescript
interface ParseDocumentRequest {
  documentId: string;                // Storage path
  extractMetadata?: boolean;
}
```

**Response Schema:**
```typescript
interface ParseDocumentResponse {
  content: string;                   // Extracted text
  metadata: {
    pages?: number;
    word_count: number;
    file_type: string;
  };
  chunks?: TextChunk[];              // For RAG chunking
}
```

---

## 6. Database Design

### 6.1 Entity Relationship Diagram

```
                                    ┌─────────────────────┐
                                    │     auth.users      │
                                    │    (Supabase)       │
                                    └──────────┬──────────┘
                                               │
                    ┌──────────────────────────┼──────────────────────────┐
                    │                          │                          │
                    ▼                          ▼                          ▼
        ┌───────────────────┐      ┌───────────────────┐      ┌───────────────────┐
        │     profiles      │      │    user_roles     │      │   audit_logs      │
        │    (planned)      │      │    (planned)      │      │    (planned)      │
        └───────────────────┘      └───────────────────┘      └───────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                 MARKET RESEARCH                                        │
├───────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─────────────────────┐         ┌─────────────────────┐                              │
│  │ market_research_    │ 1     * │     prospects       │                              │
│  │    sessions         │────────▶│                     │                              │
│  └─────────────────────┘         └─────────────────────┘                              │
│                                                                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                 ACCOUNT RESEARCH                                       │
├───────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─────────────────────┐         ┌─────────────────────┐                              │
│  │  account_research   │         │  custom_outreaches  │                              │
│  │                     │         │                     │                              │
│  └─────────────────────┘         └─────────────────────┘                              │
│                                                                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                 PIPELINE CONFIGURATION                                 │
├───────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─────────────────────┐         ┌─────────────────────┐                              │
│  │ stage_configurations│         │    saved_emails     │                              │
│  │                     │         │                     │                              │
│  └─────────────────────┘         └─────────────────────┘                              │
│                                                                                        │
│  ┌─────────────────────┐                                                              │
│  │   prompt_versions   │                                                              │
│  │                     │                                                              │
│  └─────────────────────┘                                                              │
│                                                                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                 KNOWLEDGE BASE                                         │
├───────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─────────────────────┐         ┌─────────────────────┐                              │
│  │ knowledge_documents │ 1     * │  document_versions  │                              │
│  │                     │────────▶│                     │                              │
│  └─────────────────────┘         └─────────────────────┘                              │
│                                                                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                 AE ACTIVITY TRACKING                                   │
├───────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐            │
│  │   ae_activities     │  │    ae_feedback      │  │  ae_chat_messages   │            │
│  │                     │  │                     │  │                     │            │
│  └─────────────────────┘  └─────────────────────┘  └─────────────────────┘            │
│                                                                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                 CACHING                                                │
├───────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─────────────────────┐  ┌─────────────────────┐  ┌─────────────────────┐            │
│  │  perplexity_cache   │  │  generation_cache   │  │ comparison_cache    │            │
│  │                     │  │                     │  │                     │            │
│  └─────────────────────┘  └─────────────────────┘  └─────────────────────┘            │
│                                                                                        │
│  ┌─────────────────────┐                                                              │
│  │model_comparison_cache│                                                              │
│  │                     │                                                              │
│  └─────────────────────┘                                                              │
│                                                                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘

┌───────────────────────────────────────────────────────────────────────────────────────┐
│                                 ANALYTICS (PLANNED)                                    │
├───────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  ┌─────────────────────┐                                                              │
│  │  ai_usage_tracking  │                                                              │
│  │                     │                                                              │
│  └─────────────────────┘                                                              │
│                                                                                        │
└───────────────────────────────────────────────────────────────────────────────────────┘
```

### 6.2 Table Schemas

#### 6.2.1 Core Business Tables

**market_research_sessions**
```sql
CREATE TABLE public.market_research_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt TEXT NOT NULL,
  report_markdown TEXT NOT NULL,
  custom_name TEXT,                    -- User-defined name
  notes TEXT,                          -- User notes
  is_favorite BOOLEAN DEFAULT FALSE,   -- Starred status
  is_public BOOLEAN DEFAULT FALSE,     -- Public sharing
  share_token TEXT UNIQUE,             -- Public share URL token
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_sessions_created ON market_research_sessions(created_at DESC);
CREATE INDEX idx_sessions_share ON market_research_sessions(share_token) WHERE share_token IS NOT NULL;
```

**prospects**
```sql
CREATE TABLE public.prospects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id UUID REFERENCES market_research_sessions(id) NOT NULL,
  user_id UUID,                        -- Optional user association
  company_name TEXT NOT NULL,
  contact_name TEXT NOT NULL,
  email TEXT NOT NULL,
  title TEXT NOT NULL,
  industry TEXT NOT NULL,
  size TEXT NOT NULL,
  location TEXT NOT NULL,
  lead_score INTEGER DEFAULT 0,
  contacts JSONB,                      -- Additional contacts array
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_prospects_session ON prospects(session_id);
CREATE INDEX idx_prospects_lead_score ON prospects(lead_score DESC);
CREATE INDEX idx_prospects_company ON prospects(company_name);
```

**account_research**
```sql
CREATE TABLE public.account_research (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  account_name TEXT NOT NULL,
  research_markdown TEXT NOT NULL,
  research_data JSONB,                 -- Structured data extraction
  created_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_account_research_name ON account_research(account_name);
CREATE INDEX idx_account_research_created ON account_research(created_at DESC);
```

**stage_configurations**
```sql
CREATE TABLE public.stage_configurations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_name TEXT NOT NULL UNIQUE,
  stage_description TEXT,
  parent_stage TEXT,                   -- Hierarchical stages
  display_order INTEGER,
  
  -- Content templates
  prompt TEXT NOT NULL DEFAULT '',
  email_subject_template TEXT,
  email_body_template TEXT,
  email_template TEXT,
  call_script_template TEXT,
  voicemail_template TEXT,
  
  -- AI configuration
  ai_model TEXT,
  custom_system_prompt TEXT,
  custom_parameters JSONB,
  
  -- Tone and style
  tone_of_voice TEXT,
  custom_tone TEXT,
  
  -- Data sources and triggers
  data_sources JSONB DEFAULT '{}',
  trigger_rule TEXT,
  outreach_type TEXT,
  
  -- Knowledge base integration
  knowledge_document_ids TEXT[],
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_stage_configs_order ON stage_configurations(display_order);
CREATE INDEX idx_stage_configs_parent ON stage_configurations(parent_stage);
```

#### 6.2.2 Knowledge Base Tables

**knowledge_documents**
```sql
CREATE TABLE public.knowledge_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,             -- Storage path
  file_type TEXT NOT NULL,             -- MIME type
  file_size INTEGER NOT NULL,          -- Bytes
  description TEXT,
  tags TEXT[],                         -- Categorization tags
  
  -- Processing status
  is_processed BOOLEAN DEFAULT FALSE,
  processing_status TEXT,              -- 'pending', 'processing', 'complete', 'error'
  processing_error TEXT,
  extracted_content TEXT,              -- Parsed text content
  
  -- Timestamps
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexes
CREATE INDEX idx_knowledge_docs_type ON knowledge_documents(file_type);
CREATE INDEX idx_knowledge_docs_tags ON knowledge_documents USING GIN(tags);
CREATE INDEX idx_knowledge_docs_status ON knowledge_documents(processing_status);
```

**document_versions**
```sql
CREATE TABLE public.document_versions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_id UUID REFERENCES knowledge_documents(id) ON DELETE CASCADE,
  version_number INTEGER DEFAULT 1,
  change_type TEXT DEFAULT 'create',   -- 'create', 'update', 'replace'
  description TEXT,
  tags TEXT[],
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### 6.2.3 Activity & Feedback Tables

**ae_activities**
```sql
CREATE TABLE public.ae_activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outreach_card_name TEXT NOT NULL,
  activity_type TEXT NOT NULL,         -- 'copy', 'regenerate', 'edit', 'share'
  metadata JSONB,                      -- Additional context
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ae_activities_card ON ae_activities(outreach_card_name);
CREATE INDEX idx_ae_activities_type ON ae_activities(activity_type);
CREATE INDEX idx_ae_activities_created ON ae_activities(created_at DESC);
```

**ae_feedback**
```sql
CREATE TABLE public.ae_feedback (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  outreach_card_name TEXT NOT NULL,
  feedback_type TEXT NOT NULL,         -- 'positive', 'negative', 'suggestion'
  comment TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ae_feedback_card ON ae_feedback(outreach_card_name);
CREATE INDEX idx_ae_feedback_type ON ae_feedback(feedback_type);
```

**ae_chat_messages**
```sql
CREATE TABLE public.ae_chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  account_name TEXT NOT NULL,
  user_id UUID,
  role TEXT NOT NULL,                  -- 'user', 'assistant'
  content TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_chat_messages_session ON ae_chat_messages(session_id);
CREATE INDEX idx_chat_messages_account ON ae_chat_messages(account_name);
```

#### 6.2.4 Caching Tables

**perplexity_cache**
```sql
CREATE TABLE public.perplexity_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  query_hash TEXT NOT NULL UNIQUE,     -- SHA-256 of query
  query_text TEXT NOT NULL,
  response_content TEXT NOT NULL,
  citations JSONB DEFAULT '[]',
  expires_at TIMESTAMPTZ NOT NULL,     -- Cache TTL
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_perplexity_cache_hash ON perplexity_cache(query_hash);
CREATE INDEX idx_perplexity_cache_expires ON perplexity_cache(expires_at);
```

**generation_cache**
```sql
CREATE TABLE public.generation_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key TEXT NOT NULL UNIQUE,
  stage_name TEXT NOT NULL,
  outreach_type TEXT,
  subject TEXT NOT NULL,
  body TEXT NOT NULL,
  config_snapshot JSONB DEFAULT '{}',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_generation_cache_key ON generation_cache(cache_key);
CREATE INDEX idx_generation_cache_expires ON generation_cache(expires_at);
```

**model_comparison_cache**
```sql
CREATE TABLE public.model_comparison_cache (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cache_key TEXT NOT NULL UNIQUE,
  stage_name TEXT NOT NULL,
  outreach_type TEXT NOT NULL,
  system_prompt_hash TEXT NOT NULL,
  left_model TEXT NOT NULL,
  right_model TEXT NOT NULL,
  left_output JSONB NOT NULL,
  right_output JSONB NOT NULL,
  metrics JSONB NOT NULL,
  is_public BOOLEAN DEFAULT FALSE,
  share_token TEXT UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);
```

#### 6.2.5 Analytics Tables

**ai_usage_tracking**
```sql
CREATE TABLE public.ai_usage_tracking (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  function_name TEXT NOT NULL,
  stage_name TEXT,
  outreach_type TEXT,
  tokens_used INTEGER,
  success BOOLEAN DEFAULT TRUE,
  error_message TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_ai_usage_function ON ai_usage_tracking(function_name);
CREATE INDEX idx_ai_usage_created ON ai_usage_tracking(created_at DESC);
```

### 6.3 Planned Tables (Q1 2026)

#### 6.3.1 RBAC Tables

```sql
-- User profiles with extended information
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  email TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  role TEXT DEFAULT 'viewer',          -- 'admin', 'manager', 'ae', 'viewer'
  team TEXT,
  department TEXT,
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Role definitions
CREATE TABLE public.roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  permissions JSONB NOT NULL,          -- Permission matrix
  is_system BOOLEAN DEFAULT FALSE,     -- Cannot be deleted
  created_at TIMESTAMPTZ DEFAULT now()
);

-- User-role assignments
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
  assigned_by UUID,
  assigned_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, role_id)
);
```

#### 6.3.2 Audit Logging

```sql
CREATE TABLE public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  user_email TEXT,
  action TEXT NOT NULL,                -- 'create', 'read', 'update', 'delete', 'export'
  resource_type TEXT NOT NULL,         -- 'research', 'prospect', 'outreach', etc.
  resource_id TEXT,
  old_value JSONB,
  new_value JSONB,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_audit_user ON audit_logs(user_id);
CREATE INDEX idx_audit_action ON audit_logs(action);
CREATE INDEX idx_audit_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at DESC);

-- Partition by month for performance
-- CREATE TABLE audit_logs_2026_01 PARTITION OF audit_logs
--   FOR VALUES FROM ('2026-01-01') TO ('2026-02-01');
```

### 6.4 Storage Buckets

| Bucket | Purpose | Public | RLS |
|--------|---------|--------|-----|
| `knowledge-base` | Document uploads | No | Yes |
| `exports` (planned) | Report exports | No | Yes |
| `avatars` (planned) | User avatars | Yes | Yes |

---

## 7. AI/ML Integration

### 7.1 AI Gateway Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              AI REQUEST ORCHESTRATION                                    │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐    │
│  │                             Edge Function                                        │    │
│  │  ┌─────────────────────────────────────────────────────────────────────────┐    │    │
│  │  │                         AI Request Handler                               │    │    │
│  │  │                                                                          │    │    │
│  │  │   1. Parse Request → 2. Check Cache → 3. Select Model                   │    │    │
│  │  │                                                                          │    │    │
│  │  └────────────────────────────────┬─────────────────────────────────────────┘    │    │
│  │                                   │                                              │    │
│  │           ┌───────────────────────┼───────────────────────┐                     │    │
│  │           │                       │                       │                     │    │
│  │           ▼                       ▼                       ▼                     │    │
│  │  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐            │    │
│  │  │   Perplexity    │    │   Lovable AI    │    │   OpenAI API    │            │    │
│  │  │   (Search)      │    │   (Primary)     │    │   (Fallback)    │            │    │
│  │  │                 │    │                 │    │                 │            │    │
│  │  │  Real-time web  │    │  gemini-2.5     │    │  gpt-4o         │            │    │
│  │  │  search + cite  │    │  flash/pro      │    │  gpt-4o-mini    │            │    │
│  │  └─────────────────┘    └─────────────────┘    └─────────────────┘            │    │
│  │           │                       │                       │                     │    │
│  │           └───────────────────────┼───────────────────────┘                     │    │
│  │                                   │                                              │    │
│  │                                   ▼                                              │    │
│  │  ┌─────────────────────────────────────────────────────────────────────────┐    │    │
│  │  │              Response Processing + Caching + Storage                     │    │    │
│  │  └─────────────────────────────────────────────────────────────────────────┘    │    │
│  └─────────────────────────────────────────────────────────────────────────────────┘    │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 7.2 Model Configuration

```typescript
// AI Model Configuration
const AI_MODELS = {
  "lovable-flash": {
    id: "google/gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "lovable",
    context: 1000000,
    costTier: "low",
    latency: "fast",
    useCases: ["email", "chat", "simple-research"],
  },
  "lovable-pro": {
    id: "google/gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "lovable",
    context: 2000000,
    costTier: "medium",
    latency: "medium",
    useCases: ["complex-research", "analysis", "multimodal"],
  },
  "openai-4o": {
    id: "gpt-4o",
    name: "GPT-4o",
    provider: "openai",
    context: 128000,
    costTier: "high",
    latency: "medium",
    useCases: ["fallback", "specific-requirements"],
  },
  "openai-4o-mini": {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    provider: "openai",
    context: 128000,
    costTier: "low",
    latency: "fast",
    useCases: ["fallback", "cost-sensitive"],
  },
} as const;
```

### 7.3 Lovable AI Gateway Integration

```typescript
// Lovable AI Gateway call pattern
async function callLovableAI(
  messages: ChatMessage[],
  options: AIOptions = {}
): Promise<AIResponse> {
  const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
  if (!LOVABLE_API_KEY) {
    throw new Error("LOVABLE_API_KEY not configured");
  }

  const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${LOVABLE_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options.model || "google/gemini-2.5-flash",
      messages,
      stream: options.stream || false,
      max_tokens: options.maxTokens,
      temperature: options.temperature,
    }),
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("Rate limit exceeded");
    }
    if (response.status === 402) {
      throw new Error("Payment required - add credits");
    }
    throw new Error(`AI Gateway error: ${response.status}`);
  }

  if (options.stream) {
    return response; // Return stream for SSE
  }

  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    model: data.model,
    usage: data.usage,
  };
}
```

### 7.4 Perplexity Integration

```typescript
// Perplexity API for real-time search
async function searchWithPerplexity(
  query: string,
  options: PerplexityOptions = {}
): Promise<PerplexityResponse> {
  const PERPLEXITY_API_KEY = Deno.env.get("PERPLEXITY_API_KEY");
  if (!PERPLEXITY_API_KEY) {
    console.warn("Perplexity API key not configured, skipping search");
    return { content: "", citations: [] };
  }

  // Check cache first
  const cacheKey = await hashQuery(query);
  const cached = await getCachedResult(supabase, cacheKey);
  if (cached) {
    return cached;
  }

  const response = await fetch("https://api.perplexity.ai/chat/completions", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${PERPLEXITY_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: options.model || "sonar",
      messages: [
        {
          role: "system",
          content: options.systemPrompt || "You are a B2B research assistant...",
        },
        { role: "user", content: query },
      ],
      search_recency_filter: options.recencyFilter || "month",
    }),
  });

  if (!response.ok) {
    throw new Error(`Perplexity API error: ${response.status}`);
  }

  const data = await response.json();
  const result = {
    content: data.choices[0].message.content,
    citations: data.citations || [],
  };

  // Cache the result
  await cacheResult(supabase, cacheKey, query, result.content, result.citations);

  return result;
}
```

### 7.5 Prompt Engineering Patterns

#### 7.5.1 Market Research System Prompt
```typescript
const MARKET_RESEARCH_SYSTEM_PROMPT = `You are an elite market research analyst specializing in B2B sales intelligence for media and advertising markets.

CONTEXT:
- Target DMA: {{dma}}
- Industry (NAICS): {{naics_description}}
- Company Size Range: {{size_range}}

RESEARCH FRAMEWORK:
1. **Market Overview**: Size, growth trends, key drivers
2. **TAM/SAM/SOM Analysis**: Quantified market opportunity
3. **Competitive Landscape**: Key players, market share
4. **Industry Trends**: Technology, regulatory, consumer shifts
5. **Target Account Identification**: High-value prospects

OUTPUT REQUIREMENTS:
- Use markdown formatting with clear headers
- Include specific data points and statistics
- Cite sources when available
- Provide actionable insights
- Estimate confidence levels for projections

TONE: Professional, data-driven, actionable`;
```

#### 7.5.2 Email Generation System Prompt
```typescript
const EMAIL_GENERATION_SYSTEM_PROMPT = `You are an expert B2B sales copywriter crafting personalized outreach for iHeartMedia.

ACCOUNT CONTEXT:
{{account_research}}

STAGE: {{stage_name}}
TONE: {{tone_of_voice}}

CONSTRAINTS:
- Email length: 100-200 words
- Subject line: Max 50 characters
- Include specific account references
- End with clear call-to-action
- Avoid generic phrases

OUTPUT FORMAT:
Subject: [Compelling subject line]

[Personalized opening referencing specific account insight]

[Value proposition aligned with account needs]

[Proof point or case study reference]

[Clear, specific call-to-action]

[Professional signature block]`;
```

### 7.6 RAG Pipeline (Planned Q1)

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              RAG PIPELINE ARCHITECTURE                                   │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  INGESTION                                                                               │
│  ─────────                                                                               │
│                                                                                          │
│  Document Upload ──▶ parse-document ──▶ Text Extraction ──▶ Chunking                   │
│       │                   │                   │                 │                       │
│       ▼                   ▼                   ▼                 ▼                       │
│  knowledge_documents   Metadata          Clean Text        Text Chunks                  │
│                                                                 │                       │
│                                                                 ▼                       │
│                                              Embedding Generation (OpenAI Ada-3)        │
│                                                                 │                       │
│                                                                 ▼                       │
│                                              document_embeddings (pgvector)             │
│                                                                                          │
│  RETRIEVAL                                                                               │
│  ─────────                                                                               │
│                                                                                          │
│  User Query ──▶ Query Embedding ──▶ Vector Similarity Search ──▶ Top-K Chunks          │
│       │                                                              │                  │
│       ▼                                                              ▼                  │
│  Context Window                                              Ranked Results             │
│       │                                                              │                  │
│       └──────────────────────────┬───────────────────────────────────┘                  │
│                                  │                                                       │
│                                  ▼                                                       │
│                          LLM Generation with Retrieved Context                          │
│                                  │                                                       │
│                                  ▼                                                       │
│                          Grounded Response + Source Attribution                         │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 8. External Integrations

### 8.1 Integration Overview

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              INTEGRATION ARCHITECTURE                                    │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  ┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐           │
│  │  TopLine    │     │    MCP      │     │  External   │     │    Data     │           │
│  │  Backend    │◀───▶│  Connector  │◀───▶│    API      │────▶│   Storage   │           │
│  └─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘           │
│                                                                                          │
│  Current Integrations:                                                                   │
│  ─────────────────────                                                                   │
│  • Perplexity API (Direct) ✅                                                           │
│  • Lovable AI Gateway ✅                                                                │
│                                                                                          │
│  Q1 2026 Integrations:                                                                  │
│  ─────────────────────                                                                   │
│  • FuturiOS/FDP (API)      - Account data, revenue metrics                             │
│  • ZoomInfo (MCP)          - Contact enrichment, org charts                            │
│  • Salesforce (MCP)        - CRM sync, opportunity data                                │
│  • Seismic/The Mic (S3)    - Case studies, sales assets                                │
│  • AWS S3/Lambda           - File storage, processing                                  │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 8.2 FuturiOS/FDP Integration (Planned)

| Attribute | Value |
|-----------|-------|
| **Type** | REST API |
| **Auth** | OAuth 2.0 / API Key |
| **Data** | Account records, revenue, billing |
| **Sync** | Real-time + batch |

```typescript
// FuturiOS API Client (Planned)
interface FuturiOSClient {
  getAccount(accountId: string): Promise<FDPAccount>;
  getAccountRevenue(accountId: string, period: DateRange): Promise<RevenueData>;
  searchAccounts(query: AccountQuery): Promise<FDPAccount[]>;
  getContacts(accountId: string): Promise<FDPContact[]>;
}

interface FDPAccount {
  id: string;
  name: string;
  status: string;
  revenue: number;
  category: string;
  primaryContact: FDPContact;
  billingInfo: BillingInfo;
}
```

### 8.3 ZoomInfo MCP Integration (Planned)

| Attribute | Value |
|-----------|-------|
| **Type** | MCP Connector |
| **Auth** | OAuth 2.0 |
| **Data** | Contacts, company profiles, org charts |

```typescript
// ZoomInfo MCP Tools (Planned)
interface ZoomInfoMCP {
  tools: {
    searchCompany: (query: string) => Promise<ZoomInfoCompany>;
    getContacts: (companyId: string) => Promise<ZoomInfoContact[]>;
    getOrgChart: (companyId: string) => Promise<OrgChart>;
    enrichContact: (email: string) => Promise<EnrichedContact>;
  };
}
```

### 8.4 Salesforce MCP Integration (Planned)

| Attribute | Value |
|-----------|-------|
| **Type** | MCP Connector |
| **Auth** | OAuth 2.0 |
| **Data** | Accounts, opportunities, activities |
| **Sync** | Bidirectional |

```typescript
// Salesforce MCP Tools (Planned)
interface SalesforceMCP {
  tools: {
    getAccount: (accountId: string) => Promise<SFAccount>;
    getOpportunities: (accountId: string) => Promise<SFOpportunity[]>;
    createActivity: (activity: ActivityInput) => Promise<SFActivity>;
    syncOutreach: (outreach: OutreachData) => Promise<SyncResult>;
  };
}
```

### 8.5 Seismic/The Mic Integration (Planned)

| Attribute | Value |
|-----------|-------|
| **Type** | S3 + API |
| **Auth** | AWS IAM / API Key |
| **Data** | Case studies, presentations, assets |

```typescript
// Seismic Integration (Planned)
interface SeismicClient {
  searchAssets(query: AssetQuery): Promise<SeismicAsset[]>;
  getAsset(assetId: string): Promise<AssetContent>;
  getCaseStudies(industry: string): Promise<CaseStudy[]>;
  getRelevantContent(context: ContentContext): Promise<RecommendedAssets>;
}
```

---

## 9. Authentication & Authorization

### 9.1 Authentication Flow

```
┌──────────┐     ┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│  User    │────▶│   Auth UI    │────▶│ Supabase Auth│────▶│   JWT Token  │
│          │◀────│   (React)    │◀────│              │◀────│   (Session)  │
└──────────┘     └──────────────┘     └──────────────┘     └──────────────┘
     │                                                             │
     │                                                             │
     │           ┌─────────────────────────────────────────────────┘
     │           │
     ▼           ▼
┌─────────────────────┐     ┌──────────────────────────────────────┐
│    AuthContext      │────▶│          ProtectedRoute              │
│  (React Context)    │     │                                      │
│                     │     │  ┌────────────────────────────────┐  │
│  • user             │     │  │         Workspace               │  │
│  • session          │     │  │         AIConfig                │  │
│  • isLoading        │     │  │         MarketResearchConfig    │  │
│  • signIn/Out       │     │  └────────────────────────────────┘  │
└─────────────────────┘     └──────────────────────────────────────┘
```

### 9.2 Current Auth Implementation

```typescript
// src/hooks/useAuth.tsx
interface AuthContextType {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: AuthError }>;
  signUp: (email: string, password: string) => Promise<{ error?: AuthError }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error?: AuthError }>;
  updatePassword: (newPassword: string) => Promise<{ error?: AuthError }>;
}

// Protected Route component
const ProtectedRoute = ({ children }: { children: ReactNode }) => {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !user) {
      navigate("/auth");
    }
  }, [user, isLoading, navigate]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return user ? <>{children}</> : null;
};
```

### 9.3 RBAC System (Planned Q1 2026)

#### 9.3.1 Role Hierarchy

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              ROLE-BASED ACCESS CONTROL                                   │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│                                    ┌──────────┐                                         │
│                                    │  Admin   │                                         │
│                                    │  (Full)  │                                         │
│                                    └────┬─────┘                                         │
│                                         │                                               │
│                              ┌──────────┴──────────┐                                    │
│                              │                     │                                    │
│                        ┌─────┴─────┐         ┌─────┴─────┐                              │
│                        │  Manager  │         │  Sales    │                              │
│                        │  (Team)   │         │   Ops     │                              │
│                        └─────┬─────┘         └─────┬─────┘                              │
│                              │                     │                                    │
│                        ┌─────┴─────┐               │                                    │
│                        │    AE     │───────────────┘                                    │
│                        │ (Execute) │                                                    │
│                        └─────┬─────┘                                                    │
│                              │                                                          │
│                        ┌─────┴─────┐                                                    │
│                        │  Viewer   │                                                    │
│                        │  (Read)   │                                                    │
│                        └───────────┘                                                    │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

#### 9.3.2 Permission Matrix

| Permission | Admin | Manager | Sales Ops | AE | Viewer |
|------------|-------|---------|-----------|-----|--------|
| **User Management** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **RBAC Configuration** | ✅ | ❌ | ❌ | ❌ | ❌ |
| **AI Prompt Config** | ✅ | ❌ | ✅ | ❌ | ❌ |
| **Knowledge Base Edit** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Stage Config** | ✅ | ✅ | ✅ | ❌ | ❌ |
| **Market Research** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Generate Outreach** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **Export Data** | ✅ | ✅ | ✅ | ✅ | ❌ |
| **View Reports** | ✅ | ✅ | ✅ | ✅ | ✅ |
| **Audit Logs** | ✅ | ✅ | ❌ | ❌ | ❌ |

#### 9.3.3 RBAC Implementation Pattern

```typescript
// Permission checking utility
interface Permission {
  action: "create" | "read" | "update" | "delete" | "export";
  resource: "users" | "research" | "outreach" | "config" | "knowledge" | "audit";
}

function hasPermission(userRole: Role, permission: Permission): boolean {
  const rolePermissions = ROLE_PERMISSIONS[userRole];
  return rolePermissions[permission.resource]?.includes(permission.action) ?? false;
}

// React hook for permission checking
function usePermission(permission: Permission): boolean {
  const { user } = useAuth();
  const userRole = useUserRole(user?.id);
  
  return useMemo(() => {
    if (!userRole) return false;
    return hasPermission(userRole, permission);
  }, [userRole, permission]);
}

// Protected component wrapper
function RequirePermission({ 
  permission, 
  children, 
  fallback 
}: RequirePermissionProps) {
  const hasAccess = usePermission(permission);
  
  if (!hasAccess) {
    return fallback || <AccessDenied />;
  }
  
  return <>{children}</>;
}
```

### 9.4 Row Level Security (RLS)

#### 9.4.1 Current RLS Policies

```sql
-- Current: Most tables have permissive policies for prototype
-- These need to be updated for MVP with proper user scoping

-- Example: Prospects table (current - permissive)
ALTER TABLE prospects ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all access to prospects"
  ON prospects FOR ALL
  USING (true)
  WITH CHECK (true);
```

#### 9.4.2 MVP RLS Policies (Planned)

```sql
-- User-scoped access
CREATE POLICY "Users can view own prospects"
  ON prospects FOR SELECT
  USING (
    auth.uid() = user_id 
    OR user_id IS NULL
    OR EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = auth.uid() 
      AND role_name IN ('admin', 'manager')
    )
  );

CREATE POLICY "Users can create own prospects"
  ON prospects FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Manager/Admin can view all
CREATE POLICY "Managers can view team prospects"
  ON prospects FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN profiles p ON p.user_id = prospects.user_id
      WHERE ur.user_id = auth.uid()
      AND ur.role_name = 'manager'
      AND p.team = (SELECT team FROM profiles WHERE user_id = auth.uid())
    )
  );

-- Audit logs: Admin only
CREATE POLICY "Only admins can view audit logs"
  ON audit_logs FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_id = auth.uid()
      AND role_name = 'admin'
    )
  );
```

---

## 10. API Specifications

### 10.1 Supabase Client Usage

```typescript
import { supabase } from "@/integrations/supabase/client";

// Query patterns
// ─────────────

// Basic select with filters
const { data, error } = await supabase
  .from("prospects")
  .select("*")
  .eq("session_id", sessionId)
  .order("lead_score", { ascending: false })
  .limit(50);

// Select with joins (using foreign key relationships)
const { data, error } = await supabase
  .from("market_research_sessions")
  .select(`
    *,
    prospects (*)
  `)
  .eq("id", sessionId)
  .single();

// Insert with returning
const { data, error } = await supabase
  .from("account_research")
  .insert({
    account_name: accountName,
    research_markdown: markdown,
    research_data: structuredData,
  })
  .select()
  .single();

// Update with filters
const { data, error } = await supabase
  .from("stage_configurations")
  .update({ prompt: newPrompt, updated_at: new Date().toISOString() })
  .eq("stage_name", stageName)
  .select()
  .single();

// Upsert pattern
const { data, error } = await supabase
  .from("stage_configurations")
  .upsert(
    { stage_name: name, prompt: prompt },
    { onConflict: "stage_name" }
  )
  .select()
  .single();

// Delete with cascade consideration
const { error } = await supabase
  .from("market_research_sessions")
  .delete()
  .eq("id", sessionId);
```

### 10.2 Edge Function Invocation

```typescript
// Standard invocation
const { data, error } = await supabase.functions.invoke("research-market", {
  body: {
    dma: selectedDMA,
    naics_codes: selectedCodes,
    deep_research: true,
  },
});

// With authorization header (when JWT required)
const { data, error } = await supabase.functions.invoke("research-market", {
  body: { /* ... */ },
  headers: {
    Authorization: `Bearer ${session.access_token}`,
  },
});

// Streaming response (for chat)
const response = await fetch(
  `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/chat-researcher`,
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY}`,
    },
    body: JSON.stringify({ messages, accountName }),
  }
);

// Process SSE stream
const reader = response.body?.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  // Process SSE data
}
```

### 10.3 Error Handling Patterns

```typescript
// Standard try-catch with toast
async function fetchData() {
  try {
    const { data, error } = await supabase.from("table").select();
    
    if (error) throw error;
    
    return data;
  } catch (error) {
    console.error("Database error:", error);
    toast({
      title: "Error",
      description: error instanceof Error ? error.message : "An error occurred",
      variant: "destructive",
    });
    return null;
  }
}

// TanStack Query error handling
const { data, error, isError, refetch } = useQuery({
  queryKey: ["prospects", sessionId],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("prospects")
      .select("*")
      .eq("session_id", sessionId);
    
    if (error) throw error;
    return data;
  },
  retry: 3,
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
});

// Error boundary for components
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Component error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <ErrorFallback error={this.state.error} />;
    }
    return this.props.children;
  }
}
```

### 10.4 TanStack Query Patterns

```typescript
// Query hook pattern
function useProspects(sessionId: string) {
  return useQuery({
    queryKey: ["prospects", sessionId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("prospects")
        .select("*")
        .eq("session_id", sessionId)
        .order("lead_score", { ascending: false });
      
      if (error) throw error;
      return data;
    },
    enabled: !!sessionId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 30 * 60 * 1000,   // 30 minutes
  });
}

// Mutation with optimistic updates
function useUpdateProspectScore() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, score }: { id: string; score: number }) => {
      const { data, error } = await supabase
        .from("prospects")
        .update({ lead_score: score })
        .eq("id", id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onMutate: async ({ id, score }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["prospects"] });
      
      // Snapshot previous value
      const previousProspects = queryClient.getQueryData(["prospects"]);
      
      // Optimistically update
      queryClient.setQueryData(["prospects"], (old: Prospect[]) =>
        old?.map((p) => (p.id === id ? { ...p, lead_score: score } : p))
      );
      
      return { previousProspects };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      queryClient.setQueryData(["prospects"], context?.previousProspects);
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["prospects"] });
    },
  });
}

// Infinite query for pagination
function useInfiniteResearchHistory() {
  return useInfiniteQuery({
    queryKey: ["research-history"],
    queryFn: async ({ pageParam = 0 }) => {
      const { data, error } = await supabase
        .from("market_research_sessions")
        .select("*")
        .order("created_at", { ascending: false })
        .range(pageParam, pageParam + 19);
      
      if (error) throw error;
      return data;
    },
    getNextPageParam: (lastPage, allPages) =>
      lastPage.length === 20 ? allPages.length * 20 : undefined,
  });
}
```

---

## 11. Security Architecture

### 11.1 Security Layers

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              SECURITY ARCHITECTURE                                       │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  Layer 1: Network Security                                                               │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                              HTTPS/TLS 1.3                                         │  │
│  │                         All traffic encrypted in transit                           │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  Layer 2: Authentication                                                                 │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                            Supabase Auth (JWT)                                     │  │
│  │     Email/Password │ Magic Links │ OAuth (Google - Planned) │ SSO (Planned)       │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  Layer 3: Authorization                                                                  │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                     Row Level Security (RLS) + RBAC                                │  │
│  │              User-scoped data │ Role-based permissions │ Team isolation            │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  Layer 4: Secrets Management                                                            │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                       Supabase Secrets (Server-side only)                          │  │
│  │          API Keys │ Service Tokens │ Integration Credentials                       │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  Layer 5: Input Validation                                                               │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                     Zod Schemas (Frontend + Backend)                               │  │
│  │           Type validation │ Sanitization │ Business rules                          │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  Layer 6: Audit & Monitoring                                                            │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                         Audit Logging (Planned)                                    │  │
│  │          Action tracking │ User attribution │ Compliance reports                   │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 11.2 Security Controls Status

| Control | Implementation | Status | Priority |
|---------|----------------|--------|----------|
| **HTTPS/TLS** | Lovable Cloud auto-provision | ✅ Active | P0 |
| **Authentication** | Supabase Auth (email/password) | ✅ Active | P0 |
| **Session Management** | JWT with auto-refresh | ✅ Active | P0 |
| **Input Validation** | Zod schemas | ✅ Active | P0 |
| **Secrets Management** | Supabase secrets | ✅ Active | P0 |
| **CORS** | Configured headers | ✅ Active | P0 |
| **RLS (User-scoped)** | Basic policies | ⚠️ Partial | P0 |
| **RBAC** | Role-based permissions | 🔜 Q1 M1 | P0 |
| **Audit Logging** | Action tracking | 🔜 Q1 M1 | P0 |
| **Rate Limiting** | Supabase defaults + custom | ⚠️ Partial | P1 |
| **MFA** | Supabase Auth MFA | 🔜 Q2 | P2 |
| **SSO/SAML** | Enterprise feature | 🔜 Q2 | P2 |
| **IP Whitelisting** | Network restriction | 🔜 Q2 | P3 |

### 11.3 Data Protection

| Data Type | Protection Method | Encryption |
|-----------|-------------------|------------|
| Passwords | Bcrypt hashing (Supabase) | N/A (hashed) |
| Sessions | JWT with expiration | Signed |
| API Keys | Server-side secrets | At-rest encrypted |
| Database | AES-256 encryption | At-rest |
| File Storage | Supabase Storage | At-rest |
| Transit | TLS 1.3 | In-transit |
| PII | Field-level access control | Application-layer |

### 11.4 Security Headers

```typescript
// Edge function CORS headers
const corsHeaders = {
  "Access-Control-Allow-Origin": "*", // Restrict in production
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
};

// Security headers (CDN/hosting layer)
const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "X-XSS-Protection": "1; mode=block",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy": "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
  "Strict-Transport-Security": "max-age=31536000; includeSubDomains",
};
```

---

## 12. Infrastructure & Deployment

### 12.1 Deployment Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              LOVABLE CLOUD PLATFORM                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                              CDN / Edge Network                                    │  │
│  │                    Global distribution │ Static asset caching                      │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│                              ┌────────────┴────────────┐                                │
│                              │                         │                                │
│                    ┌─────────┴─────────┐     ┌─────────┴─────────┐                      │
│                    │      Preview      │     │    Production     │                      │
│                    │  (Development)    │     │      (Live)       │                      │
│                    │                   │     │                   │                      │
│                    │ *.lovableproject  │     │  *.lovable.app    │                      │
│                    │      .com         │     │  (or custom)      │                      │
│                    └─────────┬─────────┘     └─────────┬─────────┘                      │
│                              │                         │                                │
│                              └────────────┬────────────┘                                │
│                                           │                                              │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                            React SPA (Vite Build)                                  │  │
│  │              Production bundle │ Code splitting │ Tree shaking                     │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │                             Supabase Backend                                       │  │
│  │  ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐  │  │
│  │  │   PostgreSQL    │ │   Supabase      │ │ Edge Functions  │ │    Storage      │  │  │
│  │  │   (Database)    │ │   Auth          │ │ (Deno Runtime)  │ │  (S3-compat)    │  │  │
│  │  │                 │ │                 │ │                 │ │                 │  │  │
│  │  │ • 17 tables     │ │ • JWT tokens    │ │ • 8 functions   │ │ • knowledge-    │  │  │
│  │  │ • RLS policies  │ │ • Sessions      │ │ • Auto-scale    │ │   base bucket   │  │  │
│  │  │ • JSONB columns │ │ • OAuth ready   │ │ • Global edge   │ │ • RLS secured   │  │  │
│  │  └─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────────┘  │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 12.2 Environment Configuration

| Environment | Purpose | URL Pattern | Database |
|-------------|---------|-------------|----------|
| **Preview** | Development, testing | `*.lovableproject.com` | Shared (same as prod) |
| **Production** | Live application | `*.lovable.app` or custom domain | Production |

### 12.3 Deployment Process

```
┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐     ┌──────────┐
│  Code    │────▶│  Lovable │────▶│  Build   │────▶│  Deploy  │────▶│   Live   │
│  Change  │     │   Chat   │     │  (Vite)  │     │  (Edge)  │     │   Site   │
└──────────┘     └──────────┘     └──────────┘     └──────────┘     └──────────┘
     │                │                │                │                │
     │  User prompt   │                │                │                │
     │───────────────▶│                │                │                │
     │                │   TypeScript   │                │                │
     │                │   compilation  │                │                │
     │                │───────────────▶│                │                │
     │                │                │    Bundle +    │                │
     │                │                │    Optimize    │                │
     │                │                │───────────────▶│                │
     │                │                │                │   CDN Update   │
     │                │                │                │   + Functions  │
     │                │                │                │───────────────▶│
     │                │                │                │                │
     │                │   Preview URL  │                │                │
     │◀───────────────────────────────────────────────────────────────────│
```

### 12.4 Build Configuration

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom", "react-router-dom"],
          ui: ["@radix-ui/react-dialog", "@radix-ui/react-dropdown-menu"],
          charts: ["recharts"],
          query: ["@tanstack/react-query"],
        },
      },
    },
    chunkSizeWarningLimit: 1000,
  },
  server: {
    port: 8080,
  },
});
```

### 12.5 Environment Variables

| Variable | Scope | Description | Source |
|----------|-------|-------------|--------|
| `VITE_SUPABASE_URL` | Frontend | Supabase project URL | Auto-generated |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend | Supabase anon key | Auto-generated |
| `VITE_SUPABASE_PROJECT_ID` | Frontend | Project identifier | Auto-generated |
| `SUPABASE_URL` | Edge Functions | Supabase URL | Auto-injected |
| `SUPABASE_ANON_KEY` | Edge Functions | Anon key | Auto-injected |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Functions | Service role key | Auto-injected |
| `LOVABLE_API_KEY` | Edge Functions | Lovable AI Gateway | Auto-provisioned |
| `PERPLEXITY_API_KEY` | Edge Functions | Perplexity API | Connector |

---

## 13. Caching Strategy

### 13.1 Cache Architecture

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                              CACHING LAYERS                                              │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                          │
│  Layer 1: Browser Cache                                                                  │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │  TanStack Query │ React Query cache │ Stale-while-revalidate                      │  │
│  │  TTL: 5 min (stale) │ 30 min (garbage collection)                                 │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  Layer 2: CDN Cache                                                                      │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │  Static assets │ Immutable JS/CSS bundles │ Images                                │  │
│  │  TTL: 1 year (with hash-based versioning)                                         │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                           │                                              │
│  Layer 3: Database Cache (Custom)                                                        │
│  ┌───────────────────────────────────────────────────────────────────────────────────┐  │
│  │  perplexity_cache │ generation_cache │ model_comparison_cache                     │  │
│  │  TTL: 24 hours (configurable per query type)                                      │  │
│  └───────────────────────────────────────────────────────────────────────────────────┘  │
│                                                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

### 13.2 Cache Implementation

```typescript
// Perplexity cache utilities
async function hashQuery(query: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(query.toLowerCase().trim());
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function getCachedResult(
  supabase: SupabaseClient,
  queryHash: string
): Promise<CachedResult | null> {
  const { data, error } = await supabase
    .from("perplexity_cache")
    .select("*")
    .eq("query_hash", queryHash)
    .gt("expires_at", new Date().toISOString())
    .single();

  if (error || !data) return null;

  return {
    content: data.response_content,
    citations: data.citations as string[],
    cached: true,
  };
}

async function cacheResult(
  supabase: SupabaseClient,
  queryHash: string,
  queryText: string,
  content: string,
  citations: string[],
  ttlHours: number = 24
): Promise<void> {
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + ttlHours);

  await supabase.from("perplexity_cache").upsert(
    {
      query_hash: queryHash,
      query_text: queryText,
      response_content: content,
      citations,
      expires_at: expiresAt.toISOString(),
    },
    { onConflict: "query_hash" }
  );
}
```

### 13.3 Cache TTL Configuration

| Cache Type | TTL | Invalidation |
|------------|-----|--------------|
| TanStack Query (browser) | 5 min stale, 30 min GC | Manual invalidation, window focus |
| Static assets (CDN) | 1 year | Hash-based versioning |
| Perplexity search | 24 hours | Manual refresh, TTL expiry |
| Generation cache | 1 hour | Config change, manual regenerate |
| Model comparison | 7 days | Manual refresh |

---

## 14. Monitoring & Observability

### 14.1 Logging Strategy

| Log Type | Destination | Retention | Purpose |
|----------|-------------|-----------|---------|
| Application Logs | Browser Console | Session | Development debugging |
| Edge Function Logs | Supabase Dashboard | 7 days | API debugging, errors |
| Database Logs | Supabase Dashboard | 7 days | Query performance, errors |
| Auth Logs | Supabase Dashboard | 7 days | Security, access patterns |
| Audit Logs | Database (planned) | 1 year | Compliance, investigation |

### 14.2 Error Tracking

```typescript
// Frontend error handling
const handleError = (error: Error, context: string) => {
  console.error(`[${context}]`, {
    message: error.message,
    stack: error.stack,
    timestamp: new Date().toISOString(),
  });
  
  toast({
    title: "Error",
    description: error.message,
    variant: "destructive",
  });
};

// Edge function error logging
function logError(error: Error, context: Record<string, unknown>) {
  console.error(JSON.stringify({
    level: "error",
    message: error.message,
    stack: error.stack,
    context,
    timestamp: new Date().toISOString(),
  }));
}

// Error categories
const ERROR_TYPES = {
  VALIDATION: "validation_error",
  AUTH: "authentication_error",
  PERMISSION: "permission_denied",
  AI_GATEWAY: "ai_gateway_error",
  EXTERNAL_API: "external_api_error",
  DATABASE: "database_error",
  RATE_LIMIT: "rate_limit_exceeded",
} as const;
```

### 14.3 Performance Metrics

| Metric | Target | Measurement Method |
|--------|--------|-------------------|
| LCP (Largest Contentful Paint) | < 2.5s | Lighthouse, Web Vitals |
| FID (First Input Delay) | < 100ms | Lighthouse, Web Vitals |
| CLS (Cumulative Layout Shift) | < 0.1 | Lighthouse, Web Vitals |
| TTFB (Time to First Byte) | < 600ms | Network panel, synthetic |
| Edge Function Response | < 10s (research), < 3s (other) | Supabase logs |
| AI Generation Latency | < 15s (market), < 5s (email) | Application logs |

### 14.4 Health Checks

```typescript
// Edge function health check pattern
serve(async (req) => {
  if (req.method === "GET" && new URL(req.url).pathname === "/health") {
    return new Response(
      JSON.stringify({
        status: "healthy",
        timestamp: new Date().toISOString(),
        version: "1.0.0",
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  }
  
  // Normal request handling...
});
```

---

## 15. Testing Strategy

### 15.1 Testing Pyramid

```
                    ┌───────────────────┐
                    │    E2E Tests      │  ← Few, critical paths only
                    │   (Playwright?)   │
                    └─────────┬─────────┘
                              │
                    ┌─────────┴─────────┐
                    │ Integration Tests │  ← API, database interactions
                    │   (Vitest + MSW)  │
                    └─────────┬─────────┘
                              │
          ┌───────────────────┴───────────────────┐
          │            Unit Tests                  │  ← Components, utilities
          │         (Vitest + Testing Library)     │
          └────────────────────────────────────────┘
```

### 15.2 Testing Approach (Planned)

| Test Type | Tools | Coverage Target | Priority |
|-----------|-------|-----------------|----------|
| Unit Tests | Vitest, React Testing Library | Utilities: 80%, Components: 60% | P1 |
| Integration | Vitest, MSW | API handlers: 70% | P2 |
| E2E | Playwright | Critical paths: 100% | P2 |
| Visual Regression | Chromatic/Percy | Design system | P3 |

### 15.3 Test Patterns

```typescript
// Component test example
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi } from "vitest";
import { ProspectTable } from "./ProspectTable";

describe("ProspectTable", () => {
  it("renders prospect list", () => {
    const prospects = [
      { id: "1", company_name: "Acme Corp", lead_score: 85 },
    ];
    
    render(<ProspectTable prospects={prospects} />);
    
    expect(screen.getByText("Acme Corp")).toBeInTheDocument();
    expect(screen.getByText("85")).toBeInTheDocument();
  });
  
  it("sorts by lead score when header clicked", () => {
    // ...
  });
});

// Edge function test example
import { assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";

Deno.test("research-market validates input", async () => {
  const response = await fetch("http://localhost:54321/functions/v1/research-market", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}), // Missing required fields
  });
  
  assertEquals(response.status, 400);
  const body = await response.json();
  assertEquals(body.error, "Missing required field: dma");
});
```

---

## 16. Development Guidelines

### 16.1 Code Organization

```
// Component file structure for complex features
src/components/FeatureName/
├── FeatureName.tsx           # Main component
├── FeatureName.types.ts      # TypeScript interfaces
├── FeatureName.utils.ts      # Helper functions
├── FeatureName.hooks.ts      # Feature-specific hooks
├── FeatureName.test.tsx      # Tests
├── SubComponent.tsx          # Sub-components
└── index.ts                  # Barrel export

// Simple components (single file)
src/components/SimpleComponent.tsx
```

### 16.2 Naming Conventions

| Type | Convention | Example |
|------|------------|---------|
| **Components** | PascalCase | `ProspectTable.tsx` |
| **Hooks** | camelCase with "use" prefix | `useAuth.tsx`, `useProspects.ts` |
| **Utilities** | camelCase | `downloadUtils.ts` |
| **Constants** | SCREAMING_SNAKE_CASE | `MAX_RETRIES`, `AI_MODELS` |
| **Types/Interfaces** | PascalCase | `ProspectData`, `AIOptions` |
| **CSS Classes** | kebab-case | `prospect-card`, `data-table` |
| **Database Tables** | snake_case | `market_research_sessions` |
| **Database Columns** | snake_case | `created_at`, `lead_score` |
| **Edge Functions** | kebab-case | `research-market`, `generate-email` |
| **Environment Vars** | SCREAMING_SNAKE_CASE | `PERPLEXITY_API_KEY` |

### 16.3 TypeScript Guidelines

```typescript
// Always define explicit return types for exported functions
export function calculateLeadScore(prospect: Prospect): number {
  return prospect.engagement * 0.4 + prospect.fit * 0.6;
}

// Use interface for object shapes
interface ProspectData {
  id: string;
  name: string;
  score: number;
}

// Use type for unions, intersections, and complex types
type OutreachType = "email" | "call" | "voicemail" | "presentation";
type ProspectWithContacts = Prospect & { contacts: Contact[] };

// Use const assertions for literal types
const AI_MODELS = {
  flash: "google/gemini-2.5-flash",
  pro: "google/gemini-2.5-pro",
} as const;

// Prefer unknown over any, with type guards
function processResponse(data: unknown): ProcessedData {
  if (!isValidResponse(data)) {
    throw new Error("Invalid response format");
  }
  return transformResponse(data);
}

// Use generics for reusable utilities
function groupBy<T, K extends keyof T>(items: T[], key: K): Map<T[K], T[]> {
  return items.reduce((acc, item) => {
    const group = acc.get(item[key]) || [];
    group.push(item);
    acc.set(item[key], group);
    return acc;
  }, new Map<T[K], T[]>());
}
```

### 16.4 Component Guidelines

```typescript
// Props interface naming: ComponentNameProps
interface ProspectTableProps {
  prospects: Prospect[];
  isLoading?: boolean;
  onSelect?: (prospect: Prospect) => void;
  className?: string;
  children?: ReactNode;
}

// Component structure
const ProspectTable = ({
  prospects,
  isLoading = false,
  onSelect,
  className,
}: ProspectTableProps) => {
  // 1. Hooks (useState, useEffect, custom hooks)
  const [sortColumn, setSortColumn] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  
  // 2. Derived/computed values (useMemo)
  const sortedProspects = useMemo(() => {
    if (!sortColumn) return prospects;
    return [...prospects].sort((a, b) => {
      // sorting logic
    });
  }, [prospects, sortColumn, sortDirection]);
  
  // 3. Effects (useEffect)
  useEffect(() => {
    // side effects
  }, [dependencies]);
  
  // 4. Event handlers
  const handleSort = useCallback((column: string) => {
    setSortColumn(column);
    setSortDirection((prev) => (prev === "asc" ? "desc" : "asc"));
  }, []);
  
  const handleRowClick = useCallback((prospect: Prospect) => {
    onSelect?.(prospect);
  }, [onSelect]);
  
  // 5. Early returns (loading, error, empty states)
  if (isLoading) {
    return <TableSkeleton />;
  }
  
  if (prospects.length === 0) {
    return <EmptyState message="No prospects found" />;
  }
  
  // 6. Render
  return (
    <Table className={cn("w-full", className)}>
      {/* JSX */}
    </Table>
  );
};

export { ProspectTable };
```

### 16.5 Git Workflow

```
main (production)
  │
  ├── feature/TOPLINE-123-add-rbac
  │     ├── Commit: "feat(auth): add role-based access control"
  │     ├── Commit: "feat(auth): add permission checking hooks"
  │     └── Commit: "test(auth): add RBAC unit tests"
  │
  ├── fix/TOPLINE-456-research-timeout
  │     └── Commit: "fix(research): increase AI gateway timeout"
  │
  ├── refactor/TOPLINE-789-optimize-cache
  │     └── Commit: "refactor(cache): improve query hashing performance"
  │
  └── docs/update-architecture
        └── Commit: "docs: update technical architecture for Q1"
```

### 16.6 Commit Message Format

```
<type>(<scope>): <description>

[optional body]

[optional footer]

Types:
- feat: New feature
- fix: Bug fix
- docs: Documentation only
- style: Formatting, missing semi-colons
- refactor: Code change without feature/fix
- perf: Performance improvement
- test: Adding/updating tests
- chore: Maintenance tasks

Examples:
feat(research): add deep research mode with Perplexity
fix(auth): resolve session refresh race condition
docs(api): update edge function specifications
refactor(cache): extract cache utilities to separate module
```

---

## 17. Migration & Data Strategy

### 17.1 Database Migration Process

```
┌──────────────────────────────────────────────────────────────────────────────────────┐
│                           DATABASE MIGRATION WORKFLOW                                 │
├──────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                       │
│  1. Development                                                                       │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │  Write SQL migration ──▶ Test locally ──▶ Review in Lovable                     │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                            │
│  2. Preview/Staging                                                                   │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │  Apply to preview ──▶ Verify schema ──▶ Test application                        │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                          │                                            │
│  3. Production                                                                        │
│  ┌─────────────────────────────────────────────────────────────────────────────────┐ │
│  │  Deploy to production ──▶ Verify ──▶ Monitor                                    │ │
│  └─────────────────────────────────────────────────────────────────────────────────┘ │
│                                                                                       │
└──────────────────────────────────────────────────────────────────────────────────────┘
```

### 17.2 Migration Best Practices

1. **Additive Changes First**: Add new columns/tables before removing old ones
2. **Backward Compatible**: Ensure old code works during migration window
3. **Default Values**: Always provide defaults for new required columns
4. **Batch Updates**: Use batched operations for large data updates
5. **Rollback Plan**: Maintain ability to rollback schema changes

### 17.3 Data Import Strategy (Q1)

```typescript
// FuturiOS/FDP data sync pattern
interface DataSyncConfig {
  source: "futurios" | "zoominfo" | "salesforce";
  syncType: "full" | "incremental";
  schedule: "realtime" | "hourly" | "daily";
  mapping: FieldMapping[];
}

// Sync job pattern
async function syncFromExternalSource(config: DataSyncConfig) {
  const lastSync = await getLastSyncTimestamp(config.source);
  
  // Fetch changed records
  const records = await fetchFromSource(config, lastSync);
  
  // Transform and validate
  const transformed = records.map(record => 
    transformRecord(record, config.mapping)
  );
  
  // Upsert to database
  await batchUpsert("accounts", transformed, {
    onConflict: "external_id",
    batchSize: 100,
  });
  
  // Update sync timestamp
  await updateSyncTimestamp(config.source);
}
```

---

## Appendices

### Appendix A: Environment Variables Reference

| Variable | Scope | Required | Description |
|----------|-------|----------|-------------|
| `VITE_SUPABASE_URL` | Frontend | Yes | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Frontend | Yes | Supabase anon key |
| `VITE_SUPABASE_PROJECT_ID` | Frontend | Yes | Project identifier |
| `SUPABASE_URL` | Edge Functions | Yes | Supabase URL (auto-injected) |
| `SUPABASE_ANON_KEY` | Edge Functions | Yes | Anon key (auto-injected) |
| `SUPABASE_SERVICE_ROLE_KEY` | Edge Functions | Yes | Service role (auto-injected) |
| `SUPABASE_DB_URL` | Edge Functions | Yes | Database URL (auto-injected) |
| `LOVABLE_API_KEY` | Edge Functions | Yes | Lovable AI Gateway (auto) |
| `PERPLEXITY_API_KEY` | Edge Functions | Optional | Perplexity connector |
| `OPENAI_API_KEY` | Edge Functions | Optional | OpenAI fallback |

### Appendix B: External Dependencies

#### B.1 Production Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| `react` | 18.3.x | UI framework |
| `react-dom` | 18.3.x | React DOM |
| `react-router-dom` | 6.x | Routing |
| `@tanstack/react-query` | 5.x | Data fetching |
| `@supabase/supabase-js` | 2.x | Supabase client |
| `tailwindcss` | 3.x | Styling |
| `lucide-react` | Latest | Icons |
| `recharts` | 2.x | Charts |
| `zod` | 3.x | Validation |
| `react-hook-form` | 7.x | Forms |
| `date-fns` | 3.x | Date utilities |
| `react-markdown` | 10.x | Markdown rendering |
| `remark-gfm` | 4.x | GitHub Flavored Markdown |
| `jspdf` | 3.x | PDF generation |
| `html2canvas` | 1.x | HTML to image |
| `@dnd-kit/*` | 6.x | Drag and drop |
| `sonner` | 1.x | Toast notifications |

#### B.2 UI Component Dependencies

| Package | Purpose |
|---------|---------|
| `@radix-ui/*` | Accessible primitives |
| `class-variance-authority` | Component variants |
| `clsx` | Class name utilities |
| `tailwind-merge` | Tailwind class merging |
| `tailwindcss-animate` | Animation utilities |
| `next-themes` | Theme management |
| `cmdk` | Command palette |
| `vaul` | Drawer component |
| `embla-carousel-react` | Carousel |
| `input-otp` | OTP input |
| `react-day-picker` | Date picker |
| `react-resizable-panels` | Resizable layouts |

### Appendix C: API Rate Limits

| Service | Limit | Window | Handling |
|---------|-------|--------|----------|
| Lovable AI Gateway | Varies by plan | Per minute | 429 + retry |
| Perplexity API | 20 RPM (free), 600 RPM (pro) | Per minute | 429 + backoff |
| OpenAI API | Varies by tier | Per minute | 429 + exponential backoff |
| Supabase Edge Functions | 500 requests/sec | Per second | Queue + throttle |
| Supabase Database | 1000 rows/query | Per query | Pagination |

### Appendix D: Glossary

| Term | Definition |
|------|------------|
| **AE** | Account Executive - Sales representative using the platform |
| **DMA** | Designated Market Area - Nielsen geographic regions (210 US markets) |
| **NAICS** | North American Industry Classification System |
| **RLS** | Row Level Security - PostgreSQL access control mechanism |
| **TAM** | Total Addressable Market |
| **SAM** | Serviceable Addressable Market |
| **SOM** | Serviceable Obtainable Market |
| **RAG** | Retrieval-Augmented Generation - AI + document retrieval |
| **MCP** | Model Context Protocol - Integration standard |
| **Edge Function** | Serverless function running at the edge (Deno) |
| **JWT** | JSON Web Token - Authentication token format |
| **RBAC** | Role-Based Access Control |
| **SSO** | Single Sign-On |
| **FDP** | FuturiOS Data Platform (iHeart internal) |
| **The Mic** | Seismic content management platform |

### Appendix E: Key Delivery Checkpoints

| Date | Milestone | Key Deliverables |
|------|-----------|------------------|
| **Jan 31, 2026** | Milestone 1 | Auth, RBAC, Audit Logging, FuturiOS POC |
| **Feb 14, 2026** | Checkpoint | ZoomInfo MCP, Salesforce POC, Document Upload |
| **Feb 28, 2026** | Checkpoint | RAG Pipeline, Prompt Injection, Business Rules |
| **Mar 14, 2026** | Checkpoint | Lead Scoring, Seismic Integration, Testing |
| **Mar 31, 2026** | MVP Release | Full integration, production deployment |

---

## Revision History

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 1.0 | Dec 24, 2024 | Engineering Team | Initial draft |
| 2.0 | Dec 28, 2024 | Engineering Team | Q1 2026 alignment, RBAC, integrations |

---

*Document generated for TopLine 2.0 platform. For internal development team use.*  
*Last updated: December 28, 2024*
