import {readFile, writeFile, link, rename, unlink} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';

const booksFile = new URL('../data/books.json', import.meta.url);
let pendingSave = Promise.resolve();


//––––––––––––––––getAll()–––––––––––––––––

export async function getAll() {
    try {
    const text  = await readFile(booksFile, 'utf8');
    const books = JSON.parse(text);
    return books;
} catch (error) {
    if (error.code === 'ENOENT') {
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
throw error
}
} 

//–––––––––––––getById()–––––––––––––––––
export async function getById(id) {
    const books = await getAll();
    const book = books.find(book => book.id == id);

    return book
}

//––––––––Create() function ––––––––––––
export async function create(data) {
    const save = pendingSave.then(() => saveBook(data));
    pendingSave = save.catch(() => {});
    return save;
}

async function saveBook(data) {
    const books = await getAll();

    const information = data;

    const book = {
        ... information,
        id: randomUUID()
    }

    books.push(book);

    let text = JSON.stringify(books, null, 2);

    const temporaryFile = new URL(`../data/books-${book.id}.tmp`, import.meta.url);
    try {
        await writeFile(temporaryFile, text, 'utf8');
        await rename(temporaryFile, booksFile);
    } catch (error) {
        await unlink(temporaryFile).catch(() => {});
        throw error;
    }
    console.log("Book was created successfuly");
    return book;
}
