# CaseIQ — AI-Powered Legal Document Analysis

CaseIQ is a production-ready full-stack web application that helps lawyers, private investigators, and law firms instantly analyze case documents. Upload PDFs and text files, and CaseIQ uses Claude AI to extract every person, date, location, and event — generating a visual timeline, entity map, and executive summary in seconds.

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Styling**: Tailwind CSS
- **Database & Auth**: Supabase
- **AI**: Anthropic Claude (`claude-sonnet-4-6`)
- **Payments**: Stripe (Checkout + Customer Portal)
- **PDF Parsing**: pdf-parse
- **PDF Export**: jsPDF
- **Icons**: lucide-react

---

## Getting Started

### 1. Clone and Install

```bash
git clone <repo-url>
cd caseiq
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env.local` and fill in all values:

```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (Project Settings → API) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service role key (never expose client-side) |
| `ANTHROPIC_API_KEY` | Anthropic API key from console.anthropic.com |
| `STRIPE_SECRET_KEY` | Stripe secret key (sk_live_... or sk_test_...) |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | Stripe publishable key (pk_live_... or pk_test_...) |
| `STRIPE_WEBHOOK_SECRET` | Stripe webhook signing secret (whsec_...) |
| `NEXT_PUBLIC_APP_URL` | Your app URL (http://localhost:3000 for dev) |

### 3. Supabase Setup

#### Create Tables

Run this SQL in your Supabase SQL Editor:

```sql
-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Profiles table (extends auth.users)
create table profiles (
  id uuid references auth.users on delete cascade primary key,
  email text,
  stripe_customer_id text,
  subscription_status text default 'inactive',
  subscription_id text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Cases table
create table cases (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references profiles on delete cascade not null,
  name text not null,
  case_type text not null,
  status text default 'pending',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Documents table
create table documents (
  id uuid default uuid_generate_v4() primary key,
  case_id uuid references cases on delete cascade not null,
  file_name text not null,
  file_size integer,
  raw_text text,
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Analyses table
create table analyses (
  id uuid default uuid_generate_v4() primary key,
  case_id uuid references cases on delete cascade not null,
  timeline jsonb default '[]',
  people jsonb default '[]',
  locations jsonb default '[]',
  summary text,
  key_findings jsonb default '[]',
  created_at timestamp with time zone default timezone('utc'::text, now())
);

-- Row Level Security
alter table profiles enable row level security;
alter table cases enable row level security;
alter table documents enable row level security;
alter table analyses enable row level security;

-- Profiles policies
create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

-- Cases policies
create policy "Users can CRUD own cases" on cases
  for all using (auth.uid() = user_id);

-- Documents policies
create policy "Users can read own documents" on documents
  for select using (
    exists (select 1 from cases where cases.id = documents.case_id and cases.user_id = auth.uid())
  );

-- Analyses policies
create policy "Users can read own analyses" on analyses
  for select using (
    exists (select 1 from cases where cases.id = analyses.case_id and cases.user_id = auth.uid())
  );

-- Auto-create profile on signup trigger
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email);
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();
```

#### Configure Auth

In Supabase Dashboard → Authentication → URL Configuration:
- **Site URL**: `http://localhost:3000` (update for production)
- **Redirect URLs**: Add `http://localhost:3000/auth/callback`

### 4. Stripe Setup

#### Local Development with Stripe CLI

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login to your Stripe account
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

The CLI will output your `STRIPE_WEBHOOK_SECRET` — copy it to `.env.local`.

#### Production Webhook

In Stripe Dashboard → Developers → Webhooks:
1. Add endpoint: `https://your-domain.com/api/webhooks/stripe`
2. Select events: `checkout.session.completed`, `customer.subscription.deleted`, `customer.subscription.updated`
3. Copy the signing secret to your environment variables

### 5. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Project Structure

```
app/
├── page.tsx                          # Landing page
├── login/page.tsx                    # Login
├── signup/page.tsx                   # Sign up
├── dashboard/
│   ├── page.tsx                      # Cases dashboard
│   ├── new/page.tsx                  # New case form + file upload
│   ├── case/[id]/page.tsx            # Case detail (timeline/entities/summary)
│   └── settings/page.tsx             # Account & subscription settings
├── api/
│   ├── analyze/route.ts              # POST: Document analysis
│   ├── create-checkout-session/      # POST: Stripe Checkout
│   ├── webhooks/stripe/route.ts      # POST: Stripe webhook handler
│   └── subscription-status/route.ts  # GET/POST: Status + billing portal
└── auth/callback/route.ts            # Supabase OAuth callback

components/
├── layout/
│   ├── navbar.tsx                    # Landing page navbar
│   └── dashboard-nav.tsx             # Dashboard navbar
├── case/
│   ├── case-detail-tabs.tsx          # Tab switcher
│   ├── timeline-tab.tsx              # Visual timeline
│   ├── entities-tab.tsx              # People + locations
│   └── summary-tab.tsx              # AI summary + PDF export
├── settings/
│   └── settings-client.tsx           # Subscription management UI
└── ui/
    ├── toaster.tsx                   # Toast notifications
    └── spinner.tsx                   # Loading spinner

lib/
├── supabase/
│   ├── client.ts                     # Browser client
│   ├── server.ts                     # Server client
│   └── admin.ts                      # Admin client (service role)
└── utils.ts

middleware.ts                         # Auth protection for /dashboard
types/index.ts                        # TypeScript types
```

---

## Paywall Logic

- Users get **1 free analysis**
- After that, they see a Stripe Checkout prompt for $99/month
- The `/api/analyze` route counts prior analyses and checks `subscription_status`
- Stripe webhooks automatically sync subscription status in real-time

---

## Deployment (Vercel)

1. Push to GitHub
2. Import project in [Vercel](https://vercel.com)
3. Add all environment variables in Vercel Dashboard → Settings → Environment Variables
4. Deploy

After deploying:
- Update `NEXT_PUBLIC_APP_URL` to your Vercel production URL
- Update Supabase → Auth → URL Configuration with production URLs
- Update Stripe webhook endpoint to production URL
