CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE INDEX IF NOT EXISTS item_search_idx ON "Item"
USING GIN (to_tsvector('simple', coalesce(title,'') || ' ' || coalesce("shortDescription",'') || ' ' || coalesce(notes,'')));
