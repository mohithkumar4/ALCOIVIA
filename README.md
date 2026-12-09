# ALCOIVIA — Industry Talent Networks

**ALCOIVIA** is a specialised digital talent network and recruitment ecosystem built exclusively for India's **Alcoholic Beverages (Alcobev)** industry.

It connects three core communities under a consent-first, privacy-driven architecture:
1. **Candidates & Alcobev Professionals** (Sales, Marketing, Brewing, Distilling, Viticulture, Supply Chain, Excise & Compliance)
2. **Alcoholic Beverage Employers** (Spirits & IMFL, Luxury & Imported Spirits, Wine & Champagne, Beer & Craft Beer, No-Lo & Botanicals)
3. **Specialist Recruitment Partners** (Executive search consultancies and industry staffing partners)

---

## Key Features

- **Editorial Public Experience**:
  - 10-section homepage featuring cinematic Indian vineyard photography, soft lavender & warm ivory editorial bands, 5 Alcobev category showcases, alternating asymmetric-rounded story blocks, dynamic Supabase-backed Featured Opportunities, and Trust & Privacy governance.
  - Full public pages: `/`, `/about`, `/industry`, `/candidates`, `/employers`, `/partners`, `/jobs`, `/jobs/[slug]`, `/contact`, `/privacy`, `/terms`.
- **Supabase Authentication & Role-Based Routing**:
  - Email/password signup & verification, login, forgot/reset password, and SSR session middleware.
  - Database-enforced roles (`candidate`, `employer`, `partner`, `admin`) — `admin` roles cannot be self-assigned from the client.
- **Role Dashboards**:
  - **Candidate (`/candidate/dashboard`)**: 4-step guided onboarding, work experience & skills, private resume/certificate vault, job applications, saved roles, contact permission approvals/revocations, and consent governance.
  - **Employer (`/employer/dashboard`)**: Company registration & verification status, job vacancy CRUD, consent-gated candidate discovery, shortlisting, contact requests, and applicant pipeline management.
  - **Recruitment Partner (`/partner/dashboard`)**: Consultancy profile, client hiring mandates, authorised candidate discovery, shortlists, and consent requests.
  - **Admin (`/admin/dashboard`)**: Least-privilege analytics, company/partner verification approvals, job featuring/moderation, consent ledger, and security/resume access audit logs.
- **Private Document Storage & Signed Access**:
  - Private Supabase Storage buckets (`candidate-resumes`, `company-documents`, `profile-assets`) served exclusively via short-lived 60-second signed URLs (`/api/documents/signed-url`) with audit logging.
- **AI-Ready Modular Architecture (`src/lib/ai/`)**:
  - Clean provider interfaces for future Resume Intelligence, Explainable Talent Matching, Recruitment Assistant, and Opt-In AI Voice Recruiter (strictly human-reviewed; AI never auto-rejects candidates).

---

## Tech Stack

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript
- **Styling & UI**: Tailwind CSS v4, Radix UI primitives, Lucide React, Framer Motion
- **Forms & Validation**: React Hook Form, Zod
- **Backend**: Supabase (PostgreSQL, Auth, Storage, Row Level Security, `@supabase/ssr`)

---

## Getting Started

### 1. Clone & Install
```bash
git clone https://github.com/mohithkumar4/ALCOIVIA.git
cd ALCOIVIA
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and add your Supabase project values:
```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
NEXT_PUBLIC_SITE_URL=http://localhost:3000
# Optional server-side key (never expose publicly):
# SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 3. Run Supabase SQL Migrations
In your Supabase Dashboard → **SQL Editor**, run the idempotent migrations in order:
1. `supabase/migrations/0001_initial_schema.sql` — Creates all core tables, triggers, helper functions, and indexes.
2. `supabase/migrations/0002_rls_and_storage.sql` — Enables Row Level Security, creates all access policies, and configures private storage buckets.

To promote an admin user server-side after signup:
```sql
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users WHERE email = 'your-admin@alcoivia.com'
ON CONFLICT DO NOTHING;

UPDATE public.profiles SET active_role = 'admin' WHERE email = 'your-admin@alcoivia.com';
```

### 4. Start Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Project Structure

```text
├── public/images/              # Editorial Alcobev photography
├── supabase/migrations/        # PostgreSQL schema, RLS & private storage SQL
├── src/
│   ├── app/                    # Next.js App Router pages, API routes & dashboards
│   ├── components/             # Layout, homepage sections, dashboards & UI primitives
│   ├── lib/
│   │   ├── ai/                 # Modular Phase 2/3 AI provider interfaces
│   │   ├── constants/          # Alcobev segments, functional roles & channels
│   │   ├── services/           # Server-side auth & job query services
│   │   └── supabase/           # SSR browser, server, middleware & admin clients
│   └── types/                  # Database & domain TypeScript definitions
└── .env.example                # Environment variable template
```

---

## License
© ALCOIVIA Industry Talent Networks. All rights reserved.
