# Rovereto Stage 1 — Cornerstone Schedule App

## Project context

This is a works schedule management tool built for **Cornerstone Construction Company PTY LTD**, the primary builder engaged for the Stage 1 renovation of **38 Myrtle Street, Dorrigo NSW 2453** — a heritage-listed Federation-era dwelling (circa 1907) purchased by **Stuart Smith and Amy Brooks**.

The tool allows Cornerstone to track work items, enter indicative budgets and timelines, record which trades are required per item, and update the status of each work item as the project progresses. The backend is Google Sheets (acting as a live database), accessed via a Google Service Account.

## Key people

- **Owners**: Stuart Smith & Amy Brooks (rovereto2453@gmail.com)
- **Builder**: Cornerstone Construction Company PTY LTD — principals Nic and Jack
- **Architect**: Oliver Gee — g2architects.com.au
- **BSC contacts**: Daniel Bennett (Senior Planner), Deborah Wray (Heritage Consultant)

## Staging

- **Stage 1** (this tool): Heritage conservation, structural remediation, demolition of non-original rear extension, reinstatement of building envelope, window replacement, basic internal fitout for occupation. Owners intend to move in at Stage 1 completion.
- **Stage 2** (separate tool/DA later): Contemporary rear extension — kitchen/dining/living, master bedroom suite, ensuite.

## Tech stack

- **Framework**: Next.js 14 (App Router, TypeScript)
- **Styling**: Tailwind CSS
- **Data layer**: Google Sheets via `googleapis` npm package — see `lib/sheets.ts`
- **State / data fetching**: SWR
- **Deployment**: Docker → Render (Web Service)
- **View-only mode**: `?readonly=true` URL parameter — disables all editing

## Project structure

```
app/
  api/
    categories/route.ts       — GET all categories
    categories/[id]/route.ts  — PATCH category (budget target etc)
    items/route.ts             — GET all items, POST new item
    items/[id]/route.ts        — PATCH item, DELETE item
    settings/route.ts          — GET all settings, PATCH a setting
    trades/route.ts            — GET all trades
  layout.tsx
  page.tsx                     — passes ?readonly param to AppShell
  globals.css

components/
  AppShell.tsx                 — tab state, SWR data fetching, passes data to tabs
  Header.tsx                   — project header with summary stats and share button
  ProjectOverview.tsx          — overview tab: project details, status summary, budget by category
  WorksSchedule.tsx            — main schedule tab: category cards, line item modal, budget summary
  Programme.tsx                — Gantt chart tab built from start_week / duration_weeks fields
  ui/
    Spinner.tsx
    Badge.tsx                  — StatusBadge, TradeBadge

lib/
  sheets.ts                    — all Google Sheets read/write operations
  types.ts                     — TypeScript interfaces and constants
```

## Google Sheets schema

The sheet ID is stored in `GOOGLE_SHEETS_ID` env var. Four tabs:

- **Settings** — key/value pairs (project name, start date, owner names, builder, architect)
- **Categories** — 14 work categories with budget targets and notes
- **LineItems** — all work items with description, trades (JSON array), budget, week/duration, status, notes
- **Trades** — reference list of trade types used by the tag selector in the item modal

Data rows start at row 3 in every tab (rows 1 and 2 are headers and notes).

## Design language

- Navy (`#1a2e4a`) as primary colour throughout
- Cream (`#f5f3ef`) as background
- Heritage-sensitive, clean professional aesthetic — not a generic SaaS look
- Category cards are collapsible accordions in the Works Schedule tab
- Budget targets are inline-editable by clicking on them

## Environment variables required

```
GOOGLE_SHEETS_ID=1qM-i6WedKRwLDMclIyRXYCoXRbGGgyxcczCT3As_cAg
GOOGLE_SERVICE_ACCOUNT_KEY={"type":"service_account",...}  # full JSON as single line
```

## Current state of the codebase

The app is running locally. Claude Code has already made fixes to the initial codebase to resolve startup and runtime errors — the current files in the project reflect those fixes and should be treated as the working baseline. Do not revert or second-guess existing code unless specifically asked. If you need to understand what a file currently contains before editing it, read it first.

## Current task

Update the **Project Overview tab** (`components/ProjectOverview.tsx`) to include clear introductory information for Cornerstone — explaining what the tool is, how to use it, and what they are expected to do with it. Specifically:

- A welcome section addressed to Nic and Jack at Cornerstone explaining the purpose of the tool
- Instructions on how to use the three tabs (Project Overview, Works Schedule, Programme)
- How to add custom work items to any category
- How to update status, budget estimates, and week numbers for each item
- How to use the notes field
- An explanation of the view-only link (for the owners to monitor progress)
- A note that Stage 1 works only are covered — Stage 2 will be a separate tool
- Tone: professional but direct — these are builders, not clients
