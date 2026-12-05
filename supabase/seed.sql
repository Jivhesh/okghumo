-- Fictional demo data. Refreshes the schedule and resets the three demo profiles.
begin;
set local time zone 'Asia/Kolkata';
lock table public.operator, public.activities, public.slots, public.customers
  in share row exclusive mode;

-- Check the customer FK at commit, after the same customer IDs are back.
set constraints public.enquiries_customer_fk deferred;
delete from public.slots;
delete from public.activities;
delete from public.operator;
delete from public.customers where id in ('aarav', 'meera', 'rohan');

insert into public.operator
  (id, name, location, office_open, office_close, timezone, typical_reply_minutes,
   rain_policy, cancellation_policy)
values
  (1, 'RiverRush Adventures', 'Rishikesh', '09:00', '19:00', 'Asia/Kolkata', 15,
   'The owner pauses trips when rain makes conditions unsafe. The owner confirms when trips can resume.',
   'Guests may request a date change at least 24 hours before the slot. The owner reviews later requests.');

insert into public.activities
  (id, name, description, price_inr, duration_minutes, min_age, max_age,
   min_weight_kg, max_weight_kg, notes)
values
  ('rafting', 'River rafting', 'A guided river trip with a briefing before launch.',
   1400, 120, 8, null, 30, null, 'A helmet and life jacket are included.'),
  ('camping', 'Riverside camping', 'An overnight stay in tents beside the river.',
   1800, 1080, 0, null, null, null, 'All ages are welcome. Bring a warm layer.'),
  ('trekking', 'Trekking', 'A guided half-day walk along a forest trail.',
   900, 240, 10, null, null, null, 'Wear closed shoes and bring drinking water.'),
  ('bungee', 'Bungee jumping', 'A single jump with a briefing and equipment check.',
   3700, 60, 12, null, 40, 110, 'Staff check age and weight before the jump.');

-- Two start times per activity on each of seven dates, including today in Rishikesh.
with daily_slots (activity_id, start_time, capacity, base_booked) as (
  values
    ('rafting', time '09:00', 12, 11),
    ('rafting', time '14:00', 12, 4),
    ('camping', time '15:00', 16, 6),
    ('camping', time '17:00', 16, 12),
    ('trekking', time '07:00', 10, 5),
    ('trekking', time '09:00', 10, 2),
    ('bungee', time '10:00', 6, 6),
    ('bungee', time '14:30', 6, 2)
)
insert into public.slots (activity_id, slot_date, start_time, capacity, booked)
select activity_id, current_date + day_offset, start_time, capacity,
       least(capacity, base_booked + day_offset % 3)
from daily_slots
cross join generate_series(0, 6) as days(day_offset);

insert into public.customers (id, name, preferences)
values
  ('aarav', 'Aarav', '{}'::jsonb),
  ('meera', 'Meera', '{}'::jsonb),
  ('rohan', 'Rohan', '{}'::jsonb);

commit;
