export const randomInt = (max) => Math.floor(Math.random() * max)

export const randomBetween = (min, max) => min + randomInt(max - min + 1)

export const randomItem = (items) => items[randomInt(items.length)]

/** Returns a shuffled copy (Fisher–Yates). */
export function shuffle(items) {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    const item = result[i]
    result[i] = result[j]
    result[j] = item
  }
  return result
}

/** Yields every item in random order, forever, never the same one twice in a row. */
export function* shuffleForever(items) {
  let last
  while (true) {
    const round = shuffle(items)
    if (round.length > 1 && round[0] === last) round.push(round.shift())
    yield* round
    last = round.at(-1)
  }
}
