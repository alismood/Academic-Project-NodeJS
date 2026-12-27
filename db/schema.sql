BEGIN;

CREATE TABLE genres (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE
);

CREATE TABLE books (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    title TEXT NOT NULL,
    author TEXT NOT NULL,
    pages INTEGER NOT NULL CHECK (pages BETWEEN 1 AND 10000),
    available BOOLEAN NOT NULL,
    genre_id INTEGER NOT NULL REFERENCES genres(id) ON DELETE RESTRICT
);

-- Preserve the Assignment 2 rule that title and author match regardless of case.
CREATE UNIQUE INDEX books_title_author_unique
    ON books (LOWER(title), LOWER(author));

COMMIT;
