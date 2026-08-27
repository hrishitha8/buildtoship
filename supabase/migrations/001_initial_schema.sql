-- Supabase / PostgreSQL Migration 001_initial_schema.sql
-- AI-Powered Agriculture Crop Advisory Assistant

create extension if not exists pgcrypto;

-- 1. Profiles Table
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 150),
  phone text check (phone is null or char_length(phone) <= 30),
  location text check (location is null or char_length(location) <= 200),
  preferred_language text not null default 'en' check (char_length(preferred_language) between 2 and 20),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Advisories Table
create table if not exists public.advisories (
  id uuid primary key default gen_random_uuid(),

  user_id uuid not null references auth.users(id) on delete cascade,

  -- Crop Information
  crop text not null check (char_length(crop) between 1 and 100),
  crop_variety text check (crop_variety is null or char_length(crop_variety) <= 100),
  crop_category text not null check (char_length(crop_category) between 1 and 50),
  growth_stage text not null check (char_length(growth_stage) between 1 and 50),

  -- Location
  country text not null check (char_length(country) between 1 and 100),
  state_region text not null check (char_length(state_region) between 1 and 150),
  district text not null check (char_length(district) between 1 and 150),
  latitude numeric(9,6),
  longitude numeric(9,6),

  -- Soil Details
  soil_type text not null,
  soil_ph numeric(4,2) check (soil_ph is null or soil_ph between 0 and 14),
  soil_moisture text not null,
  soil_fertility text not null,
  nitrogen_level numeric,
  phosphorus_level numeric,
  potassium_level numeric,

  -- Weather / Environment
  weather_condition text not null,
  temperature numeric,
  humidity numeric check (humidity is null or humidity between 0 and 100),
  rainfall_condition text not null,
  recent_rainfall text,

  -- Farming Conditions
  irrigation_method text not null,
  water_availability text not null,
  previous_crop text,
  sowing_date date,
  expected_harvest_date date,

  -- Farming Context
  farming_method text not null,
  farm_size numeric check (farm_size is null or farm_size >= 0),
  organic_preference text,

  -- Problem Description & Farmer Request
  current_problem text not null,
  symptoms_observed text,
  pest_observations text,
  disease_observations text,
  specific_question text not null,
  additional_notes text,

  -- AI Structured Result Output & Metadata
  advisory_result jsonb not null,
  ai_model text,
  ai_confidence text,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Optimized Performance Indexes
create index if not exists advisories_user_id_idx on public.advisories(user_id);
create index if not exists advisories_created_at_idx on public.advisories(created_at desc);
create index if not exists advisories_crop_idx on public.advisories(crop);
create index if not exists advisories_crop_category_idx on public.advisories(crop_category);

-- 4. Set Updated At Trigger Function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists advisories_set_updated_at on public.advisories;
create trigger advisories_set_updated_at
before update on public.advisories
for each row
execute function public.set_updated_at();

-- 5. Automatic Profile Creation Trigger on Supabase User Signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, preferred_language)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'preferred_language', 'en')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 6. Row Level Security (RLS) Policies
alter table public.profiles enable row level security;
alter table public.advisories enable row level security;

-- Profiles Policies
drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select
  to authenticated
  using (auth.uid() = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert
  to authenticated
  with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update
  to authenticated
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- Advisories Policies
drop policy if exists "Users can view own advisories" on public.advisories;
create policy "Users can view own advisories"
  on public.advisories for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can create own advisories" on public.advisories;
create policy "Users can create own advisories"
  on public.advisories for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own advisories" on public.advisories;
create policy "Users can update own advisories"
  on public.advisories for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own advisories" on public.advisories;
create policy "Users can delete own advisories"
  on public.advisories for delete
  to authenticated
  using (auth.uid() = user_id);

-- 7. Seed Data Function for Sample Demonstration
-- Inserts a benchmark sample advisory if a user exists
do $$
declare
  sample_user_id uuid;
begin
  select id into sample_user_id from auth.users limit 1;
  
  if sample_user_id is not null then
    insert into public.advisories (
      user_id, crop, crop_variety, crop_category, growth_stage,
      country, state_region, district, soil_type, soil_ph,
      soil_moisture, soil_fertility, weather_condition, temperature, humidity,
      rainfall_condition, irrigation_method, water_availability, farming_method,
      current_problem, specific_question, ai_model, ai_confidence, advisory_result
    )
    values (
      sample_user_id,
      'Tomato', 'Arka Rakshak', 'Vegetables', 'Flowering',
      'India', 'Maharashtra', 'Nashik', 'Loamy', 6.5,
      'Optimal / Adequate', 'Moderate / Average', 'High Humidity / Fog', 28.0, 80.0,
      'Moderate / Normal', 'Drip', 'Adequate', 'Conventional',
      'Yellowing lower leaves with brown concentric ring spots',
      'How to control early leaf spot without damaging tomato blossoms?',
      'gemini-2.5-flash', 'high',
      '{
        "summary": "Targeted advisory for Early Blight management in flowering tomato crops during high humidity conditions.",
        "crop_assessment": {
          "crop": "Tomato",
          "growth_stage": "Flowering",
          "observations": ["Concentric dark rings on lower leaves", "High ambient humidity"],
          "information_sufficiency": "sufficient"
        },
        "immediate_actions": [
          {
            "priority": "immediate",
            "action": "Prune and dispose of infected lower leaves below the lowest fruit cluster",
            "reason": "Reduces fungal spore splash to healthy upper canopy and improves airflow"
          },
          {
            "priority": "high",
            "action": "Switch irrigation timing to early morning hours only",
            "reason": "Allows leaf surface moisture to dry rapidly under daytime sunlight"
          }
        ],
        "irrigation_guidance": {
          "recommendation": "Continue drip irrigation; strictly avoid overhead foliage spraying.",
          "considerations": ["Ensure soil drains properly between watering sessions."]
        },
        "nutrient_guidance": {
          "recommendation": "Maintain balanced Potash and Calcium intake during flowering.",
          "considerations": ["Avoid excessive Nitrogen which promotes overly dense foliage."],
          "caution": "Conduct a formal leaf-tissue or soil test before adjusting dosage."
        },
        "pest_disease_risk": {
          "risk_level": "high",
          "possible_causes": ["Alternaria solani (Early Blight) fungal infection"],
          "recommended_observations": ["Check lower stem bases for dark sunken lesions"],
          "actions": ["Improve field sanitation and stake plants upright"],
          "caution": "Consult local agricultural extension officers for approved organic or chemical bio-fungicides."
        },
        "weather_environment": {
          "considerations": ["High humidity accelerates fungal spore germination."],
          "precautions": ["Increase plant-to-plant spacing in future plantings."]
        },
        "crop_care": [
          {
            "task": "Foliage inspection & staking support",
            "timing": "Daily",
            "reason": "Keep fruit off wet soil surface"
          }
        ],
        "action_plan": [
          {
            "timeframe": "Days 1-3",
            "actions": ["Complete lower leaf pruning", "Adjust drip schedule"]
          }
        ],
        "warnings": ["AI recommendations are for guidance only. Verify with local agricultural authorities."],
        "questions_for_farmer": ["Have fungicides been applied within the past 14 days?"],
        "confidence": {
          "level": "high",
          "explanation": "Complete input parameters provided including pH, humidity, and growth stage."
        }
      }'::jsonb
    )
    on conflict do nothing;
  end if;
end $$;
