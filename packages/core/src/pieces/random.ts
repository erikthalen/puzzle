export type Random = () => number

const MULTIPLIER = 16807
const MODULUS = 2147483647

// Unlike Math.random, the same seed always gives the same sequence, so the pieces keep their shapes.
export function createRandom(seed: number): Random {
  let state = seed

  return () => {
    state = (state * MULTIPLIER) % MODULUS
    return state / MODULUS
  }
}

export function randomBetween(random: Random, min: number, max: number) {
  return min + random() * (max - min)
}
