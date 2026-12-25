import { randomBetween, randomInt, randomItem } from './random.js'

// Each function creates a random pattern: a test telling whether the chunk at
// (x, y) should be unloaded.

function craters(size) {
  const holes = Array.from({ length: randomBetween(1, 4) }, () => ({
    x: randomInt(size),
    y: randomInt(size),
    radius: randomBetween(3, 8),
  }))
  return (x, y) => holes.some((hole) => Math.hypot(x - hole.x, y - hole.y) < hole.radius)
}

function ring(size) {
  const middle = (size - 1) / 2
  const inner = randomBetween(3, 9)
  const outer = inner + randomBetween(3, 6)
  return (x, y) => {
    const distance = Math.hypot(x - middle, y - middle)
    return distance >= inner && distance < outer
  }
}

function stripes() {
  const width = randomBetween(2, 5)
  const position = randomItem([(x) => x, (x, y) => y, (x, y) => x + y])
  return (x, y) => Math.floor(position(x, y) / width) % 2 === 0
}

function checkerboard() {
  const width = randomBetween(3, 6)
  return (x, y) => (Math.floor(x / width) + Math.floor(y / width)) % 2 === 0
}

function scattered() {
  const density = randomBetween(20, 60) / 100
  return () => Math.random() < density
}

export const UNLOAD_PATTERNS = [craters, ring, stripes, checkerboard, scattered]
