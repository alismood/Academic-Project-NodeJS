import {readFile, writeFile} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import { write } from 'node:fs';

const booksFile = new URL('../data/books.json', import.meta.url);


//––––––––––––––––getAll()–––––––––––––––––

export async function getAll() {
    try {
    const text  = await readFile(booksFile, 'utf8');
    const books = JSON.parse(text);
    return books;
} catch (error) {
    if (error.code === 'ENOENT') {
        await writeFile(booksFile, '[]', 'utf8');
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
    const books = await getAll();

    const information = data;

    const book = {
        ... information,
        id: randomUUID()
    }

    books.push(book);

    let text = JSON.stringify(books, null, 2);

    await writeFile(booksFile, text, 'utf8');
    console.log("Book was created successfuly");
    return book;
}