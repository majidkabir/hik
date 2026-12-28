// The rules of released versions, put here by tools/board-bundle.mjs: each is a bundle of src/core/referee.ts as it was.
declare module '*.mjs' {
  type Now = typeof import('../../src/core/referee');
  export const RULES: number;
  export const HANDS: Now['HANDS']; export const LONGEST: number;
  export const keepStreets: Now['keepStreets']; export const startRerun: Now['startRerun']; export const watchHands: Now['watchHands']; export const isCopy: Now['isCopy'];
  export const read: Now['read']; export const toBytes: Now['toBytes']; export const toText: Now['toText'];
  export const nightOf: Now['nightOf']; export const nightBegins: Now['nightBegins']; export const weekOf: Now['weekOf']; export const firstNightOf: Now['firstNightOf'];
}
