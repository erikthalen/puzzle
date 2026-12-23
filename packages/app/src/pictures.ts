export interface Picture {
  id: string
  title: string
  url: string
  previewUrl: string
}

export const pictures: Picture[] = [
  {
    id: 'map',
    title: 'World map',
    url: 'public/map-large.avif',
    previewUrl: 'public/previews/map.avif',
  },
  {
    id: 'proverbs',
    title: 'Netherlandish Proverbs',
    url: 'public/proverbs.avif',
    previewUrl: 'public/previews/proverbs.avif',
  },
  {
    id: 'childrens-games',
    title: 'Children’s Games',
    url: 'public/childrens-games.avif',
    previewUrl: 'public/previews/childrens-games.avif',
  },
  {
    id: 'tower-of-babel',
    title: 'The Tower of Babel',
    url: 'public/tower-of-babel.avif',
    previewUrl: 'public/previews/tower-of-babel.avif',
  },
  {
    id: 'rebel-angels',
    title: 'Fall of the Rebel Angels',
    url: 'public/rebel-angels.avif',
    previewUrl: 'public/previews/rebel-angels.avif',
  },
  {
    id: 'garden',
    title: 'Garden of Earthly Delights',
    url: 'public/garden.avif',
    previewUrl: 'public/previews/garden.avif',
  },
  {
    id: 'flowers',
    title: 'Flowers in a Wooden Vessel',
    url: 'public/flowers.avif',
    previewUrl: 'public/previews/flowers.avif',
  },
  {
    id: 'court-of-gayumars',
    title: 'The Court of Gayumars',
    url: 'public/court-of-gayumars.avif',
    previewUrl: 'public/previews/court-of-gayumars.avif',
  },
]

export const defaultPicture = pictures[0]

export function findPicture(id: string | null): Picture {
  return pictures.find((picture) => picture.id === id) ?? defaultPicture
}
