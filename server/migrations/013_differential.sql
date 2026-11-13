-- The possible-conditions list shown to the doctor (decision support, never to the patient). `rules` is the knowledge-base list, `ai` the model's
-- checked suggestions (null when the model was off, failed or was refused, with the reason in ai_error), `items` the merged list the doctor sees.
CREATE TABLE differentials (
  encounter_id uuid PRIMARY KEY REFERENCES encounters (id) ON DELETE CASCADE,
  status       text NOT NULL CHECK (status IN ('pending', 'ready')),
  provider     text,
  model        text,
  kb_version   integer NOT NULL,
  rules        jsonb,
  ai           jsonb,
  ai_error     text,
  items        jsonb,
  note         text,
  input_hash   text NOT NULL,
  updated_at   timestamptz NOT NULL DEFAULT now()
);
