export interface Note {
  id: string
  bookId: string
  bookTitle: string
  content: string
  createdAt: string
  updatedAt: string
}

export interface CreateNoteInput {
  bookId: string
  bookTitle: string
  content: string
}

export interface UpdateNoteInput {
  content: string
}
