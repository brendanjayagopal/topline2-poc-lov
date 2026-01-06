export const getRoadmapMarkdown = () => `# LeadGen AI Platform - Q1 2026 MVP Roadmap

## Executive Summary

### Vision
Transform Topline Media's sales process with an AI-powered lead generation platform that delivers researched, qualified prospects with personalized outreach—reducing AE research time by 80% and increasing qualified pipeline by 3x.

### Business Value
| Metric | Current State | Q1 MVP Target | Impact |
|--------|---------------|---------------|--------|
| AE Research Time | 4-6 hrs/prospect | 30 min/prospect | 85% reduction |
| Qualified Leads/AE/Week | 5-8 | 20-25 | 3x increase |
| Outreach Personalization | Generic templates | AI-personalized | Higher response rates |
| Data Sources Utilized | 2-3 manual | 8+ automated | Better targeting |

### Team & Roles
| Role | Person | Allocation | Primary Responsibilities |
|------|--------|------------|-------------------------|
| Product Owner | [TBD] | 50% | Requirements, priorities, stakeholder mgmt |
| Tech Lead | [TBD] | 100% | Architecture, code review, technical decisions |
| Full-Stack Dev 1 | [TBD] | 100% | Frontend, integrations, UI/UX |
| Full-Stack Dev 2 | [TBD] | 100% | Backend, data pipeline, AI integration |
| QA Engineer | [TBD] | 50% | Testing, automation, quality gates |
| Data Engineer | [TBD] | 50% | Data integrations, ETL, analytics |

### Investment Ask
| Category | Q1 Cost | Notes |
|----------|---------|-------|
| Engineering (4 FTE) | $180K | Blended rate $45K/month |
| AI/API Costs | $15K | OpenAI, data enrichment APIs |
| Infrastructure | $8K | Cloud hosting, databases |
| Data Subscriptions | $12K | Nielsen, Scarborough, etc. |
| **Total Q1** | **$215K** | |

### Timeline Overview
- **Sprint 1-2 (Jan 6-17)**: Foundation & Core Infrastructure
- **Sprint 3-4 (Jan 20-31)**: Market Research Engine
- **Sprint 5-6 (Feb 3-14)**: AE Experience & Outreach
- **Sprint 7-8 (Feb 17-28)**: Data Integrations
- **Sprint 9-10 (Mar 3-14)**: AI Enhancement & Polish
- **Sprint 11-12 (Mar 17-28)**: Beta Testing & Launch Prep

---

## Q1 MVP Roadmap (Jan 6 - Mar 28, 2026)

### Phase 1: Foundation (Weeks 1-4)

| Feature | Owner | Dependencies | Start | End | Status |
|---------|-------|--------------|-------|-----|--------|
| Database Schema Design | Tech Lead | None | Jan 6 | Jan 10 | 🔲 |
| Authentication System | Dev 1 | Schema | Jan 8 | Jan 15 | 🔲 |
| Core API Framework | Dev 2 | Schema | Jan 8 | Jan 17 | 🔲 |
| Base UI Components | Dev 1 | None | Jan 6 | Jan 14 | 🔲 |
| Market Research Prompt Engine | Dev 2 | API Framework | Jan 13 | Jan 24 | 🔲 |
| Prospect Data Model | Tech Lead | Schema | Jan 13 | Jan 17 | 🔲 |

### Phase 2: Core Features (Weeks 5-8)

| Feature | Owner | Dependencies | Start | End | Status |
|---------|-------|--------------|-------|-----|--------|
| Natural Language Market Query | Dev 2 | Prompt Engine | Jan 27 | Feb 7 | 🔲 |
| AI Research Generation | Dev 2 | Query System | Feb 3 | Feb 14 | 🔲 |
| Prospect List Management | Dev 1 | Data Model | Jan 27 | Feb 5 | 🔲 |
| AE Dashboard | Dev 1 | UI Components | Feb 3 | Feb 14 | 🔲 |
| Email Generation Engine | Dev 2 | AI Research | Feb 10 | Feb 21 | 🔲 |
| Data Source: Nielsen DMA | Data Eng | API Framework | Feb 3 | Feb 14 | 🔲 |
| Data Source: Scarborough | Data Eng | API Framework | Feb 10 | Feb 21 | 🔲 |

### Phase 3: Enhancement (Weeks 9-12)

| Feature | Owner | Dependencies | Start | End | Status |
|---------|-------|--------------|-------|-----|--------|
| Outreach Personalization | Dev 2 | Email Engine | Feb 24 | Mar 7 | 🔲 |
| Activity Tracking | Dev 1 | Dashboard | Feb 24 | Mar 5 | 🔲 |
| Data Source: Eastlan Ratings | Data Eng | API Framework | Feb 24 | Mar 7 | 🔲 |
| Data Source: AdMall | Data Eng | API Framework | Mar 3 | Mar 14 | 🔲 |
| Performance Analytics | Dev 1 | Activity Tracking | Mar 10 | Mar 21 | 🔲 |
| AI Chat Researcher | Dev 2 | Research Gen | Mar 10 | Mar 21 | 🔲 |
| Beta Testing & Bug Fixes | All | All Features | Mar 17 | Mar 28 | 🔲 |

---

## Q2-Q3 Post-MVP Roadmap

| Feature | Owner | Dependencies | Target |
|---------|-------|--------------|--------|
| CRM Integration (Salesforce) | Dev 1 | MVP Complete | Q2 Week 2 |
| Advanced Lead Scoring | Dev 2 | Analytics | Q2 Week 4 |
| Multi-Market Campaigns | Dev 2 | CRM Integration | Q2 Week 6 |
| Team Collaboration Features | Dev 1 | MVP Complete | Q2 Week 8 |
| Custom Report Builder | Dev 1 | Analytics | Q3 Week 2 |
| Predictive Lead Quality | Data Eng | Lead Scoring | Q3 Week 4 |
| Mobile App (React Native) | Dev 1 | API Stable | Q3 Week 8 |
| White-label Capabilities | Tech Lead | All | Q3 Week 12 |

---

## Critical Dependencies

### Internal Dependencies

| Dependency | Required By | Owner | Priority | Impact if Delayed |
|------------|-------------|-------|----------|-------------------|
| Database schema approval | Jan 10 | Tech Lead | 🔴 Critical | Blocks all development |
| UI/UX designs finalized | Jan 13 | Product | 🔴 Critical | Blocks frontend work |
| AI model selection | Jan 15 | Tech Lead | 🔴 Critical | Blocks AI features |
| Data source contracts | Jan 20 | Product | 🟡 High | Delays integrations |
| QA environment setup | Jan 17 | DevOps | 🟡 High | Delays testing |

### External Dependencies

| Dependency | Required By | Owner | Priority | Impact if Delayed |
|------------|-------------|-------|----------|-------------------|
| Nielsen API access | Feb 3 | Data Eng | 🔴 Critical | No DMA targeting |
| Scarborough credentials | Feb 10 | Data Eng | 🟡 High | Limited local insights |
| OpenAI API approval | Jan 8 | Tech Lead | 🔴 Critical | No AI features |
| Eastlan data agreement | Feb 24 | Product | 🟢 Medium | Missing ratings data |
| AdMall integration docs | Mar 3 | Data Eng | 🟢 Medium | Delayed market intel |

---

## Sprint Breakdown - Sprint 1 (Jan 6-17)

### Week 1: Foundation Setup

#### Monday Jan 6
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Finalize database schema, set up repo structure | 8 |
| Dev 1 | Initialize frontend project, configure build tools | 8 |
| Dev 2 | Set up backend framework, configure Supabase | 8 |
| Data Eng | Document data source requirements | 4 |

#### Tuesday Jan 7
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Review schema with team, create migration scripts | 8 |
| Dev 1 | Build base component library (buttons, inputs, cards) | 8 |
| Dev 2 | Create initial API routes, set up authentication tables | 8 |
| QA | Set up test environment, create test plan template | 4 |

#### Wednesday Jan 8
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Code review, architecture documentation | 6 |
| Dev 1 | Authentication UI (login, signup, forgot password) | 8 |
| Dev 2 | Authentication API (JWT, sessions, password reset) | 8 |
| Data Eng | Begin Nielsen API integration research | 6 |

#### Thursday Jan 9
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Security review, penetration test setup | 6 |
| Dev 1 | Protected routes, session management UI | 8 |
| Dev 2 | User profile API, role-based access control | 8 |
| QA | Write authentication test cases | 4 |

#### Friday Jan 10
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Sprint review prep, stakeholder demo | 4 |
| Dev 1 | Bug fixes, UI polish, responsive testing | 6 |
| Dev 2 | API documentation, integration testing | 6 |
| All | Sprint 1 review meeting | 2 |

### Week 2: Core Infrastructure

#### Monday Jan 13
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Prospect data model design | 8 |
| Dev 1 | Navigation, sidebar, header components | 8 |
| Dev 2 | Market research prompt engine setup | 8 |
| Data Eng | Nielsen API sandbox testing | 6 |

#### Tuesday Jan 14
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | AI integration architecture | 6 |
| Dev 1 | Dashboard layout, responsive grid system | 8 |
| Dev 2 | OpenAI integration, prompt templates | 8 |
| QA | Automation framework setup | 6 |

#### Wednesday Jan 15
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | AI model evaluation, cost analysis | 6 |
| Dev 1 | Data tables, pagination, filtering UI | 8 |
| Dev 2 | Research generation API endpoint | 8 |
| Data Eng | Scarborough API documentation review | 6 |

#### Thursday Jan 16
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Performance optimization review | 6 |
| Dev 1 | Form components, validation patterns | 8 |
| Dev 2 | Caching layer, rate limiting | 8 |
| QA | End-to-end test scenarios | 6 |

#### Friday Jan 17
| Team Member | Tasks | Hours |
|-------------|-------|-------|
| Tech Lead | Sprint 2 planning, backlog grooming | 4 |
| Dev 1 | Component library documentation | 4 |
| Dev 2 | API documentation updates | 4 |
| All | Sprint retrospective & planning | 4 |

---

## Risk Register

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| AI API costs exceed budget | Medium | High | Implement usage caps, optimize prompts, cache responses |
| Data source API changes | Medium | Medium | Abstract integrations, version lock, monitor changelogs |
| Key developer departure | Low | Critical | Document everything, cross-train team, no single points of failure |
| Scope creep | High | Medium | Strict change control, MVP-first mindset, weekly scope review |
| Integration delays | Medium | High | Parallel integration paths, mock data fallbacks |
| Performance issues at scale | Medium | Medium | Load testing early, optimize database queries, CDN for static assets |
| Security vulnerabilities | Low | Critical | Regular security audits, penetration testing, OWASP compliance |
| User adoption resistance | Medium | High | Early AE involvement, feedback loops, training program |

---

## Success Metrics

### Q1 MVP Launch Criteria
- [ ] 100% of core features functional
- [ ] < 3 second page load times
- [ ] 99.5% uptime during beta
- [ ] 0 critical security vulnerabilities
- [ ] 80% positive AE feedback score
- [ ] Successfully process 1000+ prospects/day

### Post-Launch KPIs (Q2)
- AE adoption rate > 90%
- Research time reduction > 75%
- Qualified lead increase > 2x
- User satisfaction score > 4.2/5

---

*Generated: ${new Date().toLocaleDateString()}*
*Version: 1.0*
`;
