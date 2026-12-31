-- Track keys and built-in problem slugs are now in English.
alter table public.custom_problems drop constraint custom_problems_track_check;
update public.custom_problems set track = case track when 'algoritma' then 'algorithms' else 'theory' end where track in ('algoritma', 'teori');
alter table public.custom_problems add constraint custom_problems_track_check check (track in ('algorithms', 'sql', 'ml', 'rag', 'theory'));

update public.attempts set problem_id = case problem_id when 'teori-introduce-english' then 'theory-introduce-yourself' else 'theory' || substr(problem_id, 6) end where problem_id like 'teori-%';
update public.activities set problem_id = case problem_id when 'teori-introduce-english' then 'theory-introduce-yourself' else 'theory' || substr(problem_id, 6) end where problem_id like 'teori-%';
update public.notes set problem_id = case problem_id when 'teori-introduce-english' then 'theory-introduce-yourself' else 'theory' || substr(problem_id, 6) end where problem_id like 'teori-%';
