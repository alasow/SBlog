# Sarmad LMS UI Modernization Plan

## Purpose and scope

This document records a UI/UX modernization plan for the existing Sarmad LMS. It is an audit and proposal only. No application code, backend logic, APIs, authentication, database schema, or user workflow was changed as part of this phase.

The visual direction is **Sarmad Academic**. The references below guide layout and interaction patterns; they are not replacement templates. Existing brand assets, fonts, content, and supporting colors should be retained unless a later approved design change explicitly replaces them.

## Executive summary

Sarmad is a working Next.js application with public course discovery, authenticated course access and enrollment, lesson/article learning, payment flows, and an admin course/article builder. The strongest existing reusable areas are the course catalog/detail components, the shared Sarmad logo, the lessons sidebar and interactive learning content, and the permission-aware dashboard entry points.

The main UX issue is not missing framework capability; it is inconsistency between page shells and feature areas. Marketing, catalog, lesson, and dashboard pages use different spacing, colors, header treatments, and component patterns. The teacher dashboard is currently minimal, student learning is spread across course and lesson routes rather than a single dashboard, and an institution experience is not represented in current typed roles or routes.

Recommended approach: preserve existing routes and behavior, establish a small token and component layer, then modernize learner-facing flows first, instructor tools second, and administration third. Treat institution UX as a separately approved future capability because the current application does not expose an institution role or institution route.

## Visual references

Use these products and kits as visual and interaction references only. Keep Sarmad's own identity, content, assets, and behavior; do not copy proprietary layouts or install a replacement template.

| Reference | Patterns worth studying for Sarmad |
| --- | --- |
| HiStudy | Marketplace information hierarchy, course discovery layouts, and education-specific page composition. |
| Educrat | Academic and university presentation, course comparison, and institution-facing content hierarchy. |
| SkillSphere | Modern student/instructor dashboard density, navigation, and task-focused workspace patterns. |
| shadcn UI Kit | Reusable React component APIs, accessible interaction states, and consistent dashboard primitives; use existing dependencies rather than installing a replacement kit. |
| Coursera | Course outcomes, instructor context, curriculum presentation, and structured learning progress. |
| Udemy | Scannable course cards, catalog browsing, and clear price/access information. |
| edX | Academic tone, university learning context, and professional course presentation. |
| Google Classroom | Simple navigation, clear assignment status, and approachable classroom workflows. |

## Audit snapshot

- Repository: `SBlog-main`, branch `main` at audit time.
- Working tree: extensive modified and untracked files existed before this plan was created. The audit reflects the current working tree and is not a clean-branch or committed-baseline review. Those changes were left untouched.
- Framework: Next.js 15.4.5 App Router, React 19, TypeScript 5, Tailwind CSS 4.
- Existing UI dependencies include `lucide-react`, Radix UI Slot, Headless UI, `class-variance-authority`, `clsx`, `tailwind-merge`, and Recharts. Do not add a UI dependency without approval.
- Package scripts: `dev`, `build`, `start`, and `lint`; no dedicated test script is declared.
- Global styling currently mixes CSS variables, Tailwind utilities, and page-level color literals. `src/app/globals.css` defines a basic light/dark preference, while many components use fixed light colors.

## Current application architecture

