const { seedProperties } = require('../data/seed');

let properties = structuredClone(seedProperties);

function getAll() {
  return properties;
}

function findById(id) {
  return properties.find((p) => p.id === id);
}

function updateById(id, updates) {
  const index = properties.findIndex((p) => p.id === id);
  if (index === -1) return null;

  properties[index] = {
    ...properties[index],
    ...updates,
    lastUpdated: new Date().toISOString(),
  };

  return properties[index];
}

function addNote(propertyId, note) {
  const index = properties.findIndex((p) => p.id === propertyId);
  if (index === -1) return null;

  properties[index] = {
    ...properties[index],
    notes: [...properties[index].notes, note],
    lastUpdated: new Date().toISOString(),
  };

  return note;
}

function updateNote(propertyId, noteId, updates) {
  const index = properties.findIndex((p) => p.id === propertyId);
  if (index === -1) return null;

  const noteIndex = properties[index].notes.findIndex((n) => n.id === noteId);
  if (noteIndex === -1) return null;

  const updatedNote = {
    ...properties[index].notes[noteIndex],
    ...updates,
  };

  const notes = [...properties[index].notes];
  notes[noteIndex] = updatedNote;

  properties[index] = {
    ...properties[index],
    notes,
    lastUpdated: new Date().toISOString(),
  };

  return updatedNote;
}

function deleteNote(propertyId, noteId) {
  const index = properties.findIndex((p) => p.id === propertyId);
  if (index === -1) return null;

  const noteIndex = properties[index].notes.findIndex((n) => n.id === noteId);
  if (noteIndex === -1) return null;

  const [deletedNote] = properties[index].notes.splice(noteIndex, 1);
  properties[index].lastUpdated = new Date().toISOString();

  return deletedNote;
}

module.exports = { getAll, findById, updateById, addNote, updateNote, deleteNote };
