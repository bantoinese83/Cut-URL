# Cut URL - URL Shortener SaaS

A production-ready URL shortener built with Next.js 14, Supabase, and Upstash Redis. Features high-performance redirects (<50ms), real-time analytics, and a modern dashboard.

## 🚀 Features

- **Lightning-Fast Redirects**: Edge functions with Redis caching for <50ms redirect times
- **Real-Time Analytics**: Track clicks, countries, cities, and user agents
- **Secure Authentication**: Supabase Auth with Row Level Security (RLS)
- **Modern Dashboard**: Beautiful analytics dashboard with Tremor components
- **Optimistic Locking**: Prevents lost updates with version control
- **Auto Title Scraping**: Automatically extracts page titles from URLs
- **Global Performance**: Edge functions deployed close to users worldwide

## 🛠️ Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Database**: Supabase (PostgreSQL)
- **Cache**: Upstash Redis (Serverless)
- **Authentication**: Supabase Auth
- **Analytics**: Tremor React
- **Deployment**: Vercel (recommended)

## 📋 Prerequisites

- Node.js 18+ and npm
- A Supabase account ([supabase.com](https://supabase.com))
- An Upstash account ([upstash.com](https://upstash.com))

## 🔧 Setup Instructions

### 1. Clone and Install

```bash
npm install
```

### 2. Set Up Supabase

1. Create a new project at [supabase.com](https://supabase.com)
2. Go to SQL Editor and run the schema from `supabase/schema.sql`
3. Copy your project URL and anon key from Settings > API
4. Copy your service role key from Settings > API (keep this secret!)

### 3. Set Up Upstash Redis

1. Create an account at [upstash.com](https://upstash.com)
2. Create a new Global Database (recommended for edge performance)
3. Copy your REST URL and REST Token

### 4. Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

UPSTASH_REDIS_REST_URL=your_upstash_redis_rest_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_redis_rest_token

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 5. Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📁 Project Structure

```
url-shortner/
├── src/
│   ├── app/
│   │   ├── actions.ts              # Server actions for link management
│   │   ├── dashboard/             # Analytics dashboard
│   │   ├── auth/                  # Authentication pages
│   │   ├── r/[key]/route.ts       # Edge route for redirects
│   │   └── page.tsx               # Home page
│   ├── components/                # Shared UI components
│   ├── contexts/                  # React context providers (e.g., Toast)
│   ├── hooks/                     # Reusable React hooks
│   ├── lib/                       # Domain and utility libraries (env, rate limit, stats, etc.)
│   ├── services/                  # Service layer (e.g., linkService)
│   ├── types/                     # Shared TypeScript types
│   └── utils/                     # Low-level utilities (Supabase, Redis clients)
├── supabase/
│   └── schema.sql                 # Database schema
├── next.config.js                 # Next.js configuration
├── tailwind.config.ts             # Tailwind CSS configuration
├── tsconfig.json                  # TypeScript configuration
└── README.md
```

## 🎯 Key Features Explained

### High-Performance Redirects

The redirect route (`src/app/r/[key]/route.ts`) uses:

- **Edge Runtime**: Runs on Vercel's edge network for minimal latency
- **Redis Caching**: First check Redis cache (<10ms), fallback to Supabase
- **Background Analytics**: Non-blocking click tracking

### Security

- **Row Level Security (RLS)**: Users can only access their own links
- **Service Role Key**: Only used in server-side edge functions
- **Optimistic Locking**: Version field prevents concurrent update conflicts

### Analytics

- Automatic geolocation via Vercel headers
- Click tracking with country, city, IP, and user agent
- Real-time dashboard with charts and metrics

## 🚀 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add all environment variables
4. Deploy!

The app will automatically:

- Use Edge Functions for redirects
- Access Vercel's geolocation headers
- Scale globally

## 🔒 Security Notes

- Never commit `.env.local` or `.env` files
- Keep `SUPABASE_SERVICE_ROLE_KEY` secret (only used server-side)
- RLS policies protect user data automatically
- Service role key bypasses RLS only in edge redirect route (safe for public redirects)

## 📊 Database Schema

- **links**: Stores short links with metadata
- **clicks**: Analytics data for each click
- **RLS Policies**: Automatic user data isolation

See `supabase/schema.sql` for full schema.

## 🎨 Customization

- Modify `src/app/page.tsx` for the home page design
- Update `src/app/dashboard/page.tsx` for analytics layout
- Customize colors in `tailwind.config.ts`

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please open an issue or submit a PR.

---

Built with ❤️ using Next.js, Supabase, and Upstash