| Area | Current implementation | UX implications |
| --- | --- | --- |
| Root shell | `src/app/layout.tsx` loads global CSS, Inter through `next/font`, session providers, toast notifications, and a global footer. | Keep provider ownership here. Review which page families should render the global footer before changing shells. |
| Public marketing | `/` is wrapped by `MarketingLayout`; `/about` and `/pricing` are public pages. `MarketingLayout` owns its own indigo navigation and mobile menu. | There is already a recognizable indigo brand header, but its spacing and page composition differ from learning and dashboard shells. |
| Course discovery | `/courses` loads the catalog through `getCourseCatalog`; `CourseCatalogClient` and `CourseCard` handle browsing. `/courses/[slug]` builds course details and enrollment actions. | Retain catalog, access labels, pricing, and enrollment logic; restyle the presentation only. |
| Learning | The `(learning)` route group wraps pages with `LayoutClientWrapper`. Routes include `/lessons`, `/lessons/[category]`, `/lessons/[category]/[lesson]`, `/categories`, and `/categories/[slug]`. Lesson pages use a sidebar and support structured/MDX content and interactive learning components. | The fixed utility/header bars and topic sidebar need a consistent responsive shell. Keep lesson navigation, progress, language controls, and interactive content intact. |
| Student access | `/my-courses` uses the session and `getEnrolledCourses`; lesson routes provide the learning experience. | There is no separate student dashboard route today. A dashboard can initially be introduced as a focused view over existing enrollment and lesson data, without changing its source of truth. |
| Instructor | `/dashboard/teacher` is permission-gated but currently contains only a heading and brief description. | Course management, curriculum building, student progress, grading, and analytics are not yet presented as a complete instructor workspace. |
| Admin | `/dashboard/admin` and `/dashboard/admin/lesson-builder` are permission-gated and render `LessonBuilderClient`. The builder covers course/article creation, taxonomy, users, roles, and permissions. | The main admin UX is concentrated in a large client component; redesign should first separate visual subcomponents without changing its data contracts or mutation flows. |
| Authentication | NextAuth credentials and OAuth configuration are in `src/auth.ts`; session and permission helpers are in `src/lib`. Login, verification, and profile completion have existing routes. | Keep session behavior and error/verification states. Visual navigation must not substitute for server-side authorization. |
| Data and APIs | PostgreSQL access is through `src/lib/db.ts`; course access/enrollment logic is in `src/lib/course-access.ts`. API routes cover auth, courses, lesson/content administration, payments, checkout, and webhooks. | UI actions must continue using existing API contracts. No schema or backend changes are included in this plan. |
| Content persistence | Course/category and lesson content also use `src/data/categories.json`, `src/data/lessons.json`, `src/data/courseMeta.ts`, and MDX under `src/content/lessons`. Admin APIs currently write some content files at runtime. | Preserve the current behavior in this UI phase. Confirm deployment filesystem assumptions before any later persistence redesign. |

### Existing roles and route coverage

`src/types/roles.ts` and NextAuth session typing currently define `admin`, `teacher`, and `student`. Permission checks are implemented in `src/lib/requirePermission.ts` and related helpers.

| Audience | Existing entry points | Current coverage |
| --- | --- | --- |
| Student | `/my-courses`, `/courses`, `/courses/[slug]`, `/lessons/**` | Catalog, enrollment access, course details, and lesson content exist; a consolidated student dashboard and certificate area are not evident in the route set. |
| Instructor / teacher | `/dashboard/teacher`, `/dashboard/admin/lesson-builder` | Teacher landing page is minimal. The admin builder has substantial content-authoring capability, but should not be conflated with an instructor workspace or permissions. |
| Platform admin | `/dashboard/admin`, `/dashboard/admin/lesson-builder` | Builder workspaces include content and access-management areas. Reuse them and preserve permission checks. |
| Institution | None identified | No institution role, institution dashboard route, or institution workflow was found in the current route/type audit. UI-only work cannot safely add functional department, enrollment, or institutional reporting management. |

## Existing reusable component audit

### Reuse and refine

