const express = require('express');
const songsRouter = require('./routes/songs.routes');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(requestId);
app.use(logger);
app.use(express.json());

app.route('/')
  .get((req, res) => {
    res.json({
      name: 'Rakhmetolla Sultan-Ali',
      group: 'SE-2534',
      variant: 7,
      resource: 'Songs',
      endpoints: [
    'GET /',
    'GET /api/songs',
    'GET /api/songs/:id',
    'POST /api/songs',
    'PUT /api/songs/:id',
    'PATCH /api/songs/:id',
    'DELETE /api/songs/:id',
    'GET /api/songs/:id/comments',
    'POST /api/songs/:id/comments',
    'DELETE /api/songs/:id/comments/:commentId',
    'GET /api/songs/:id/details'
]
    });
  })
  .all((req, res) => {
    res.set('Allow', 'GET');
    res.status(405).json({ error: { status: 405, message: 'Method not allowed' } });
  });

app.use('/api/songs', songsRouter);
app.use(notFound);
app.use(errorHandler);

module.exports = app;
