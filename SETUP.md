# Setup Guide

Follow these steps to get your Cut URL SaaS up and running.

## Step 1: Install Dependencies

```bash
npm install
```

## Step 2: Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for your project to be ready (takes ~2 minutes)
3. Go to **Settings** → **API** and copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (keep this secret!)

4. Go to **SQL Editor** and run the entire contents of `supabase/schema.sql`

## Step 3: Set Up Upstash Redis

1. Go to [upstash.com](https://upstash.com) and create an account
2. Create a new **Global Database** (recommended for edge performance)
3. Copy:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

## Step 4: Configure Environment Variables

Create a `.env.local` file in the root directory:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

UPSTASH_REDIS_REST_URL=https://your-redis.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-redis-token

NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Step 5: Run the Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and you're ready to go!

## Troubleshooting

### Database Errors

- Make sure you ran the entire `schema.sql` file in Supabase SQL Editor
- Check that RLS policies are enabled

### Authentication Issues

- Verify your Supabase keys are correct
- Check that email confirmation is disabled in Supabase Auth settings (for development)

### Redis Connection Issues

- Verify your Upstash credentials
- Make sure you're using a Global Database for edge performance

### Redirect Not Working

- Check that the edge route is deployed (Vercel automatically handles this)
- Verify Redis cache is working by checking Upstash dashboard

## Next Steps

- Deploy to Vercel for production
- Set up custom domain
- Configure email templates in Supabase
- Add more analytics features
