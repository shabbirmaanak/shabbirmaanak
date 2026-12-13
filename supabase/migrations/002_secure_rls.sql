-- ============================================
-- Supabase Migration: Lock down admin write access
-- Project: Shabbir Maanak Portfolio
--
-- 001_portfolio_schema.sql granted the public `anon` key INSERT/UPDATE
-- on portfolio_content (USING (true) / WITH CHECK (true)) and public
-- SELECT on contact_messages. That is what let anyone edit the site's
-- content directly, with no login, by calling the Supabase REST API.
--
-- This migration:
--   1. Removes anon's write access to portfolio_content - only the
--      signed-in admin account can write.
--   2. Removes anon's read/write access to contact_messages - only the
--      admin can read submitted messages; the public can still submit one.
--
-- Run this in the Supabase SQL Editor (or `supabase db push`), then:
--   - Create your admin user: Authentication -> Users -> Add user
--     (email: shabbirmaanak@gmail.com, a strong password, "Auto Confirm User" checked)
--   - Authentication -> Settings -> turn OFF "Allow new users to sign up"
--     (disable_signup), since only you should ever have an account here.
-- ============================================

-- ---- portfolio_content ----

DROP POLICY IF EXISTS "portfolio_anon_update" ON portfolio_content;
DROP POLICY IF EXISTS "portfolio_anon_insert" ON portfolio_content;

CREATE POLICY "portfolio_admin_update"
  ON portfolio_content
  FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'shabbirmaanak@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'shabbirmaanak@gmail.com');

CREATE POLICY "portfolio_admin_insert"
  ON portfolio_content
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.jwt() ->> 'email' = 'shabbirmaanak@gmail.com');

-- portfolio_public_read (SELECT, anon+authenticated) stays as-is:
-- the public site needs to read the content anonymously.

-- ---- contact_messages ----

DROP POLICY IF EXISTS "contact_anon_read" ON contact_messages;
DROP POLICY IF EXISTS "contact_anon_update" ON contact_messages;

CREATE POLICY "contact_admin_read"
  ON contact_messages
  FOR SELECT
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'shabbirmaanak@gmail.com');

CREATE POLICY "contact_admin_update"
  ON contact_messages
  FOR UPDATE
  TO authenticated
  USING (auth.jwt() ->> 'email' = 'shabbirmaanak@gmail.com')
  WITH CHECK (auth.jwt() ->> 'email' = 'shabbirmaanak@gmail.com');

-- contact_public_insert (INSERT, anon+authenticated) stays as-is:
-- the public contact form needs to submit messages anonymously.
