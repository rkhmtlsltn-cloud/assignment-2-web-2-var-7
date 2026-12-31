
const express = require('express');
const commentsController = require('../controllers/comments.controller');
const validateComment = require('../middleware/validateComment');

const router = express.Router({ mergeParams: true });

router.route('/')
    .get(commentsController.listComments)
    .post(validateComment, commentsController.createComment)
    .all((req, res) => {
        res.set('Allow', 'GET, POST');
        res.status(405).json({
            error: { status: 405, message: 'Method not allowed' }
        });
    });

router.route('/:commentId')
    .delete(commentsController.deleteComment)
    .all((req, res) => {
        res.set('Allow', 'DELETE');
        res.status(405).json({
            error: { status: 405, message: 'Method not allowed' }
        });
    });

module.exports = router;
