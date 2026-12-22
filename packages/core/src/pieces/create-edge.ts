import { createBezierCurve } from './bezier-curve.ts'
import type { Point } from '../point.ts'
import { randomBetween, type Random } from './random.ts'

const TAB_SIZE = 0.1
const MAX_VARIATION = 0.04

const IMAGE_PIXELS_PER_CURVE_POINT = 30
const MIN_POINTS_PER_CURVE = 12
const MAX_POINTS_PER_CURVE = 64

export function createStraightEdge(start: Point, end: Point): Point[] {
  return [start, end]
}

// The tab is sized by the shortest side of the piece, so it stays round on oblong pieces.
export function createTabEdge(
  start: Point,
  end: Point,
  shortestSide: number,
  random: Random,
): Point[] {
  const edgeLength = Math.hypot(end.x - start.x, end.y - start.y)
  const directionX = (end.x - start.x) / edgeLength
  const directionY = (end.y - start.y) / edgeLength
  const tabDirection = random() < 0.5 ? 1 : -1

  function pointOnEdge(distanceFromMiddle: number, height: number): Point {
    const along = edgeLength / 2 + distanceFromMiddle * shortestSide
    const outwards = height * shortestSide * tabDirection

    return {
      x: start.x + directionX * along - directionY * outwards,
      y: start.y + directionY * along + directionX * outwards,
    }
  }

  const pointCount = chooseCurvePointCount(shortestSide)
  const variation = () => randomBetween(random, -MAX_VARIATION, MAX_VARIATION)

  const startSlope = variation()
  const endSlope = variation()
  const tabShift = variation()
  const tabLift = variation()
  const tabTilt = variation()

  const neckHeight = TAB_SIZE + tabLift
  const headHeight = 3 * TAB_SIZE + tabLift
  const neckStart = pointOnEdge(tabShift - TAB_SIZE, neckHeight)
  const neckEnd = pointOnEdge(tabShift + TAB_SIZE, neckHeight)

  const neckCurveControl = pointOnEdge(tabShift + tabTilt, tabLift - TAB_SIZE)

  const curveToNeck = createBezierCurve(
    start,
    pointOnEdge(-0.3, startSlope),
    neckCurveControl,
    neckStart,
    pointCount,
  )

  const curveAroundHead = createBezierCurve(
    neckStart,
    pointOnEdge(tabShift - 2 * TAB_SIZE - tabTilt, headHeight),
    pointOnEdge(tabShift + 2 * TAB_SIZE - tabTilt, headHeight),
    neckEnd,
    pointCount,
  )

  const curveFromNeck = createBezierCurve(
    neckEnd,
    neckCurveControl,
    pointOnEdge(0.3, endSlope),
    end,
    pointCount,
  )

  return [start, ...curveToNeck, ...curveAroundHead, ...curveFromNeck]
}

// Small pieces need fewer points to look smooth, which keeps puzzles with many pieces fast.
function chooseCurvePointCount(shortestSide: number): number {
  const pointCount = Math.round(shortestSide / IMAGE_PIXELS_PER_CURVE_POINT)

  return Math.min(
    Math.max(pointCount, MIN_POINTS_PER_CURVE),
    MAX_POINTS_PER_CURVE,
  )
}
