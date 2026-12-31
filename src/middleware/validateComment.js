
const commentsModel = require('../models/comments.model');

function validateComment(req, res, next) {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
        return res.status(400).json({
            error: {
                status: 400,
                message: 'Request body must be a JSON object'
            }
        });
    }

    const errors = commentsModel.validateComment(req.body);

    if (errors.length > 0) {
        return res.status(400).json({
            error: {
                status: 400,
                message: 'Validation failed',
                details: errors
            }
        });
    }

    next();
}

module.exports = validateComment;
