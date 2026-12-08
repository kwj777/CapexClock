-- CapexClock 0008: laminate countertops last 10 to 20 years. Run once in the Supabase SQL
-- editor. It's safe to run again, and the site works both before and after it runs.
--
-- The library said 15 to 20 years. Published guides put builder-grade laminate at 10 to 15,
-- and up to about 20 with care, so the range is now 10 to 20 (Kevin, December 8, 2026). The
-- calculator's default for new items moves from 17 to 15 years. Properties already saved keep
-- the useful life they were saved with.
--
-- Only a row still at the old 15 to 20 is changed, so a range edited in the dashboard stays.

update public.component_library
set default_useful_life_low = 10
where slug = 'laminate-countertops'
  and default_useful_life_low = 15
  and default_useful_life_high = 20;
