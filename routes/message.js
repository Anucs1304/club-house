const express = require('express');
const router = express.Router();
const messageController = require('../controllers/messageController');

router.get('/new', messageController.message_create_get);
router.post('/new', messageController.message_create_post);

router.post('/:id/delete', messageController.message_delete_post);

module.exports = router;
