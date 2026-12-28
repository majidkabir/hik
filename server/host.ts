// What an object needs of the place it runs in: a small database of its own, a clock, an alarm, and a way to ask another object. Cloudflare's Durable Objects are one such place (cloudflare.ts), node:sqlite another (node.ts).
import type { Level } from '../src/app/board-wire';

export type Value = string | number | null | Uint8Array;
export type Row = Record<string, Value>;
export interface Sql { all(query: string, ...values: Value[]): Row[]; run(query: string, ...values: Value[]): void; /** Rows written and read since the last time that somebody asked. */ rows(): { written: number; read: number } }
export type Kind = 'night' | 'ever' | 'replay';
export interface Host {
  sql: Sql; now(): number;
  alarm(at: number): void;          // one only: the last that was asked for
  wipe(): void;                     // everything that this object has kept
  ask: Ask;
}
/** Every question carries how many requests the asker has had since it last asked, and every answer how much is left of the day (tally in ever.ts). */
export type Ask = (kind: Kind, name: string, what: string, data: unknown, requests?: number) => Promise<Answer>;
export interface Answer { data: unknown; level: Level }
export interface Thing { ask(what: string, data: unknown, requests: number): Promise<Answer>; ring(): Promise<void> }
/** From the environment. */
export interface Settings {
  /** What this server may use up in a day; 0: no end. The free plan gives the whole account 100,000 of each, and half of that belongs to its other Workers. */
  requests: number; objects: number; rows: number; reads: number; // reads: rows, of which there are 5 million
  replays: number;                  // objects that walk walks again
  slice: number;                    // steps in one go; less if the place does not allow so much
}
export const SETTINGS: Settings = { requests: 50_000, objects: 50_000, rows: 50_000, reads: 2_500_000, replays: 4, slice: 60_000 };
