/*
# Add user settings columns to profiles

1. Purpose
   Makes the Settings page fully functional by persisting theme, notification
   preferences, and content preferences per user. Previously these were local
   React state that reset on every page reload.

2. New columns on `profiles`
   - `theme`           text, default 'dark'   — 'dark' | 'light'
   - `language`        text, default 'en'      — UI language code
   - `default_category` text, default 'CURRENT' — default library tab for new entries
   - `default_type`    text, default 'ALL'     — default content type filter
   - `notif_email`       boolean, default true  — email notifications master toggle
   - `notif_push`        boolean, default false — browser push notifications
   - `notif_new_ep`      boolean, default true  — new episodes/chapters alerts
   - `notif_recommend`   boolean, default false — recommendations alerts
   - `notif_activity`    boolean, default true  — weekly activity digest
   - `profile_public`    boolean, default true  — public profile visibility
   - `show_stats`        boolean, default true  — public stats visibility
   - `show_activity`     boolean, default false — public activity visibility

3. Security
   No new tables. Existing RLS policies on `profiles` (owner-scoped CRUD for
   authenticated users) already cover these columns — no policy changes needed.
   Users can only read/write their own profile row.
*/

ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS theme text NOT NULL DEFAULT 'dark',
  ADD COLUMN IF NOT EXISTS language text NOT NULL DEFAULT 'en',
  ADD COLUMN IF NOT EXISTS default_category text NOT NULL DEFAULT 'CURRENT',
  ADD COLUMN IF NOT EXISTS default_type text NOT NULL DEFAULT 'ALL',
  ADD COLUMN IF NOT EXISTS notif_email boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS notif_push boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS notif_new_ep boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS notif_recommend boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS notif_activity boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS profile_public boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_stats boolean NOT NULL DEFAULT true,
  ADD COLUMN IF NOT EXISTS show_activity boolean NOT NULL DEFAULT false;