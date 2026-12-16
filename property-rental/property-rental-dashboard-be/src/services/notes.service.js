const propertyStore = require('../store/propertyStore');
const { HttpError } = require('../utils/httpError');
const { validateNoteText } = require('../middleware/validate');

function generateNoteId(propertyId) {
  return `note-${propertyId}-${Date.now()}`;
}

function createNote(propertyId, text) {
  const property = propertyStore.findById(propertyId);
  if (!property) {
    throw new HttpError(404, `Property with id "${propertyId}" not found`, 'NOT_FOUND');
  }

  const trimmedText = validateNoteText(text);
  const note = {
    id: generateNoteId(propertyId),
    text: trimmedText,
    createdAt: new Date().toISOString(),
  };

  propertyStore.addNote(propertyId, note);
  return note;
}

function updateNote(propertyId, noteId, text) {
  const property = propertyStore.findById(propertyId);
  if (!property) {
    throw new HttpError(404, `Property with id "${propertyId}" not found`, 'NOT_FOUND');
  }

  const trimmedText = validateNoteText(text);
  const updatedNote = propertyStore.updateNote(propertyId, noteId, { text: trimmedText });
  if (!updatedNote) {
    throw new HttpError(
      404,
      `Note with id "${noteId}" not found for property "${propertyId}"`,
      'NOT_FOUND'
    );
  }

  return updatedNote;
}

function deleteNote(propertyId, noteId) {
  const property = propertyStore.findById(propertyId);
  if (!property) {
    throw new HttpError(404, `Property with id "${propertyId}" not found`, 'NOT_FOUND');
  }

  const deletedNote = propertyStore.deleteNote(propertyId, noteId);
  if (!deletedNote) {
    throw new HttpError(
      404,
      `Note with id "${noteId}" not found for property "${propertyId}"`,
      'NOT_FOUND'
    );
  }

  return deletedNote;
}

module.exports = { createNote, updateNote, deleteNote };
