const notesService = require('../services/notes.service');
const { sendSuccess } = require('../utils/response');

function createNote(req, res) {
  const note = notesService.createNote(req.params.id, req.body.text);
  return sendSuccess(res, note, null, 201);
}

function updateNote(req, res) {
  const note = notesService.updateNote(req.params.id, req.params.noteId, req.body.text);
  return sendSuccess(res, note);
}

function deleteNote(req, res) {
  const note = notesService.deleteNote(req.params.id, req.params.noteId);
  return sendSuccess(res, note);
}

module.exports = { createNote, updateNote, deleteNote };
