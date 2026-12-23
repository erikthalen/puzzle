import { findPicture, type Picture } from '../pictures.ts'

const STORAGE_KEY = 'puzzle:saved-picture'

export function getSavedPicture(): Picture {
  try {
    return findPicture(localStorage.getItem(STORAGE_KEY))
  } catch (error) {
    console.warn('Could not find the saved picture', error)
    return findPicture(null)
  }
}

export function savePicture(picture: Picture): void {
  try {
    localStorage.setItem(STORAGE_KEY, picture.id)
  } catch (error) {
    console.warn('Could not save the picture', error)
  }
}
