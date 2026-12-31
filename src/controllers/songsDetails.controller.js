const songsModel = require('../models/songs.model');
const itunesService = require('../services/itunes.service');

async function getSongDetails(req, res) {
    const song = await songsModel.findById(req.params.id);

    if (!song) {
        return res.status(404).json({
            error: {
                status: 404,
                message: 'Song not found'
            }
        });
    }

    try {
        const details = await itunesService.getSongDetails(
            song.title,
            song.artist
        );

        if (!details) {
            return res.status(404).json({
                error: {
                    status: 404,
                    message: 'Details not found in iTunes'
                }
            });
        }

        return res.status(200).json({ data: details });

    } catch (error) {
        if (error.name === 'AbortError') {
            return res.status(504).json({
                error: {
                    status: 504,
                    message: 'iTunes API timeout'
                }
            });
        }

        return res.status(502).json({
            error: {
                status: 502,
                message: 'iTunes API error'
            }
        });
    }
}

module.exports = { getSongDetails };