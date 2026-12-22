-- Keep off-mission national items out of the review queue, and stop polling
-- two sources that only cost the newsroom time.
--
-- On the morning of Dec. 22, 2026, 18 of the 24 drafts waiting for review had
-- no California in them: nine from NASA, six from UN News, three from the
-- White House. A source marked california_angle_required now has its items
-- retired before drafting unless the page names California and the model finds
-- an angle there (lib/candidate-selection.ts, lib/pipeline.ts).

alter table public.gcj_sources
  add column if not exists california_angle_required boolean not null default false;

comment on column public.gcj_sources.california_angle_required is
  'National or world source: items with no California angle are retired, not drafted.';

update public.gcj_sources
set california_angle_required = true
where id in ('nasa', 'whitehouse', 'noaa', 'unnews');

-- UN News: 304 drafts archived and none published in the 60 days to Dec. 22.
update public.gcj_sources set active = false where id = 'unnews';

-- County of Riverside: its feed has answered the Journal's reader with 403
-- since Nov. 25, which marked every hourly run partial. The Journal does not
-- pose as a browser to get past that. Switching it back on is one update if the
-- county admits the reader; the daily story scout covers the county meanwhile.
update public.gcj_sources set active = false where id = 'riversidecounty';

update public.gcj_story_candidates
set status = 'rejected'
where source_id = 'unnews' and status = 'new';

-- The same rules for whoever edits or files from the database.
update public.gcj_agent_playbook
set body = body || E'\n- Attorneys general are not states. Write "coalition of 18 attorneys general," never "18-state coalition"; the pipeline corrects this when the source is clear, and you check it when the source is not.\n- A county release names its county in the headline: "San Diego County appoints," never "County appoints."',
    updated_at = now()
where key = 'copy' and body not like '%Attorneys general are not states.%';

update public.gcj_agent_playbook
set body = body || E'\n\nEVENT PHOTOGRAPHS: a picture of one event (a toy drive, a ribbon cutting, a ceremony) runs only on a story about that same event, never on a similar one in the same county or season. When a draft''s note says "no approved photograph shows this story," the picture on it is only a placeholder; replace it before publishing. Give an event picture keywords for the event itself ("shop with a cop"), not for its county, its season or the people in it.',
    updated_at = now()
where key = 'imagery' and body not like '%EVENT PHOTOGRAPHS:%';

update public.gcj_agent_playbook
set body = body || E'\n- The Journal covers California. A national or world announcement belongs here only when the news happens in California, is the work of a named California person, company, campus or agency, or changes something for Californians in particular. California in a caption, a contact line or a mission''s management credit is not an angle.',
    updated_at = now()
where key = 'sourcing' and body not like '%The Journal covers California.%';
