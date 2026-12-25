const express = require('express');
const songsController = require('../controllers/songs.controller');
const validate = require('../middleware/validate');

const router = express.Router();

router.route('/')
  .get(songsController.listSongs)
  .post(validate({ partial: false }), songsController.createSong)
  .all((req, res) => {
    res.set('Allow', 'GET, POST');
    res.status(405).json({ error: { status: 405, message: 'Method not allowed' } });
  });

router.route('/:id')
  .get(songsController.getSong)
  .put(validate({ partial: false }), songsController.replaceSong)
  .patch(validate({ partial: true }), songsController.updateSong)
  .delete(songsController.deleteSong)
  .all((req, res) => {
    res.set('Allow', 'GET, PUT, PATCH, DELETE');
    res.status(405).json({ error: { status: 405, message: 'Method not allowed' } });
  });

module.exports = router;
