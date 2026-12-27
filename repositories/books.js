import { pool } from '../config/db.js'


//–––––– Assignment 3 –––––––––––

export async function findById(id) { // return qerry result with specified ID.
    const { rows } = await pool.query(
        `SELECT b.id, b.title, b.author, b.pages, b.available, b.genre_id AS "genreId", g.name AS genre
        FROM books AS b
        JOIN genres AS g ON g.id = b.genre_id
        WHERE b.id = $1;`,
        [id]
    );

    return rows[0] ?? null;
}

    export async function findBooks(genre, search) { // search and return books by genre
        const { rows } = await pool.query(
            `SELECT b.id, b.title, b.author, b.pages, b.available, b.genre_id AS "genreId", g.name AS genre
            FROM books AS b
            JOIN genres AS g ON g.id = b.genre_id
            WHERE ($1 = '' OR g.name = $1)
            AND (
                $2 = ''
                OR strpos(lower(b.title), lower($2)) > 0
                OR strpos(lower(b.author), lower($2)) > 0
            )
            ORDER BY b.id`,
            [genre,search] // "strpos" returns a number greater than zero when the text is found.
        )
        return rows;
    }

export async function createBook(book) {
    const result = await pool.query(
        `INSERT INTO books (title, author, pages, available, genre_id)
         SELECT $1, $2, $3, $4, id
         FROM genres
         WHERE id = $5 OR ($5 IS NULL AND name = $6)
         RETURNING id, title, author, pages, available,
                   genre_id AS "genreId",
                   (SELECT name FROM genres WHERE id = books.genre_id) AS genre`,
        [book.title, book.author, book.pages, book.available, book.genreId, book.genre]
    );

    return result.rows[0] ?? null;
}

export async function removeBook(id){ // Deleting book with sql query
    const result = await pool.query(`DELETE FROM books WHERE id = $1`, [id]);
    return result.rowCount === 1

}

export async function saveBook(id, book, genreId) { // Save book with sql query
    const result = await pool.query(
        `UPDATE books AS b
         SET title = COALESCE($2, b.title),
             author = COALESCE($3, b.author),
             pages = COALESCE($4, b.pages),
             available = COALESCE($5, b.available),
             genre_id = COALESCE($6, b.genre_id)
         WHERE b.id = $1
         RETURNING b.id, b.title, b.author, b.pages, b.available,
                   b.genre_id AS "genreId",
                   (SELECT name FROM genres WHERE id = b.genre_id) AS genre`,
        [id, book.title, book.author, book.pages, book.available, genreId]
    );

    return result.rows[0] ?? null;
}





// –––– Assignment 2 functions: getAll(), changeBooks(), saveBooks() –––––––
// –––––––– get All ––––––––––– получаешь все данные с json файла и возвращает эррей данных
    // Queue the entire read, change and save so requests cannot overwrite each other.
