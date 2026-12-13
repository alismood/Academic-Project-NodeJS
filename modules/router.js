import { notEqual } from 'node:assert';
import { getAll, getById, create } from './storage.js';
import { writeFile, readFile } from 'node:fs/promises';

const indexFile = new URL('../public/index.html', import.meta.url); // HTML file in public
const styleFile = new URL('../public/style.css', import.meta.url); // CSS file in public
const appFile = new URL('../public/app.js', import.meta.url); // JS file in public
//–––––––––––––Routing and handling requests–––––––––––––––––––//
export async function handleRequest(req, res) {

    const url = new URL(req.url, 'http://localhost');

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
        const parts = url.pathname.split('/');

        if (parts.length === 4 && parts[3] !== '') {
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
        for await (const chunk of req) {
            body += chunk.toString('utf8');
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
        const newBook = await create(data);

        res.writeHead(201, {'Content-type': 'application/json'});
        res.end(JSON.stringify(newBook));
        return;
        

    }

    res.writeHead(404, {'Content-type': 'application/json'}); // If nothing found, give error
    res.end(JSON.stringify({error: 'Not found'}));
}


