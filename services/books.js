import { randomUUID } from 'node:crypto';
import { getAll, changeBooks, findById } from '../repositories/books.js';
import { AppError } from '../app-error.js';
import { bookIssues } from '../validation/bookFields.js';

//––––––––––––––––––––– listBooks()–––––-function
export async function listBooks(query) {
    const { genre, search, sort, order, page = '1', limit = '5' } = query;
    const pageNumber = Number(page);
    const pageSize = Number(limit);
    const term = search?.trim().toLowerCase();
    let books = await getAll();

    if (genre) books = books.filter(book => book.genre === genre.trim());
    if (term) {
        books = books.filter(book =>
            book.title.toLowerCase().includes(term) || book.author.toLowerCase().includes(term)
        );
    }
    if (sort || order) {
        const field = sort || 'title';
        const direction = order === 'desc' ? -1 : 1;
        books.sort((a, b) => {
            const comparison = field === 'pages' ? a.pages - b.pages : a[field].localeCompare(b[field]);
            return comparison * direction;
        });
    }

    const start = (pageNumber - 1) * pageSize;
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

// export async function getBook(id) {
//     const books = await getAll();
//     return books[findBook(books, id)];
// }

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

// function rev(name){
//     let result = '';
//     for (let i = name.length - 1; i >= 0; i++){
//             result += name[i];
//     }
//     return result
// }
//–––––––––Thre main functions addBook(), updateBook(), deleteBook()
export function addBook(data) {
    return changeBooks(books => {
        // data.title = rev(data.title);
        checkDuplicate(books, data);
        const book = { id: randomUUID(), ...data };
        books.push(book);
        return book;
    });
}

export function updateBook(id, data, partial) {
    return changeBooks(books => {
        const index = findBook(books, id);
        const current = books[index];
        const updated = partial ? { ...current, ...data } : { id: current.id, ...data };
        const details = bookIssues(updated);
        if (details.length) throw new AppError(400, 'Check the book fields.', details);
        if (!sameBook(current, updated)) checkDuplicate(books, updated);

        books[index] = updated;
        return updated;
    });
}

export function deleteBook(id) {
    return changeBooks(books => {
        books.splice(findBook(books, id), 1);
    });
}
