-- Create a table for push tokens
create table if not exists public.push_tokens (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id) on delete cascade not null,
    token text unique not null,
    platform text not null check (platform in ('ios', 'android', 'web')),
    created_at timestamptz default now() not null,
    updated_at timestamptz default now() not null
);

-- Enable RLS
alter table public.push_tokens enable row level security;

-- Create policies
create policy "Users can view their own tokens"
    on public.push_tokens for select
    using (auth.uid() = user_id);

create policy "Users can insert their own tokens"
    on public.push_tokens for insert
    with check (auth.uid() = user_id);

create policy "Users can update their own tokens"
    on public.push_tokens for update
    using (auth.uid() = user_id);

create policy "Users can delete their own tokens"
    on public.push_tokens for delete
    using (auth.uid() = user_id);

-- Create a trigger to update the updated_at column
create or replace function public.handle_updated_at()
returns trigger as $$
begin
    new.updated_at = now();
    return new;
end;
$$ language plpgsql;

create trigger handle_push_tokens_updated_at
    before update on public.push_tokens
    for each row
    execute function public.handle_updated_at();
