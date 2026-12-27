BEGIN;

INSERT INTO genres (name)
VALUES
    ('dystopian'),
    ('fantasy'),
    ('mystery'),
    ('romance'),
    ('science fiction');

INSERT INTO books (title, author, pages, available, genre_id)
SELECT seed.title, seed.author, seed.pages, seed.available,
       (SELECT id FROM genres WHERE name = seed.genre)
FROM (VALUES
    ('The Hobbit', 'J. R. R. Tolkien', 310, TRUE, 'fantasy'),
    ('Dune', 'Frank Herbert', 412, TRUE, 'science fiction'),
    ('1984', 'George Orwell', 328, FALSE, 'dystopian'),
    ('Fahrenheit 451', 'Ray Bradbury', 194, TRUE, 'dystopian'),
    ('Pride and Prejudice', 'Jane Austen', 432, FALSE, 'romance'),
    ('The Fellowship of the Ring', 'J. R. R. Tolkien', 423, TRUE, 'fantasy'),
    ('The Martian', 'Andy Weir', 369, TRUE, 'science fiction'),
    ('Murder on the Orient Express', 'Agatha Christie', 256, FALSE, 'mystery'),
    ('The Two Towers', 'J. R. R. Tolkien', 352, FALSE, 'fantasy'),
    ('The Return of the King', 'J. R. R. Tolkien', 416, TRUE, 'fantasy'),
    ('A Wizard of Earthsea', 'Ursula K. Le Guin', 183, TRUE, 'fantasy'),
    ('The Tombs of Atuan', 'Ursula K. Le Guin', 163, FALSE, 'fantasy'),
    ('The Left Hand of Darkness', 'Ursula K. Le Guin', 304, TRUE, 'science fiction'),
    ('Project Hail Mary', 'Andy Weir', 496, TRUE, 'science fiction'),
    ('The Murder of Roger Ackroyd', 'Agatha Christie', 288, TRUE, 'mystery'),
    ('Death on the Nile', 'Agatha Christie', 352, FALSE, 'mystery'),
    ('And Then There Were None', 'Agatha Christie', 264, TRUE, 'mystery'),
    ('The Hound of the Baskervilles', 'Arthur Conan Doyle', 256, TRUE, 'mystery'),
    ('The Handmaid''s Tale', 'Margaret Atwood', 311, TRUE, 'dystopian'),
    ('Persuasion', 'Jane Austen', 272, FALSE, 'romance')
) AS seed(title, author, pages, available, genre);

COMMIT;
