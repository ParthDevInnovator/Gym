# 🏋️ GymPass — Gym Discovery & Booking Platform

A full-stack web app where users can discover gyms and book day passes. Built for Design Engineering at GTU.

## Tech Stack

- **Frontend**: React 18 + Vite + Tailwind CSS
- **Backend/Database**: Supabase (PostgreSQL + Auth + RLS)
- **Deployment**: Netlify / Vercel (static)
- **Fonts**: Syne (display) + DM Sans (body)

## Features

| Role | Features |
|------|----------|
| **User** | Sign up/login, browse approved gyms, book a day pass, view booking status |
| **Owner** | Add gyms, view/accept/reject incoming bookings via dashboard |
| **Admin** | Approve/revoke gym listings, view all users and bookings |

## Setup Instructions

### Step 1 — Create Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up (free)
2. Click **"New Project"** → fill in name, password, region → **Create**
3. Wait ~2 minutes for project to initialize

### Step 2 — Run Database Schema

1. In Supabase Dashboard → **SQL Editor** → **New Query**
2. Copy the entire contents of `supabase-schema.sql`
3. Paste it in and click **Run**
4. You should see "Success" — all tables and policies are created

### Step 3 — Get API Keys

1. In Supabase Dashboard → **Project Settings** → **API**
2. Copy:
   - **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - **anon / public key** (long string starting with `eyJ...`)

### Step 4 — Configure Environment

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Open `.env` and paste your credentials:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

### Step 5 — Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

### Step 6 — Create Admin Account

1. Sign up in the app with your email as a **User**
2. Check your email and confirm the account
3. Go to Supabase → **SQL Editor** → run:
   ```sql
   UPDATE public.users SET role = 'admin' WHERE email = 'your@email.com';
   ```
4. Sign out and sign back in — you'll now see the Admin panel

## Supabase Auth Settings

In Supabase Dashboard → **Authentication** → **URL Configuration**:
- Set **Site URL** to your deployed URL (e.g., `https://gympass.netlify.app`)
- Add your local URL too: `http://localhost:5173`

To disable email confirmation (easier for testing):
- Authentication → **Email** → turn off "Confirm email"

## Deployment

### Deploy to Netlify (Recommended — Free)

1. Push code to GitHub:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/YOUR_USERNAME/gympass.git
   git push -u origin main
   ```

2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git**

3. Select your GitHub repo

4. Build settings (auto-detected from `netlify.toml`):
   - Build command: `npm run build`
   - Publish directory: `dist`

5. Go to **Site Settings** → **Environment Variables** → Add:
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your anon key

6. Click **Deploy** — done! 🎉

### Deploy to Vercel (Alternative)

```bash
npm i -g vercel
vercel --prod
```

Then add environment variables in Vercel dashboard.

## Project Structure

```
gympass/
├── public/
├── src/
│   ├── components/
│   │   ├── Navbar.jsx          # Top navigation
│   │   ├── GymCard.jsx         # Gym listing card
│   │   └── LoadingSpinner.jsx  # Loading state
│   ├── context/
│   │   └── AuthContext.jsx     # Auth state + Supabase calls
│   ├── lib/
│   │   └── supabase.js         # Supabase client
│   ├── pages/
│   │   ├── HomePage.jsx        # Gym listing + hero
│   │   ├── GymDetailPage.jsx   # Gym info + booking
│   │   ├── MyBookingsPage.jsx  # User booking history
│   │   ├── OwnerDashboard.jsx  # Owner: gyms + bookings
│   │   ├── AddGymPage.jsx      # Owner: add gym form
│   │   ├── AdminPage.jsx       # Admin: approve gyms
│   │   └── AuthPage.jsx        # Sign in / Sign up
│   ├── App.jsx                 # Routes
│   ├── main.jsx                # Entry point
│   └── index.css               # Tailwind + custom styles
├── supabase-schema.sql         # Run this in Supabase SQL Editor
├── .env.example                # Copy to .env
├── netlify.toml                # Netlify deploy config
├── vercel.json                 # Vercel deploy config
└── package.json
```

## Booking Flow

```
User visits gym detail page
  → Selects a date
  → Clicks "Book Now"
  → Booking created with status: pending

Owner visits dashboard
  → Sees pending bookings
  → Clicks Accept or Reject
  → Status updates to: confirmed / rejected

User checks "My Bookings"
  → Sees current status of all bookings
```

## License

MIT — Free to use for GTU project submission.