- `src/components/SarmadLogo.tsx`: the shared brand mark and wordmark; retain it rather than introducing a new logo.
- `src/components/MarketingLayout.tsx`: public navigation and responsive menu; align it to the approved indigo identity and shared spacing.
- `src/components/LayoutClientWrapper.tsx`, `Sidebar.tsx`, and `SidebarClient.tsx`: existing learning shell and topic navigation; retain their route behavior while improving hierarchy and small-screen ergonomics.
- `src/components/CourseCatalogClient.tsx`, `CourseCard.tsx`, and `CourseDetailActions.tsx`: catalog interactions, course cards, enrollment and purchase actions.
- `src/components/LessonBuilderClient.tsx`: established admin course/article workflow and data loading. Keep its APIs and mutation behavior; progressively extract presentational components only when the user approves implementation.
- `src/components/lessons/*`, `LessonContentClient.tsx`, quiz/code runners, and visualizers: existing learning content and interactive experiences.
- `src/components/ui/Card.tsx` and `button.tsx`: small custom primitives exist, but they are not a complete shadcn component system. Check their current consumers before standardizing.
- `lucide-react` is already installed and used; prefer it for consistent icons.

### UX consistency gaps to address

- Multiple shells own their own navigation and content spacing; some pages wrap `LayoutClientWrapper` locally while learning routes use a route-group layout.
- Brand colors vary by feature: the marketing header uses `#373DBB`, while course and lesson actions use several blue, emerald, gray, and dark surface literals.
- Typography is not fully tokenized. Inter is loaded in the root layout, while global CSS and the Tailwind theme also declare other font defaults.
- The reusable `Card` and `Button` primitives have limited variants; tables, dialogs, form field patterns, status labels, and skeleton/empty/error patterns are not consistently centralized.
- `LessonBuilderClient` contains many workspaces and modal/form interactions in one large client-side surface, making visual changes harder to review in isolation.
- The homepage includes static marketing counts and course groupings; any future data-driven redesign must distinguish approved copy from live application data.
- Course detail includes fallback/sample course data. Keep existing access and enrollment behavior unchanged and verify which records are intended for production before polishing empty/error states.

## Approved visual system

### Core tokens

| Token | Value | Intended use |
| --- | --- | --- |
| `--sarmad-primary` | `#373DBB` | Primary brand, active navigation, links, selected controls, primary actions. |
| `--sarmad-primary-hover` | `#2F34A5` | Hover/pressed primary action; confirm contrast in implementation. |
| `--sarmad-primary-subtle` | `#EEF0FF` | Quiet selected surfaces and focus-adjacent context. |
| `--sarmad-accent` | `#F59E0B` | Selective emphasis, key milestones, due-soon and achievement accents; not large background fills. |
| `--sarmad-accent-subtle` | `#FFF7E8` | Low-emphasis amber status background. |
| `--sarmad-page` | `#F8FAFF` | Light page background. |
| `--sarmad-surface` | `#FFFFFF` | Main content surfaces. |
| `--sarmad-text` | `#0F172A` | Main text. |
| `--sarmad-muted` | `#64748B` | Secondary text and metadata. |
| `--sarmad-border` | `#E2E8F0` | Dividers, field borders, and quiet outlines. |

Preserve established supporting brand colors and semantic success, warning, and error colors. Do not recolor existing course imagery, logo assets, or lesson illustrations as part of tokenization. Begin light-first; enable a dark theme only on surfaces that use the shared semantic tokens, rather than forcing a global dark palette over hard-coded light components.

### Shared component set

1. App shells: public, learner, instructor, and platform-admin navigation; responsive sidebar; mobile menu; breadcrumb/page header.
2. Actions and forms: primary/secondary/quiet buttons, labeled input/select/textarea, validation message, accessible dialog, confirmation action.
3. Learning: course card, access badge, course progress, continue-learning panel, curriculum tree, lesson step navigation, assignment/deadline row, certificate/achievement presentation.
4. Operations: summary metric, filter/search row, sortable/data table, status badge, pagination where already supported, chart container, user/institution row.
5. System states: loading skeleton, empty state with next action, recoverable error, permission-denied state, success notification.

Use existing React, Tailwind, Radix/Headless UI, and Lucide dependencies where compatible. Do not install a replacement template or add dependencies without approval. A shadcn-style API and visual consistency can be adopted incrementally using the existing primitives and libraries.

## Page-by-page recommendations

