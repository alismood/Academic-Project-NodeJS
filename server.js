// Part 1
import { logRequest } from './modules/logger.js';
import { handleRequest } from './modules/router.js';

//–––––––––––––Server part–––––––––––––––//

import http from 'node:http';

const port = process.env.PORT || 3000;

// –––Basic greeting callback–––
// const server = http.createServer((req, res) => {
//     res.end('Hello from my server');
// });

const server = http.createServer(async (req, res) => {
    logRequest(req, res);

    try {
        await handleRequest(req, res);
    } catch (error) {
        console.error(error);
        if (res.destroyed || res.writableEnded) return;
        if (res.headersSent) {
            res.destroy();
            return;
        }
        res.writeHead(500, {'Content-type': 'application/json'});
        res.end(JSON.stringify({error: 'Internal Server Error'}));
    }
});

server.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});



// //–––––––––Function checking part–––––––––––––––//

// const books = await getAll(); // 3 functions
// const book = await getById('3');


// // console.log(books);
// // console.log(book);



// const data = {
//   title: 'Dune',
//   author: 'Frank Herbert',
//   genre: 'science fiction',
//   pages: 412,
//   available: true
// };

// await create(data);
