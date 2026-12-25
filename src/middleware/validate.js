const songsModel = require('../models/songs.model');

function validate({ partial }) {
  return (req, res, next) => {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      return res.status(400).json({
        error: { status: 400, message: 'Validation failed', details: ['Request body must be a JSON object'] }
      });
    }
    const details = songsModel.validateSong(req.body, { partial });
    if (details.length > 0) {
      return res.status(400).json({ error: { status: 400, message: 'Validation failed', details } });
    }
    return next();
  };
}

module.exports = validate;
