import * as external from '../services/external.js';

export async function search(req, res) {
    res.json(await external.searchBooks(req.query.query));
}
//query pass