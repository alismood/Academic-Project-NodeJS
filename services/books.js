import { randomUUID } from 'node:crypto';
import { getAll, changeBooks, findById, findBooks, createBook, removeBook, saveBook } from '../repositories/books.js';
import { AppError } from '../app-error.js';
import { findGenreId } from '../repositories/genre.js';
import { bookIssues } from '../validation/bookFields.js';

//––––––––––––––––––––– listBooks()–––––-function
export async function listBooks(query) {
    const { genre, search, sort, order, page = '1', limit = '5' } = query;
    const pageNumber = Number(page);
    const pageSize = Number(limit);
    
    const books = await findBooks(genre?.trim() || '', search?.trim() || ''); 


    if (sort || order) {
        const field = sort || 'title';
        const direction = order === 'desc' ? -1 : 1;
        books.sort((a, b) => {
            const comparison = field === 'pages' ? a.pages - b.pages : a[field].localeCompare(b[field]);
            return comparison * direction;
        });
    }

    const start = (pageNumber - 1) * pageSize; // ––– Pagination –––
    return {
        data: books.slice(start, start + pageSize),
        pagination: {
            page: pageNumber,
            limit: pageSize,
            totalItems: books.length,
            totalPages: Math.ceil(books.length / pageSize)
        }
    };
}

function findBook(books, id) {
    const index = books.findIndex(book => String(book.id) === id);
    if (index === -1) throw new AppError(404, `Book with ID ${id} does not exist.`);
    return index;
}

function sameBook(first, second) {
    return first.title.toLowerCase() === second.title.toLowerCase() &&
        first.author.toLowerCase() === second.author.toLowerCase();
}

function checkDuplicate(books, book) {
    if (books.some(existing => sameBook(existing, book))) {
        throw new AppError(409, 'A book with this title and author already exists.');
    }
}


//––––––– getBook(id) - uses findById(bookId) funtion from repositories to find book with SQL –––––
export async function getBook(id) { 
    if (!/^-?\d+$/.test(id)) { // check optional minus sign, and wether it's intager or not
        throw new AppError(400, 'Book ID must be an intager');
    }

    const bookId = Number(id); // Number(id) - conver URL number into number
    const book = await findById(bookId); // Use SQL to fund book and return converted version

    if (!book) { // another error handle thing
        throw new AppError(404, `Book with ID ${id} does not exist`);
    }

    return book
}


//–––––––––Thre main functions addBook(), updateBook(), deleteBook()
export async function addBook(data) { // –––– Ass.3 changed version –––– sends sql query to create a book ––– 
    const book = await createBook(data);

    if (!book) {
        throw new AppError(400, 'Genre does not exist');
    }

    return book
}

// export function updateBook(id, data, partial) {
//     return changeBooks(books => {
//         const index = findBook(books, id);
//         const current = books[index];
//         const updated = partial ? { ...current, ...data } : { id: current.id, ...data };
//         const details = bookIssues(updated);
//         if (details.length) throw new AppError(400, 'Check the book fields.', details);
//         if (!sameBook(current, updated)) checkDuplicate(books, updated);

//         books[index] = updated;
//         return updated;
//     });
// }
export async function updateBook(id, data) { // update book for PATCH
    const bookId = Number(id);

    if (id.trim() === '' || !Number.isInteger(bookId)) {
        throw new AppError(400, 'Book ID must be an integer.');
    }

    let genreId = null;

    if (data.genreId !== undefined || data.genre !== undefined) {
        genreId = await findGenreId(data.genre, data.genreId);

        if (genreId === null) {
            throw new AppError(400, 'Genre does not exist.');
        }
    } // ^ Pre check

    const book = await saveBook(bookId, data, genreId); // main part of the function

    if (!book) { // after check
        throw new AppError(404, `Book with ID ${id} does not exist.`);
    }

    return book;
}

export async function deleteBook(id) { // Ass.3 - removes book with sql querry
    const bookId = Number(id);

    if (id.trim() === '' || !Number.isInteger(bookId)) {
        throw new AppError(400, 'Book ID must be an integer.'); // pre-Check
    }

    const deleted = await removeBook(bookId); // Main part

    if (!deleted) {
        throw new AppError(404, `Book with ID ${id} does not exist.`); // after-check
    }
}
