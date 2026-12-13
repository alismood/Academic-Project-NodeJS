# Book Library

**Backend Assignment 1**

- **Student:** Zhabaikhan Ali
- **Group:** IT-2503

The Book Library is a Node.js server and a browser page for viewing, filtering, and adding books. Book records are stored in `data/books.json`. The server uses built-in Node.js modules.

## Run the project

```sh
npm start
```

Open `http://localhost:3000/`. Use `npm run dev` to restart the server automatically when its source files change. Set the `PORT` environment variable to run on another port.

## Part 1. Setup, modules, and storage

1. The project was initialized with `npm init -y`. The final `package.json` sets `"type": "module"` for `import` and `export` and defines the `start` and `dev` scripts.
2. `server.js` starts the server. `modules/router.js` handles routes, `modules/storage.js` handles books, and `modules/logger.js` records completed requests.
3. `getAll()` reads and parses the JSON array. `getById()` finds one record. `create()` generates a UUID, saves the updated array, and returns the new book. A missing data file starts as an empty array. Invalid JSON is passed up to the server error handler.

![Project folders and npm initialization](docs/screenshots/project-setup.png)

## Part 2. HTTP server, routes, and browser page

| Method | Path | Result |
| --- | --- | --- |
| GET | `/` | Book Library page |
| GET | `/style.css`, `/app.js` | Stylesheet and browser script |
| GET | `/api/books` | All books |
| GET | `/api/books?genre=fantasy` | Books with that genre (exact match) |
| GET | `/api/books/8` | One book by ID, or `404` |
| POST | `/api/books` | Saves a valid book and returns it with `201 Created` |

The POST route parses the JSON body and requires a title, author, and genre as nonempty strings, a positive integer for `pages`, and a boolean for `available`. The server supplies the ID. The browser uses `fetch()` to load books and submit the form, displays validation errors from the API, and refreshes the list after a successful submission without reloading the page. Clearing the genre field and clicking **Filter** shows all books again.

The browser response below shows a book returned by ID.

![Single book JSON response in the browser](docs/screenshots/book-by-id.png)

The Postman response below shows `201 Created` with a server-generated ID.

![Postman showing a successful POST and generated ID](docs/screenshots/post-created.png)

## Part 3. Logging and error handling

Each completed request is printed to the terminal and appended to `logs/requests.log` with its time, method, URL, status, and duration. The `logs` folder is created on the first request when needed.

| Request or condition | Expected result |
| --- | --- |
| POST with malformed JSON | `400` with an invalid JSON message |
| POST with a missing author | `400` with a message about the author |
| GET `/api/books/unknown` | `404` with a JSON error |
| DELETE `/api/books` | `405` with `Allow: GET, POST` |
| GET `/api/unknown` | `404` with a JSON error |
| GET `/unknown` | `404` with an HTML page |
| GET `/api/books` when the storage file has invalid JSON | `500` with a generic JSON error. The details are printed in the terminal. |

The finished page was checked in a browser by filtering by genre, submitting a blank title, and adding a valid book without a page reload. The API and log were checked against a temporary copy of the project, including saving multiple books at once and recovering from a missing data file.

## Reflection

Two issues during development were resolving the book file path and sending response headers. `new URL('../data/books.json', import.meta.url)` anchors the path to `storage.js`, so the file can be found when Node starts from another directory. The router reads the method and URL from `req`, then uses `res.writeHead()` and `res.end()` to send the response. `JSON.parse()` turns file or request text into data, and `JSON.stringify()` prepares data for storage or an HTTP response.
