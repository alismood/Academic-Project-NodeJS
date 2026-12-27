import { readFile, writeFile, link, rename, unlink } from 'node:fs/promises';
import { randomUUID } from 'node:crypto';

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
