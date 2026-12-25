import { randomItem } from './random.js'

const TILE_SIZE = 16
const SHADES = ['#2b2019', '#33261d', '#231a14', '#3a2b20', '#2e2620']

/** Creates a random dirt-like tile, so no game assets are needed. */
export function createDirtTile() {
  const canvas = document.createElement('canvas')
  canvas.width = TILE_SIZE
  canvas.height = TILE_SIZE

  const context = canvas.getContext('2d')
  for (let y = 0; y < TILE_SIZE; y++) {
    for (let x = 0; x < TILE_SIZE; x++) {
      context.fillStyle = randomItem(SHADES)
      context.fillRect(x, y, 1, 1)
    }
  }
  return canvas.toDataURL()
}