| Page / workflow | Recommendation | Behavior to preserve / notes |
| --- | --- | --- |
| `/` homepage | Keep Sarmad’s indigo identity and concise course-search entry. Improve hierarchy from value proposition to discovery and featured learning; use the existing hero/illustration and real available content. | Preserve current links, Somali language affordance, and marketing content/assets. Avoid adding invented platform metrics. |
| `/courses` catalog | Align filters, search, course cards, and access labels to one density and spacing system. Make comparison and mobile scanning straightforward. | Keep `getCourseCatalog`, filters, access state, and `CourseCatalogClient` behavior. |
| `/courses/[slug]` detail | Standardize hero, course outcomes, curriculum, instructor, price/access panel, and enrollment action. Keep a clear responsive order for the purchase/continue panel. | Keep current price, access, enrollment, and course metadata logic. |
| `/my-courses` | Evolve into the student landing workspace: continue learning, in-progress courses, upcoming assignments, progress, and certificates when data is available. | Start from `getEnrolledCourses`; do not fabricate activity or certificate records. Preserve empty state and catalog link. |
| `/lessons`, `/lessons/[category]` | Make category and curriculum navigation predictable, searchable if existing data supports it, and usable on touch screens. | Preserve existing content taxonomy, routes, sidebar selection, and current Somali language controls. |
| `/lessons/[category]/[lesson]` | Improve reading width, lesson heading hierarchy, previous/next controls, progress context, and optional course outline. Keep interactive content visually distinct and accessible. | Preserve MDX/lesson rendering, quizzes, code tools, article navigation, and existing lesson fetch APIs. |
| `/dashboard/teacher` | Build a useful instructor overview: courses, draft/published state, submissions needing review, learner progress, and analytics links. | This is currently a placeholder. Only show actions backed by existing permissions/APIs; do not route instructors into admin-only capabilities by assumption. |
| `/dashboard/admin/lesson-builder` | Retain the course/article builder workflow. Improve its app shell, hierarchy, form grouping, modal layering, editor states, and responsive behavior. Extract reusable UI pieces incrementally. | Keep domain/field/category/author, course/article, user, role, and permission data contracts and API calls unchanged. |
| `/dashboard/admin` | Clarify the current admin home and access-management workspaces; prioritize users, courses/content review, roles, and permissions with clear status and empty states. | Current page renders `LessonBuilderClient` with a home workspace. Preserve `requirePermission` and server-side checks. |
| `/login`, `/verify-email`, `/complete-profile`, `/403` | Standardize form layout, validation, status messaging, focus behavior, and brand presentation. | Preserve all credential/OAuth, email verification, profile completion, and redirect semantics. |
| `/checkout`, `/pricing`, payment APIs | Align visual controls and responsive confirmation states to the design system. | Payment, webhook, pricing, and access logic are explicitly out of scope for UI modernization. |
| Institution workspace | Do not implement as a functional role in this UI phase. If approved later, design department, instructor, enrollment, reporting, and branding views after confirming role, API, permission, and data support. | The role and route are absent in the current audit; this is a dependency, not a presentational gap. |

## Proposed component and route organization

Preserve existing public URLs and Next.js route groups. Avoid a route migration during initial visual work.

```text
src/app/
  layout.tsx                         # providers, global styles, metadata
  (public)/                          # optional later grouping; keep URLs stable
  (learning)/                        # existing course/lesson routes
  dashboard/
    teacher/                         # instructor workspace
    admin/                           # admin home and lesson-builder
  api/                               # existing handlers; no UI-phase changes

src/components/
  ui/                                # shared buttons, fields, cards, dialogs, states
  shell/                             # shared header, sidebars, breadcrumbs, role shell
  courses/                           # catalog, detail, course cards, enrollment UI
  learning/                          # lesson player, curriculum, progress, assignments
  instructor/                        # instructor-facing presentation components
  admin/                             # administration and builder presentation components
```

