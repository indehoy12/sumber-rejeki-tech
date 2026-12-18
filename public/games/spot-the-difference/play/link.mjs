import * as engine from './engine.mjs'
import {start} from '/arcade/play.mjs'
export * from '/arcade/play.mjs'
export const connect=listener=>start(engine,{"id": 10, "slug": "spot-the-difference"},listener)