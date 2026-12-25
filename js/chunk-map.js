import { randomBetween, randomInt, randomItem, shuffleForever } from './random.js'
import { UNLOAD_PATTERNS } from './unload-patterns.js'

const SIZE = 33 // chunks per side
const MIDDLE = Math.floor(SIZE / 2)
const UPDATES_PER_TICK = 160
const TURN_CHANCE = 0.1
const NEXT_EVENT_THRESHOLD = 0.9 // share of loaded chunks needed for a new event

// One colour per generation stage, from empty to fully loaded.
const STAGE_COLORS = [
  '#000000', '#545454', '#999999', '#5f6191', '#80b252', '#d1d1d1', '#726809',
  '#6d665c', '#303572', '#21c600', '#ffe0a0', '#f26060', '#ffffff',
]
const LOADED = STAGE_COLORS.length - 1

const NEIGHBOURS = [[-1, 0], [1, 0], [0, -1], [0, 1]]

// Clockwise from east, so neighbouring entries are 45° apart.
const HEADINGS = [[1, 0], [1, 1], [0, 1], [-1, 1], [-1, 0], [-1, -1], [0, -1], [1, -1]]

const createRows = (getStage) => Array.from(
  { length: SIZE },
  (_, y) => Array.from({ length: SIZE }, (_, x) => getStage(x, y)),
)

/** A map of loading chunks that never stays finished: something always unloads. */
export class ChunkMap {
  #context
  #rows = createRows(() => 0)
  #seeds = [{ x: MIDDLE, y: MIDDLE }] // chunks that load without a loaded neighbour
  #walk = null
  #patterns = shuffleForever(UNLOAD_PATTERNS)
  #events = shuffleForever([
    () => this.#startWalk(),
    () => this.#startWalk(),
    () => this.#unload(),
    () => this.#unload(),
    () => this.#teleport(),
  ])

  constructor(canvas) {
    canvas.width = SIZE
    canvas.height = SIZE
    this.#context = canvas.getContext('2d')
  }

  tick() {
    for (const { x, y } of this.#seeds) this.#updateChunk(x, y, true)
    for (let i = 0; i < UPDATES_PER_TICK; i++) {
      this.#updateChunk(randomInt(SIZE), randomInt(SIZE))
    }

    if (this.#walk) {
      this.#continueWalk()
    } else if (this.#loadedShare() > NEXT_EVENT_THRESHOLD) {
      const startEvent = this.#events.next().value
      startEvent()
    }

    this.#draw()
  }

  // A chunk advances only if a neighbour is ahead of it, so loading spreads
  // outwards from the seeds and from chunks that are already loaded.
  #updateChunk(x, y, isSeed = false) {
    const stage = this.#rows[y][x]
    if (stage === LOADED) return

    const hasNeighbourAhead = NEIGHBOURS.some(
      ([dx, dy]) => this.#rows[y + dy]?.[x + dx] > stage,
    )
    if (isSeed || hasNeighbourAhead) this.#rows[y][x]++
  }

  #loadedShare() {
    const loaded = this.#rows.flat().filter((stage) => stage === LOADED)
    return loaded.length / SIZE ** 2
  }

  #startWalk() {
    this.#seeds = []
    this.#walk = {
      heading: randomInt(HEADINGS.length),
      ticksPerStep: randomBetween(6, 18),
      stepsLeft: randomBetween(8, 20),
      ticks: 0,
    }
  }

  // Moves the view by one chunk per step; unloaded chunks appear at the
  // leading edge.
  #continueWalk() {
    const walk = this.#walk
    walk.ticks++
    if (walk.ticks % walk.ticksPerStep !== 0) return

    if (Math.random() < TURN_CHANCE) {
      walk.heading = (walk.heading + randomItem([1, HEADINGS.length - 1])) % HEADINGS.length
    }

    const [dx, dy] = HEADINGS[walk.heading]
    const rows = this.#rows
    this.#rows = createRows((x, y) => rows[y + dy]?.[x + dx] ?? 0)

    walk.stepsLeft--
    if (walk.stepsLeft === 0) this.#walk = null
  }

  #unload() {
    const createPattern = this.#patterns.next().value
    const isUnloaded = createPattern(SIZE)
    const rows = this.#rows
    this.#rows = createRows((x, y) => (isUnloaded(x, y) ? 0 : rows[y][x]))
  }

  // Starts over somewhere else, loading from one or more random places.
  #teleport() {
    this.#rows = createRows(() => 0)
    this.#seeds = Array.from({ length: randomBetween(1, 4) }, () => ({
      x: randomInt(SIZE),
      y: randomInt(SIZE),
    }))
  }

  #draw() {
    for (const [y, row] of this.#rows.entries()) {
      for (const [x, stage] of row.entries()) {
        this.#context.fillStyle = STAGE_COLORS[stage]
        this.#context.fillRect(x, y, 1, 1)
      }
    }
  }
}
