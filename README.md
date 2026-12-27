# Book Library

Web Technologies 2 · Assignment 2
Zhabaikhan Ali · IT-2503

## Run locally

Use `npm ci` after extracting the ZIP. If Express is already installed in
this folder, run `npm start` directly. Open <http://localhost:3000>.
Use `npm run dev` to restart the server when the code changes.
Set the `PORT` environment variable to use another port.

## API

| Method | Path | Success |
| --- | --- | --- |
| GET | `/api/books` | 200 with a data array and pagination |
| GET | `/api/books/:id` | 200 with one book |
| POST | `/api/books` | 201 with the new book and its generated ID |
| PUT | `/api/books/:id` | 200 with the replaced book fields |
| PATCH | `/api/books/:id` | 200 with the partially updated book |
| DELETE | `/api/books/:id` | 204 with an empty body |

POST and PUT require `title`, `author`, `genre`, integer `pages` from 1 to
10,000, and boolean `available`. PATCH accepts one or more of those fields.
IDs are read-only. Creating a duplicate title and author, or editing a book
to match another book, returns 409. Previously saved copies can still be edited
and deleted.

For example, open
`/api/books?genre=fantasy&search=tolkien&sort=pages&order=desc&page=2&limit=2`.
Genre is an exact match. Search matches title or author without regard to case.
Sort fields are `title`, `author`, and `pages`. Pagination defaults to page 1
and 5 records per page. The maximum page size is 100.

## Project layout

- `server.js` starts the server and `app.js` configures Express.
- `routes/` maps HTTP paths to controllers.
- `controllers/` reads the request and sends a response.
- `services/` applies the book and query rules.
- `repositories/` reads and writes book and genre data in PostgreSQL.
- `middleware/` validates requests, logs them and formats errors.
- `public/` contains the dashboard.

Requests are logged to the terminal and `logs/requests.log`. The same
request ID appears in error responses and the log.
