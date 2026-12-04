-- Заявки из формы «Познакомиться» на главной.
CREATE TABLE applications (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  created_at    TEXT NOT NULL DEFAULT (datetime('now')),
  name          TEXT NOT NULL,
  age           INTEGER NOT NULL,
  marital       TEXT NOT NULL,
  location      TEXT NOT NULL,
  education     TEXT,
  language      TEXT,
  height        INTEGER,
  habits        TEXT,
  character     TEXT,
  communication TEXT,
  contact       TEXT NOT NULL,
  message       TEXT,
  ip            TEXT,
  status        TEXT NOT NULL DEFAULT 'new'  -- new | seen
);
CREATE INDEX applications_created ON applications (created_at);
CREATE INDEX applications_ip ON applications (ip, created_at);
