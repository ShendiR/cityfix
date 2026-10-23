SET client_encoding = 'UTF8';
CREATE TABLE users(
  id            INTEGER GENERATED ALWAYS AS
  IDENTITY PRIMARY KEY,
  full_name     TEXT NOT NULL,
  email         TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL DEFAULT 'citizen'
                CHECK (role IN ('citizen','staff','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
   
);
CREATE UNIQUE INDEX users_email_unique ON users (lower(email));

CREATE TABLE categories(
    id  INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    category_name TEXT UNIQUE NOT NULL
);
INSERT INTO categories (category_name) VALUES ('Gropa në rrugë');
INSERT INTO categories (category_name) VALUES ('Mbeturina');
INSERT INTO categories (category_name) VALUES ('Ndriqim i prishur');
INSERT INTO categories (category_name) VALUES ('Semafor me defekt');
INSERT INTO categories (category_name) VALUES ('Nuk di me shume');