-- Optional topic for your own problems. The list of topics lives in src/lib/catalog.
alter table public.custom_problems add column topic text check (char_length(topic) between 1 and 60);
