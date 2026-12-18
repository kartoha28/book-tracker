export interface Author {
  /** Open Library Author ID, e.g. 'OL23919A' */
  id: string
  name: string
  birthDate: string | null
  deathDate: string | null
  bio: string | null
  photoUrl: string | null
  wikipediaUrl: string | null
}