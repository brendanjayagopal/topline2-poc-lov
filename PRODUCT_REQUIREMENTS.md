# TopLine 2.0 Product Requirements Document

## AI-Powered Sales Operations Platform

**Document Version:** 2.0  
**Last Updated:** December 28, 2024  
**Status:** Active Development  
**Target Release:** Q1 2026 MVP (March 31, 2026)

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Product Overview](#2-product-overview)
3. [User Personas & Roles](#3-user-personas--roles)
4. [User Flows](#4-user-flows)
5. [Feature Requirements](#5-feature-requirements)
6. [Styling & Design Guidelines](#6-styling--design-guidelines)
7. [Onboarding Strategy](#7-onboarding-strategy)
8. [Roadmap](#8-roadmap)
9. [Integration Architecture](#9-integration-architecture)
10. [Success Metrics & Adoption Strategy](#10-success-metrics--adoption-strategy)
11. [Risks & Mitigations](#11-risks--mitigations)
12. [Appendix](#12-appendix)

---

## 1. Executive Summary

### 1.1 Vision

TopLine 2.0 is an AI-powered sales operations platform designed to transform how sales teams research markets, generate outreach, and manage prospect engagement. By combining intelligent automation with deep integrations into existing sales infrastructure, TopLine 2.0 enables Account Executives to focus on relationship building while AI handles the research and content generation heavy lifting.

### 1.2 Business Value Proposition

| Metric | Expected Impact |
|--------|-----------------|
| **Time to First Touch** | 70% reduction in research-to-outreach time |
| **Outreach Quality** | Personalized, research-backed messaging at scale |
| **Sales Productivity** | 3-5 hours saved per AE per week |
| **Pipeline Velocity** | Faster prospect qualification and engagement |
| **Knowledge Utilization** | Centralized access to marketing collateral and case studies |

### 1.3 Investment Summary

| Phase | Timeline | Key Deliverables |
|-------|----------|------------------|
| **Milestone 1** | Jan 31, 2026 | Security, Auth, Data Integrations, Core AI |
| **MVP Release** | Mar 31, 2026 | Full Platform with Salesforce Integration |
| **Enhancement** | Q2 2026 | SSO, Analytics, Visual Rules Builder |
| **Scale** | Q3 2026 | Multi-tenant, Advanced ML, BI Integration |

### 1.4 Team Composition

- **Product Owner:** 0.5 FTE
- **Engineering Lead:** 1.0 FTE  
- **Full Stack Developers:** 2.0 FTE
- **AI/ML Engineer:** 1.0 FTE
- **QA Engineer:** 0.5 FTE
- **DevOps:** 0.5 FTE
- **Total:** 5.5 FTE

### 1.5 Critical Success Factors

1. **Seamless Salesforce Integration** — Real-time sync with existing CRM workflows
2. **AI Quality & Relevance** — Generated content must meet professional standards
3. **User Adoption** — Intuitive interface that AEs actively want to use
4. **Data Security** — Enterprise-grade protection for sensitive prospect data
5. **Knowledge Base Utility** — Easy document upload with intelligent RAG retrieval

---

## 2. Product Overview

### 2.1 Current Prototype Capabilities

| Feature | Current State | Target State |
|---------|--------------|--------------|
| Market Research | AI-powered with DMA/NAICS selection | + Knowledge base integration, comparison |
| Account Research | Perplexity-powered deep research | + RAG from uploaded documents |
| Outreach Generation | Email, call scripts, voicemails | + Stage-aware, Salesforce-synced |
| Knowledge Base | Document upload with processing | + Version control, auto-tagging |
| Pipeline Config | Stage management with templates | + Visual rules builder, A/B testing |
| Authentication | Basic email/password | + RBAC, SSO, audit logging |

### 2.2 Core Platform Components

```
┌─────────────────────────────────────────────────────────────────┐
│                      TopLine 2.0 Platform                        │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │   Market     │  │     AE       │  │     Pipeline         │   │
│  │  Research    │  │  Experience  │  │   Configuration      │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────────┐   │
│  │  Knowledge   │  │    Admin     │  │     AI Config        │   │
│  │    Base      │  │   Portal     │  │      Studio          │   │
│  └──────────────┘  └──────────────┘  └──────────────────────┘   │
├─────────────────────────────────────────────────────────────────┤
│                    Integration Layer                             │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐           │
│  │Salesforce│ │ ZoomInfo │ │ FuturiOS │ │ Seismic  │           │
│  └──────────┘ └──────────┘ └──────────┘ └──────────┘           │
├─────────────────────────────────────────────────────────────────┤
│                      AI Engine (RAG)                             │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Knowledge Base + Prompt Engineering + Model Selection    │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

### 2.3 Key Differentiators

1. **AI-First Design** — Every feature leverages AI for intelligent automation
2. **RAG-Powered Knowledge** — Upload documents once, reference them everywhere
3. **Stage-Aware Outreach** — Content adapts to pipeline stage context
4. **Unified Experience** — Single platform for research, generation, and tracking
5. **Enterprise Integration** — Native Salesforce sync with bi-directional updates

---

## 3. User Personas & Roles

### 3.1 Role-Based Access Control (RBAC)

| Role | Permissions | Use Cases |
|------|-------------|-----------|
| **Admin** | Full system access, user management, AI config, audit logs | System configuration, user provisioning |
| **Manager** | Team oversight, report access, stage configuration | Performance monitoring, workflow optimization |
| **AE** | Own accounts, research, outreach generation | Daily sales activities, prospect engagement |
| **Viewer** | Read-only access to shared reports | Stakeholder review, executive visibility |

### 3.2 Primary Personas

#### Persona 1: Alex — Account Executive

**Background:** 5 years in media sales, manages 40-60 active prospects across multiple DMAs

**Goals:**
- Spend less time researching, more time selling
- Generate personalized outreach that resonates with prospects
- Keep Salesforce updated without manual data entry

**Pain Points:**
- Spends 2+ hours daily on prospect research
- Generic templates don't resonate with sophisticated buyers
- Switching between 5+ tools disrupts workflow

**TopLine Value:** "TopLine gives me deep account insights in seconds, generates emails that sound like me, and keeps Salesforce updated automatically."

---

#### Persona 2: Sarah — Sales Operations Manager

**Background:** 8 years in sales operations, responsible for sales process optimization

**Goals:**
- Standardize outreach quality across the team
- Reduce ramp time for new AEs
- Gain visibility into AI-generated content quality

**Pain Points:**
- Inconsistent messaging quality across AEs
- Limited visibility into what content is being sent
- Difficult to measure AI tool effectiveness

**TopLine Value:** "I can configure AI prompts once and know that every AE is generating on-brand, compliant content."

---

#### Persona 3: Mike — System Administrator

**Background:** IT background with focus on sales technology stack

**Goals:**
- Maintain secure, reliable integrations
- Minimize manual configuration and maintenance
- Ensure data privacy and audit compliance

**TopLine Value:** "TopLine's enterprise-grade security and native integrations mean I can trust the platform with our sensitive prospect data."

---

## 4. User Flows

### 4.1 Market Research Flow

```
[Configure Research] → [Select DMA/NAICS] → [Optional: Add Knowledge Docs]
        ↓
[AI Research Generation] → [Review Report with Charts/Maps]
        ↓
[Save to History] ←→ [Export PDF/Share Link] ←→ [Compare Reports]
```

**Key Screens:**
1. Configuration panel with DMA/NAICS selectors
2. Research progress indicator with streaming output
3. Formatted markdown report with interactive visualizations
4. Research history with search, favorites, and comparison

---

### 4.2 AE Experience Flow

```
[Search/Select Account] → [View Account Header + Quick Stats]
        ↓
[View/Refresh AI Research] ←→ [Chat with AI Researcher]
        ↓
[Select Outreach Type] → [Choose Pipeline Stage] → [Generate Content]
        ↓
[Review/Edit] → [Copy to Clipboard] → [Activity Auto-logged to Salesforce]
```

**Key Screens:**
1. Account list with search/filter and stage indicators
2. Account detail with research markdown and activity timeline
3. Outreach cards (email, call script, voicemail) with stage context
4. Custom outreach modal for ad-hoc content creation

---

### 4.3 Pipeline Configuration Flow

```
[View Pipeline Stages] → [Drag-Drop Reorder] → [Add/Edit Stage]
        ↓
[Configure Templates] → [Email | Call Script | Voicemail]
        ↓
[Link Knowledge Docs] → [Select AI Model] → [Test Generation]
        ↓
[Save with Version History] → [Rollback Available]
```

**Key Screens:**
1. Pipeline sidebar with draggable stage cards
2. Stage configuration panel with template editors
3. Knowledge document picker
4. Model comparison studio for A/B testing

---

### 4.4 Knowledge Base Flow

```
[Browse Document Library] → [Upload New Document (Drag-Drop)]
        ↓
[Automatic Processing] → [Status: Processing → Ready]
        ↓
[Add Tags/Description] → [Available for AI Context Selection]
```

**Key Screens:**
1. Document grid with processing status indicators
2. Upload modal with format validation
3. Document detail with version history
4. Tag management interface

---

## 5. Feature Requirements

### 5.1 Milestone 1 (January 31, 2026)

| Category | Features |
|----------|----------|
| **Security** | Authentication, RBAC, Audit Logging, Session Management |
| **Data** | FuturiOS/FDP Connection, ZoomInfo MCP, S3 Document Storage |
| **AI Core** | Document Upload & Processing, Prompt Injection Protection, RAG Pipeline |

### 5.2 MVP Release (March 31, 2026)

| Category | Features |
|----------|----------|
| **Salesforce** | OAuth Authentication, Account Sync, Activity Logging, Opportunity Tracking |
| **Business Logic** | Lead Scoring Engine, Business Rules, Stage Transition Logic |
| **Market Research** | DMA/NAICS Selection, AI Generation, Report Comparison, Export Options |
| **AE Experience** | Account Search, Research View, Email/Call/Voicemail Generation, Chat Researcher |
| **Pipeline Config** | Stage Management, Template Configuration, Model Selection, Document Linking |
| **Knowledge Base** | Document Upload, Processing Pipeline, Tagging, Version Control |

### 5.3 Post-MVP (Q2-Q3 2026)

| Phase | Features |
|-------|----------|
| **Enhancement** | SSO Integration, Visual Rules Builder, Advanced Analytics, Email Integration |
| **Scale** | Multi-Tenant, BI Integration, Advanced ML, Public API |

---

## 6. Styling & Design Guidelines

### 6.1 Design Principles

1. **Professional Clarity** — Clean, uncluttered interfaces prioritizing information hierarchy
2. **Efficient Workflows** — Minimize clicks to complete common tasks
3. **Contextual Intelligence** — Surface relevant information at the right moment
4. **Responsive Accessibility** — Full functionality on desktop and tablet

### 6.2 Color System

| Token | Usage |
|-------|-------|
| `--primary` (Green) | CTAs, active states, success indicators |
| `--secondary` | Secondary surfaces, subtle backgrounds |
| `--muted` | Subdued elements, disabled states |
| `--destructive` (Red) | Error states, delete actions |
| `--background/--foreground` | Page backgrounds and text |

**Primary Accent:** Green (#16A34A) — Represents growth, success, and forward momentum

### 6.3 Typography

- **Headings:** Inter, 600-700 weight, 24-32px
- **Body:** Inter, 400 weight, 14-16px
- **Labels:** Inter, 500 weight, 12-14px
- **Code:** JetBrains Mono, 400 weight, 13px

### 6.4 Component Patterns

- **Cards:** Subtle shadow, hover states, clear hierarchy
- **Modals:** Centered overlay, backdrop blur, prominent primary action
- **Sidebar:** Collapsible, icons with labels, clear active state
- **Tables:** Sortable columns, hover actions, pagination

### 6.5 Dark Mode

System preference detection with manual override. All semantic tokens adapt automatically.

---

## 7. Onboarding Strategy

### 7.1 Phase 1: Admin/Ops Team (Week 1-2)

- 2-hour live training session
- Configure integrations, RBAC, pipeline stages
- Upload initial knowledge base documents
- Dedicated Slack support channel

### 7.2 Phase 2: Manager Training (Week 3)

- 90-minute live training
- Team analytics and reporting
- Prompt/template optimization
- Quality review workflows

### 7.3 Phase 3: AE Rollout (Week 4+)

- 45-minute interactive training
- In-app guided tour (FTUE)
- Quick reference card
- Peer champion program
- Weekly tips via Slack

### 7.4 First-Time User Experience

1. Welcome screen with value proposition
2. Guided tour of main navigation
3. Demo account for practice
4. Generate first email with coaching tips
5. Celebration moment on first successful generation

---

## 8. Roadmap

### 8.1 Q1 2026 — MVP Release

| Date | Milestone | Deliverables |
|------|-----------|--------------|
| Jan 31 | Milestone 1 | Auth, RBAC, Data Integrations, RAG Core |
| Feb 14 | Sprint 3 | Salesforce OAuth, Account sync |
| Feb 28 | Sprint 4 | AI workflows, RAG integration |
| Mar 14 | Sprint 5 | Business logic, Lead scoring |
| Mar 28 | UAT | User acceptance testing complete |
| Mar 31 | **MVP Launch** | Production deployment |

### 8.2 Q2 2026 — Enhancement Phase

- SSO Integration (SAML/OAuth)
- Visual Rules Builder
- Advanced Analytics
- Email Integration (direct send)

### 8.3 Q3 2026 — Scale Phase

- Multi-Tenant support
- BI Integration (Tableau/PowerBI)
- Advanced ML (predictive scoring)
- Public API v2

---

## 9. Integration Architecture

### 9.1 Current Integrations

| System | Status | Purpose |
|--------|--------|---------|
| Supabase | ✅ Active | Core database, user auth |
| Lovable AI Gateway | ✅ Active | LLM access (Gemini, GPT) |
| Perplexity | ✅ Active | Real-time web research |

### 9.2 Q1 MVP Integrations

| System | Status | Purpose |
|--------|--------|---------|
| Salesforce | 🔄 Planned | Account sync, activity logging |
| FuturiOS/FDP | 🔄 Planned | Internal prospect database |
| ZoomInfo MCP | 🔄 Planned | Firmographic data enrichment |
| AWS S3 | 🔄 Planned | Document storage |
| Seismic/The Mic | 🔄 Planned | Sales enablement content |

### 9.3 Data Flow

```
Frontend (React) → Edge Functions → AI Gateway / External APIs
                          ↓
                    Supabase DB ← Salesforce (bi-directional sync)
```

---

## 10. Success Metrics & Adoption Strategy

### 10.1 MVP Launch Criteria

| Metric | Target |
|--------|--------|
| P0 features complete | 100% |
| Avg generation time | < 3 seconds |
| Uptime | > 99.5% |
| Security audit | Pass |
| Critical bugs | 0 |

### 10.2 Post-Launch KPIs

| Category | Metric | Target |
|----------|--------|--------|
| **Adoption** | Daily Active Users | 80% of AE team |
| **Adoption** | Onboarding completion | 90% within 1 week |
| **Engagement** | Outreach generated/week | 20+ per AE |
| **Engagement** | Knowledge base utilization | 50% of generations |
| **Quality** | Outreach quality score | > 85% |
| **Quality** | User satisfaction (NPS) | > 50 |
| **Business** | Time to first touch | -70% |
| **Business** | Response rate | +25% |

### 10.3 Adoption Strategy

1. **Awareness:** Executive announcement, teaser videos, manager briefings
2. **Activation:** Live training, champion program, daily tips, office hours
3. **Engagement:** Weekly usage reports, success spotlights, feature deep-dives
4. **Retention:** Monthly releases, quarterly business reviews, user feedback sessions

### 10.4 Engagement Tactics

- Quick wins with pre-populated sample data
- Gamification with leaderboards and badges
- Feedback loops with visible changelog
- Social proof via success metrics sharing

---

## 11. Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Salesforce API rate limits | High | Caching, request queuing, batch operations |
| AI hallucination | High | Fact-checking prompts, human review, feedback loop |
| Low user adoption | High | Champions program, gamification, manager accountability |
| Data security breach | Critical | SOC 2 compliance, encryption, audit logging |
| Integration delays | Medium | Parallel development with mock data |
| Scope creep | High | Strict MVP definition, change control process |

### 11.1 Key Dependencies

| Dependency | Owner | Status |
|------------|-------|--------|
| FuturiOS API specs | Data Team | 🟡 In Progress |
| ZoomInfo MCP access | IT | 🟢 Ready |
| Salesforce sandbox | CRM Team | 🟢 Ready |
| Security review | InfoSec | 🔴 Not Started |

---

## 12. Appendix

### 12.1 Glossary

| Term | Definition |
|------|------------|
| **AE** | Account Executive |
| **DMA** | Designated Market Area (Nielsen geographic regions) |
| **FDP** | Futuri Data Platform |
| **MCP** | Model Context Protocol (ZoomInfo) |
| **NAICS** | North American Industry Classification System |
| **RAG** | Retrieval-Augmented Generation |
| **RBAC** | Role-Based Access Control |

### 12.2 Key Checkpoints

| Date | Checkpoint |
|------|------------|
| Jan 31, 2026 | Milestone 1 Complete |
| Feb 14, 2026 | Salesforce Integration |
| Mar 28, 2026 | UAT Complete |
| Mar 31, 2026 | MVP Launch |

### 12.3 Revision History

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | Dec 2024 | Initial PRD |
| 2.0 | Dec 28, 2024 | Comprehensive rewrite with iHM roadmap alignment |

---

*This document is maintained by the TopLine 2.0 Product Team and should be reviewed at each major milestone.*
