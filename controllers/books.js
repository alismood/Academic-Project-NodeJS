import * as books from '../services/books.js';

export async function list(req, res) {
    res.json(await books.listBooks(req.query));
}

export async function get(req, res) {
    res.json(await books.getBook(req.params.id));
}

export async function create(req, res) {
    const book = await books.addBook(req.body);
    res.status(201).location(`/api/books/${book.id}`).json(book);
}

export async function update(req, res) {
    const book = await books.updateBook(req.params.id, req.body, req.method === 'PATCH');
    res.json(book);
}

export async function remove(req, res) {
    await books.deleteBook(req.params.id);
    res.status(204).end();
}
