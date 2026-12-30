-- Neon project "english-letters". Append-only, so devices can sync in any order.
CREATE TABLE answers (
  id uuid PRIMARY KEY,
  letter char(1) NOT NULL CHECK (letter IN ('a','b','d','g','n','e','t','i','p','h')),
  skill text NOT NULL CHECK (skill IN ('match','hear','write')),
  correct boolean NOT NULL,
  answered_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX answers_recent ON answers (letter, skill, answered_at DESC);

CREATE TABLE mock_tests (
  id uuid PRIMARY KEY,
  match_score smallint NOT NULL,
  hear_score smallint NOT NULL,
  write_score smallint NOT NULL,
  total smallint NOT NULL,
  finished_at timestamptz NOT NULL,
  received_at timestamptz NOT NULL DEFAULT now()
);

-- A reset hides everything received before it. Nothing is deleted, so a reset by mistake
-- can be undone by removing its row.
CREATE TABLE resets (
  id uuid PRIMARY KEY,
  part text NOT NULL CHECK (part IN ('match','hear','write','test')),
  reset_at timestamptz NOT NULL DEFAULT now()
);
