import { readFile, writeFile, link, rename, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';
import { pool } from '../config/db.js'


//–––––– Assignment 3 –––––––––––

export async function findById(id) { // return qerry result with specified ID.
    const { rows } = await pool.query(
        `SELECT b.id, b.title, b.author, b.pages, b.available, g.name AS genre
        FROM books AS b
        JOIN genres AS g ON g.id = b.genre_id
        WHERE b.id = $1;`,
        [id]
    );

    return rows[0] ?? null;
}

  

// –––– Assignment 2 functions: getAll(), changeBooks(), saveBooks() –––––––
const booksFile = new URL('../data/books.json', import.meta.url);
let pendingSave = Promise.resolve();

// –––––––– get All ––––––––––– получаешь все данные с json файла и возвращает эррей данных
export async function getAll() {
    try {
        const text = await readFile(booksFile, 'utf8');
        const books = JSON.parse(text);
        if (!Array.isArray(books)) throw new Error('The books file must contain an array.');
        return books;
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;

        const temporaryFile = new URL(`../data/books-${randomUUID()}.tmp`, import.meta.url);
        try {
            await writeFile(temporaryFile, '[]', 'utf8');
            await link(temporaryFile, booksFile);
        } catch (error) {
            if (error.code === 'EEXIST') return getAll();
            throw error;
        } finally {
            await unlink(temporaryFile).catch(() => {});
        }
        return [];
    }
}

export function changeBooks(change) {
    // Queue the entire read, change and save so requests cannot overwrite each other.
    const save = pendingSave.then(async () => {
        const books = await getAll();
        const result = change(books);
        await saveBooks(books);
        return result;
    });
    pendingSave = save.catch(() => {});
    return save;
}

async function saveBooks(books) {
    const temporaryFile = new URL(`../data/books-${randomUUID()}.tmp`, import.meta.url);
    try {
        await writeFile(temporaryFile, JSON.stringify(books, null, 2) + '\n', 'utf8');
        await rename(temporaryFile, booksFile);
    } finally {
        await unlink(temporaryFile).catch(() => {});
    }
}
