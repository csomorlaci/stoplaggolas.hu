import { createDirtTile } from './background.js'
import { ChunkMap } from './chunk-map.js'
import { MESSAGES } from './messages.js'
import { formatProgress, progressAt } from './progress.js'
import { shuffleForever } from './random.js'

const TICK_MS = 50 // 20 ticks per second, like the game
const MESSAGE_MS = 4000

const percent = document.querySelector('.loader__percent')
const bar = document.querySelector('.loader__bar')
const status = document.querySelector('.loader__status')
const map = new ChunkMap(document.querySelector('.loader__map'))

const messages = shuffleForever(MESSAGES)

function tick() {
  const progress = progressAt(performance.now() / 1000)
  percent.textContent = formatProgress(progress)
  bar.value = progress
  map.tick()
}

function showNextMessage() {
  status.textContent = messages.next().value
}

document.body.style.backgroundImage = `url(${createDirtTile()})`

tick()
showNextMessage()
setInterval(tick, TICK_MS)
setInterval(showNextMessage, MESSAGE_MS)
