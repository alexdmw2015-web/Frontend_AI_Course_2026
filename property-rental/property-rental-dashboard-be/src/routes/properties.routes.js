const express = require('express');
const propertiesController = require('../controllers/properties.controller');
const notesController = require('../controllers/notes.controller');

const router = express.Router();

router.get('/', propertiesController.listProperties);
router.post('/:id/notes', notesController.createNote);
router.patch('/:id/notes/:noteId', notesController.updateNote);
router.delete('/:id/notes/:noteId', notesController.deleteNote);
router.patch('/:id/status', propertiesController.updateStatus);
router.get('/:id', propertiesController.getProperty);

module.exports = router;
