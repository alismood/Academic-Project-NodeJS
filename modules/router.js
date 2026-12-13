import { getAll, getById, create } from './storage.js';
import { readFile } from 'node:fs/promises';

const indexFile = new URL('../public/index.html', import.meta.url); // HTML file in public
const styleFile = new URL('../public/style.css', import.meta.url); // CSS file in public
const appFile = new URL('../public/app.js', import.meta.url); // JS file in public
//–––––––––––––Routing and handling requests–––––––––––––––––––//
export async function handleRequest(req, res) {

    const url = new URL(req.url, 'http://localhost');
    const parts = url.pathname.split('/');
    const isBookPath = url.pathname.startsWith('/api/books/') && parts.length === 4 && parts[3] !== '';

    if (req.method === 'GET' && url.pathname === '/api/books') { // All-books, fileter by genre part

        const books = await getAll();
        const genre = url.searchParams.get('genre')
        
        if (genre !== null) {
            const books_fin = books.filter(book => book.genre === genre);
            res.writeHead(200, {'Content-type': 'application/json'});
            res.end(JSON.stringify(books_fin));
            return;
        }
        
        res.writeHead(200, {'Content-type': 'application/json'});
        res.end(JSON.stringify(books));
        return;
    } else if (req.method === 'GET' && url.pathname.startsWith('/api/books/')) { //Search by id part

        if (isBookPath) {
            const book = await getById(parts[3]);

            if (!book) {
                res.writeHead(404, {'Content-type': 'application/json'});
                res.end(JSON.stringify({error: `Book with id: ${parts[3]} not found`}));
                return;
            }

            res.writeHead(200, {'Content-type': 'application/json'});
            res.end(JSON.stringify(book));
            return;
        }
        
    }
                        //––––Browser level JS, HTML, CSS files––––––//
    if (req.method === 'GET' && url.pathname === '/app.js') { //Send the server app.js file to work on browser level
        const appJs = await readFile(appFile, 'utf8');
        res.writeHead(200, {'Content-type': 'text/javascript; charset=utf-8'});
        res.end(appJs);
        return;
    }

    if (req.method === 'GET' && url.pathname === '/') { // HTML file loading to the server
        const indexHtml = await readFile(indexFile, 'utf8');
        res.writeHead(200, {'Content-type': 'text/html; charset=utf-8'});
        res.end(indexHtml);
        return;
    }
    if (req.method === 'GET' && url.pathname === '/style.css') { // CSS file loading to the server
        const styleCss = await readFile(styleFile, 'utf-8');
        res.writeHead(200, {'Content-type': 'text/css; charset=utf-8'});
        res.end(styleCss);
        return;
    }

                    //–––––POST request - sending new book for the database–––//
    if (req.method === 'POST' && url.pathname === '/api/books') {
        let body = '';
        req.setEncoding('utf8');
        for await (const chunk of req) {
            body += chunk;
        }

        let data;
        try {
            data = JSON.parse(body);
        } catch (error) {
            res.writeHead(400, {'Content-type': 'application/json'});
            res.end(JSON.stringify({error: 'Invalid JSON'}));
            return;
        }
        if (data === null || typeof data !== 'object' || Array.isArray(data)) { // Invalid JSON check
            res.writeHead(400, {'Content-type': 'application/json'});
            res.end(JSON.stringify({error: 'Invalid data of book object'}));
            return;
        }
        if (typeof data.title !== 'string' || data.title.trim() === '') { // Empty fields of JSON check
            res.writeHead(400, {'Content-type': 'application/json'});
            res.end(JSON.stringify({error: 'Title must be non empty string'}));
            return;
        }
        if (typeof data.author !== 'string' || data.author.trim() === '') {
            res.writeHead(400, {'Content-type': 'application/json'});
            res.end(JSON.stringify({error: 'Author must be non empty string'}));
            return;
        }
        if (typeof data.genre !== 'string' || data.genre.trim() === '') {
            res.writeHead(400, {'Content-type': 'application/json'});
            res.end(JSON.stringify({error: 'Genre must be non empty string'}));
            return;
        }
        if (!Number.isInteger(data.pages) || data.pages <= 0) {
            res.writeHead(400, {'Content-type': 'application/json'});
            res.end(JSON.stringify({error: 'Pages must be a positive integer'}));
            return;
        }
        if (typeof data.available !== 'boolean') {
            res.writeHead(400, {'Content-type': 'application/json'});
            res.end(JSON.stringify({error: 'Available must be true or false'}));
            return;
        }
        const newBook = await create({
            title: data.title.trim(),
            author: data.author.trim(),
            genre: data.genre.trim(),
            pages: data.pages,
            available: data.available
        });

        res.writeHead(201, {'Content-type': 'application/json'});
        res.end(JSON.stringify(newBook));
        return;
        

    }

    if (url.pathname === '/api/books' || isBookPath) {
        res.writeHead(405, {
            'Content-type': 'application/json',
            Allow: isBookPath ? 'GET' : 'GET, POST'
        });
        res.end(JSON.stringify({error: 'Method not allowed'}));
        return;
    }

    if (url.pathname.startsWith('/api')) {
        res.writeHead(404, {'Content-type': 'application/json'}); // If nothing found, give error
        res.end(JSON.stringify({error: 'Not found'}));
        return;
    }

    res.writeHead(404, {'Content-type': 'text/html; charset=utf-8'});
    res.end('<!doctype html><html lang="en"><title>Not found</title><h1>Page not found</h1><a href="/">Back to the library</a></html>');
}


