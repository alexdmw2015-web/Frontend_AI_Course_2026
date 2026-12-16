function formatProperty(property, { includeNotes = false } = {}) {
  const notes = property.notes || [];

  if (includeNotes) {
    return {
      ...property,
      notes,
      notesCount: notes.length,
    };
  }

  const { notes: _notes, ...rest } = property;
  return {
    ...rest,
    notesCount: notes.length,
  };
}

module.exports = { formatProperty };