This is a target ownership map, not an instruction to move files immediately. Extract only when a component boundary is clear and behavior can be regression-checked. Keep data fetching in current server pages/helpers where it already works; use client components for interactions that need browser state.

## Prioritized implementation phases

### Phase 1 — Baseline and design foundation

- Confirm a clean comparison point after the current uncommitted work is reviewed by the project owner.
- Inventory routes, component ownership, permission checks, and current visual states.
- Add semantic color, spacing, radius, typography, and focus tokens to the existing styling system.
- Refine shared button, field, card, navigation, status, and dialog patterns using existing dependencies.
- Verify public, learning, and dashboard shells do not duplicate navigation or footers.

### Phase 2 — Public discovery and student core

- Modernize homepage and course catalog while preserving catalog data and actions.
- Refine course detail and enrollment panel responsive ordering.
- Improve `/my-courses` as the student dashboard using existing enrollment data.
- Improve lesson outline/player hierarchy and mobile navigation without changing content behavior.

### Phase 3 — Instructor experience

- Replace the teacher placeholder with a permission-appropriate dashboard.
- Present course management and curriculum/article builder workflows clearly.
- Add assignment review, learner progress, and analytics surfaces only where the existing backend exposes the required data/actions.

### Phase 4 — Platform administration

- Improve admin navigation and builder layout.
- Refine user, role, permission, taxonomy, and content-management tables/forms.
- Add loading, validation, empty, error, and confirmation states around existing workflows.

### Phase 5 — Institution scope decision

- Confirm whether institutions are an approved product role and identify existing schema/API/permission support.
- If not supported, prepare a separate requirements and backend dependency proposal; do not represent institution operations as functional UI prematurely.

### Phase 6 — Responsive, accessibility, and regression verification

- Test key screens at mobile, tablet, and desktop widths.
- Verify keyboard navigation, focus visibility, labels, dialogs, contrast, reduced motion, and screen-reader names.
- Exercise sign-in, checkout/enrollment, course access, lesson navigation, builder save/create, user/role/permission flows, and logout.
- Run the available build/lint checks and record any pre-existing failures separately from UI changes.

## Risks and dependencies

1. **Dirty worktree:** many tracked files are modified and many new files are untracked on `main`. Do not reset, clean, or overwrite those changes. Review and commit or otherwise preserve a baseline before broad implementation.
2. **Role scope:** institution is not in the current role union or route set. A functioning institution workspace may require product, permission, API, and data decisions beyond UI work.
3. **Authorization:** visual role navigation is not a security boundary. Preserve server-side session/permission checks and verify each action against its existing authorization path.
4. **Runtime content writes:** some admin handlers write category JSON, metadata TypeScript, and MDX content beneath the application directory. Preserve behavior in this phase, but confirm writable deployment storage and concurrency expectations before production changes to authoring.
5. **Layout ownership:** global footer, marketing header, learning shell, and page-local wrappers have separate ownership. Changing shared shells without route-by-route validation can cause duplicated chrome or spacing regressions.
6. **No dedicated test script:** package scripts do not declare automated tests. UI work should include focused manual workflow checks and establish component/route checks only with approval.
7. **Localization and RTL:** a Somali language affordance and translation-related components exist. Preserve them. Arabic/RTL support is not confirmed by the current audit and should be explicitly included in acceptance criteria if still required.
8. **Dark mode coverage:** global CSS has a dark preference, but many page classes are fixed to light colors. Keep light-first and scope dark mode to fully tokenized areas until coverage is verified.
9. **Marketing content accuracy:** static counts and fallback course entries appear in existing UI code. Do not turn these into implied live metrics or modify production content as part of visual polish.

## Approval gate

This plan is the Phase 1 deliverable. No application redesign has been implemented. Before Phase 2, approve the design direction, confirm whether institution UX is in scope, and decide how to establish a safe comparison baseline for the existing uncommitted worktree.
