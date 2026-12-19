-- CIVITAS relational + temporal core (SQLite).
-- Mirrors the Prisma models declared in prisma/schema.prisma.
-- Run: bun run tools/civitas/seed-relational.ts

PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS cv_regions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  admin_type TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cv_districts (
  id TEXT PRIMARY KEY,
  region_id TEXT NOT NULL REFERENCES cv_regions(id),
  name TEXT NOT NULL,
  division TEXT,
  pcode TEXT,
  area_km2 REAL,
  hq TEXT,
  pop2023 INTEGER,
  pop2017 INTEGER,
  pop1998 INTEGER,
  literacy REAL,
  winner2024 TEXT,
  source_ref TEXT
);
CREATE INDEX IF NOT EXISTS idx_cv_districts_region ON cv_districts(region_id);

CREATE TABLE IF NOT EXISTS cv_tehsils (
  id TEXT PRIMARY KEY,
  district_id TEXT NOT NULL REFERENCES cv_districts(id),
  name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cv_settlements (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  district_id TEXT REFERENCES cv_districts(id),
  lat REAL,
  lng REAL,
  population INTEGER,
  population_year TEXT,
  pop_confidence TEXT,
  coord_source TEXT
);
CREATE INDEX IF NOT EXISTS idx_cv_settlements_district ON cv_settlements(district_id);

CREATE TABLE IF NOT EXISTS cv_constituencies (
  id TEXT PRIMARY KEY,
  assembly TEXT NOT NULL,
  number TEXT NOT NULL,
  area_note TEXT,
  valid_from TEXT,
  valid_until TEXT
);

CREATE TABLE IF NOT EXISTS cv_parties (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  founded TEXT,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS cv_figures (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  province TEXT,
  profile_note TEXT,
  verified INTEGER DEFAULT 0
);

CREATE TABLE IF NOT EXISTS cv_affiliations (
  id TEXT PRIMARY KEY,
  figure_id TEXT NOT NULL REFERENCES cv_figures(id),
  party_id TEXT REFERENCES cv_parties(id),
  from_year TEXT,
  until_year TEXT
);

CREATE TABLE IF NOT EXISTS cv_positions (
  id TEXT PRIMARY KEY,
  figure_id TEXT NOT NULL REFERENCES cv_figures(id),
  office TEXT NOT NULL,
  scope TEXT,
  from_date TEXT,
  until_date TEXT
);

CREATE TABLE IF NOT EXISTS cv_government_tenures (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL,
  executive TEXT NOT NULL,
  party TEXT,
  from_date TEXT NOT NULL,
  until_date TEXT,
  status TEXT NOT NULL,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_elections (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL,
  name TEXT NOT NULL,
  date TEXT NOT NULL,
  turnout REAL,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_election_results (
  id TEXT PRIMARY KEY,
  election_id TEXT NOT NULL REFERENCES cv_elections(id),
  constituency_id TEXT REFERENCES cv_constituencies(id),
  party_id TEXT REFERENCES cv_parties(id),
  party_name TEXT NOT NULL,
  seats INTEGER,
  votes INTEGER,
  vote_share REAL
);
CREATE INDEX IF NOT EXISTS idx_cv_results_election ON cv_election_results(election_id);

CREATE TABLE IF NOT EXISTS cv_projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  department TEXT,
  district TEXT,
  approved_cost REAL,
  revised_cost REAL,
  expenditure REAL,
  status TEXT NOT NULL,
  lifecycle TEXT NOT NULL,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_project_finance (
  id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES cv_projects(id),
  fiscal_year TEXT NOT NULL,
  kind TEXT NOT NULL,
  amount_pkr REAL NOT NULL
);

CREATE TABLE IF NOT EXISTS cv_health_facilities (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  district TEXT,
  ownership TEXT,
  beds INTEGER,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_education_institutions (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  level TEXT NOT NULL,
  district TEXT,
  ownership TEXT,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_infrastructure_assets (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  district TEXT,
  status TEXT,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_population_stats (
  id TEXT PRIMARY KEY,
  geo_unit TEXT NOT NULL,
  indicator TEXT NOT NULL,
  value REAL,
  ref_year INTEGER NOT NULL,
  source_ref TEXT
);
CREATE INDEX IF NOT EXISTS idx_cv_popstats ON cv_population_stats(geo_unit, indicator, ref_year);

CREATE TABLE IF NOT EXISTS cv_employment_stats (
  id TEXT PRIMARY KEY,
  indicator TEXT NOT NULL,
  scope TEXT NOT NULL,
  value REAL,
  unit TEXT,
  year TEXT NOT NULL,
  source TEXT,
  grade TEXT
);

CREATE TABLE IF NOT EXISTS cv_crime_stats (
  id TEXT PRIMARY KEY,
  scope TEXT NOT NULL,
  year TEXT NOT NULL,
  indicator TEXT NOT NULL,
  value REAL,
  source TEXT,
  grade TEXT
);

CREATE TABLE IF NOT EXISTS cv_surveys (
  id TEXT PRIMARY KEY,
  org TEXT NOT NULL,
  title TEXT NOT NULL,
  date TEXT NOT NULL,
  sample_size INTEGER,
  margin_error TEXT,
  coverage TEXT,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_survey_results (
  id TEXT PRIMARY KEY,
  survey_id TEXT NOT NULL REFERENCES cv_surveys(id),
  question TEXT NOT NULL,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cv_sources (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  publisher TEXT NOT NULL,
  category TEXT,
  url TEXT,
  published_at TEXT,
  retrieved_at TEXT NOT NULL,
  grade TEXT NOT NULL,
  verification TEXT NOT NULL DEFAULT 'pending'
);

CREATE TABLE IF NOT EXISTS cv_claims (
  id TEXT PRIMARY KEY,
  text TEXT NOT NULL,
  status TEXT NOT NULL,
  source_ref TEXT
);

CREATE TABLE IF NOT EXISTS cv_missing_data (
  id TEXT PRIMARY KEY,
  entity TEXT NOT NULL,
  field TEXT NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open'
);

CREATE TABLE IF NOT EXISTS cv_data_versions (
  id TEXT PRIMARY KEY,
  entity TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  version INTEGER NOT NULL,
  changed_at TEXT NOT NULL,
  note TEXT
);
CREATE INDEX IF NOT EXISTS idx_cv_versions ON cv_data_versions(entity, entity_id);
