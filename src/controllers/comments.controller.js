
const commentsModel = require('../models/comments.model');
const songsModel = require('../models/songs.model');

async function listComments(req, res) {
    const song = await songsModel.findById(req.params.id);

    if (!song) {
        return res.status(404).json({
            error: { status: 404, message: 'Song not found' }
        });
    }

    const comments = await commentsModel.findAll(req.params.id);

    return res.status(200).json({
        count: comments.length,
        data: comments
    });
}

async function createComment(req, res) {
    const song = await songsModel.findById(req.params.id);

    if (!song) {
        return res.status(404).json({
            error: { status: 404, message: 'Song not found' }
        });
    }

    const comment = await commentsModel.create(req.params.id, req.body);

    return res.status(201).json({ data: comment });
}

async function deleteComment(req, res) {
    const song = await songsModel.findById(req.params.id);

    if (!song) {
        return res.status(404).json({
            error: { status: 404, message: 'Song not found' }
        });
    }

    const deleted = await commentsModel.remove(
        req.params.id,
        req.params.commentId
    );

    if (!deleted) {
        return res.status(404).json({
            error: { status: 404, message: 'Comment not found' }
        });
    }

    return res.status(204).end();
}

module.exports = {
    listComments,
    createComment,
    deleteComment
};
