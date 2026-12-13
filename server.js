// Part 1
import { logMessage } from './modules/logger.js';
import { getAll, getById, create} from './modules/storage.js';
import { handleRequest } from './modules/router.js';

//–––––––––––––Server part–––––––––––––––//

import http from 'node:http';

const port = process.env.PORT || 3000;

// –––Basic greeting callback–––
// const server = http.createServer((req, res) => {
//     res.end('Hello from my server');
// });

const server = http.createServer(handleRequest);

server.listen(port, () => {
    console.log(`Server running at ${port}`);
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