export async function loadImage(url: string): Promise<ImageBitmap> {
  const imageElement = new Image()
  imageElement.src = url
  await imageElement.decode()

  return createImageBitmap(imageElement)
}
