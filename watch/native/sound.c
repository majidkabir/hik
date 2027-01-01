// The sound card of the watch. The game's thread writes orders (watch/src/card.ts), the system's sound thread carries them out, a block of 128 samples at a time.
// Between the two there is one ring, and nothing ever waits in the sound thread: no lock, no memory from the system.
#include "sound.h"
#include "quickjs.h"
#include <stdatomic.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <time.h>

enum { B = 128, NODES = 640, WIRES = 2048, LATER = 8, PARAMS = 5, RING = 1 << 13, WAVES = 8, TABLE = 2048, SHORT = 2560, LONG = 12800, SHORTS = 40, LONGS = 6 };
enum { GAIN, FILTER, SOURCE, TONE, PAN, DELAY, ROOM, SQUEEZE, ROOF, OUT };
enum { MAKE, WIRE, WIRE_PARAM, FREE, VALUE, SET_AT, TARGET, CANCEL, SAMPLE, START, STOP, LOOP, KIND, EARS, BIG, HALL, HARMONIC, WAVE, ANEW };
enum { LOWPASS, HIGHPASS, PEAKING, HIGHSHELF };
static const double PI2 = 6.283185307179586;

typedef struct { uint8_t op; int16_t id; int16_t a; float v, w; double t; } Order;
static Order ring[RING]; static _Atomic uint32_t head, tail;
static _Atomic int listening; static _Atomic int64_t clockNow; static _Atomic int heard;

// ---------- the sounds: 4 bits to a sample, in blocks of 256 that each begin anew
typedef struct { uint32_t at, length; float gain; uint32_t plain; } Entry;
static uint8_t *pack; static Entry *entries; static uint32_t many; static const uint8_t *bytes;
enum { CELL = 256, CELL_BYTES = 4 + CELL / 2 };
static const int16_t STEP[89] = { 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767 };
static const int8_t MOVE[8] = { -1, -1, -1, -1, 2, 4, 6, 8 };

int sound_load(const char *file) {
  FILE *f = fopen(file, "rb"); if (!f) return 0; fseek(f, 0, SEEK_END); long n = ftell(f); rewind(f); uint8_t *p = malloc(n); int ok = p && fread(p, 1, n, f) == (size_t)n && n > 8 && !memcmp(p, "HIK1", 4); fclose(f); if (!ok) { free(p); return 0; }
  memcpy(&many, p + 4, 4); entries = (Entry *)(p + 8); ok = many < 30000 && 8 + many * sizeof(Entry) <= (size_t)n; size_t room = ok ? n - 8 - many * sizeof(Entry) : 0; bytes = p + n - room;
  for (uint32_t i = 0; ok && i < many; i++) { size_t is = entries[i].plain ? entries[i].length * (size_t)2 : (entries[i].length + CELL - 1) / CELL * (size_t)CELL_BYTES; ok = entries[i].length && entries[i].at <= room && is <= room - entries[i].at; }
  if (!ok) { free(p); return 0; } // half a file, or another one
  atomic_thread_fence(memory_order_release); pack = p; return (int)many;
}

// ---------- the boxes and the wires
typedef struct { double at; float v, tau; uint8_t kind; } Event;                     // kind: SET_AT or TARGET
typedef struct { float v, target, tau, was; uint8_t n; int16_t in; Event later[LATER]; } Param; // was: at the end of the last block. in: what moves it
typedef struct { float l, h; } Two;
typedef struct Node {
  uint8_t type, kind, used, two, one, quiet, loop, ended, big; // two: has two ears just now. one: takes both ears together
  int16_t in, out, ring, wave; int64_t done; uint32_t rest;
  float l[B], r[B]; Param p[PARAMS];
  float k[5], s[4]; float asked[3]; double phase;              // filter, tone
  const Entry *e; double start, stop; float pitch; uint32_t from, next, cell; int back; int16_t cells[CELL]; float win[4]; double pos; // source. next: the sample after win[3]
  uint32_t write; float *line;                                 // delay
  float average, now, attack;
} Node;
typedef struct { int16_t from, to, param, nextIn, nextOut; } Wire;
static Node node[NODES]; static Wire wire[WIRES]; static int16_t spare; static int fresh = 1;
static float waves[WAVES][TABLE], harmonic[WAVES][12]; static uint8_t ready[WAVES];
static float shorts[SHORTS][SHORT * 2], longs[LONGS][LONG * 2]; static uint8_t shortUsed[SHORTS], longUsed[LONGS];
static int64_t now; static int16_t outlet = -1;
static float roof[2049], looks[3][2][256]; static int lookers; // looks: what a compressor holds back, to see it coming

static void begin(void) { fresh = 0; for (int i = 0; i < WIRES; i++) wire[i].nextIn = i + 1 < WIRES ? i + 1 : -1; spare = 0;
  for (int i = 0; i < 2049; i++) { double x = (i / 1024. - 1) * 2, a = fabs(x); roof[i] = (x < 0 ? -1 : 1) * (a < 0.6 ? a : 0.6 + 0.29 * tanh((a - 0.6) / 0.29)); } }
static void connectTo(int from, int to, int param) {
  int w = spare; if (w < 0 || !node[from].used || !node[to].used) return; spare = wire[w].nextIn; Wire *x = &wire[w]; x->from = from; x->to = to; x->param = param;
  int16_t *at = param < 0 ? &node[to].in : &node[to].p[param].in; x->nextIn = *at; *at = w; x->nextOut = node[from].out; node[from].out = w;
}
static void cut(int w) { // takes one wire out of both lists
  Wire *x = &wire[w]; int16_t *at = x->param < 0 ? &node[x->to].in : &node[x->to].p[x->param].in; while (*at >= 0 && *at != w) at = &wire[*at].nextIn; if (*at == w) *at = x->nextIn;
  at = &node[x->from].out; while (*at >= 0 && *at != w) at = &wire[*at].nextOut; if (*at == w) *at = x->nextOut; x->nextIn = spare; spare = w;
}
static void letGo(int id) { Node *n = &node[id]; if (!n->used) return; while (n->in >= 0) cut(n->in); while (n->out >= 0) cut(n->out); for (int i = 0; i < PARAMS; i++) while (n->p[i].in >= 0) cut(n->p[i].in);
  if (n->type == DELAY && n->ring >= 0) { if (n->big) longUsed[n->ring] = 0; else shortUsed[n->ring] = 0; } n->used = 0; }
static void line(Node *n, int big) { uint8_t *u = big ? longUsed : shortUsed; int many = big ? LONGS : SHORTS; n->ring = -1; n->line = NULL; n->big = big; for (int i = 0; i < many; i++) if (!u[i]) { u[i] = 1; n->ring = i; n->line = big ? longs[i] : shorts[i]; memset(n->line, 0, sizeof(float) * 2 * (big ? LONG : SHORT)); break; } n->write = 0; }
static void make(int id, int type) {
  Node *n = &node[id]; letGo(id); memset(n, 0, sizeof *n); n->used = 1; n->type = type; n->in = n->out = n->ring = -1; n->done = -1; n->wave = -1; n->stop = 1e18; n->start = 1e18; n->pitch = 1; n->quiet = 1;
  static const float FIRST[10][PARAMS] = { { 1 }, { 350, 1, 0, 0 }, { 1 }, { 440, 0 }, { 0 }, { 0 }, { 0 }, { -24, 30, 12, 0.003f, 0.25f }, { 0 }, { 0 } };
  for (int i = 0; i < PARAMS; i++) { Param *p = &n->p[i]; p->v = p->was = p->target = FIRST[type][i]; p->in = -1; }
  if (type == OUT) outlet = id; if (type == DELAY) line(n, 0); if (type == SQUEEZE) { n->average = n->now = 1; n->attack = -1; n->kind = lookers++ % 3; } if (type == FILTER) n->asked[0] = -1;
}
static void hall(const Entry *l, const Entry *r);

static void carryOut(const Order *o) {
  if (o->op == ANEW) { for (int i = 0; i < NODES; i++) letGo(i); memset(ready, 0, sizeof ready); outlet = -1; return; } // another game: everything of the one before is gone
  if (o->id < 0 || o->id >= NODES) return; Node *n = &node[o->id]; if (o->op != MAKE && o->op != HARMONIC && !n->used) return; Param *p = o->a >= 0 && o->a < PARAMS ? &n->p[o->a] : NULL;
  switch (o->op) {
    case MAKE: make(o->id, o->a); break; case WIRE: if (o->a >= 0 && o->a < NODES) connectTo(o->id, o->a, -1); break; case WIRE_PARAM: if (o->a >= 0 && o->a < NODES) connectTo(o->id, o->a, (int)o->v); break; case FREE: letGo(o->id); break;
    case VALUE: if (p) { p->v = p->target = p->was = o->v; p->tau = 0; } break;
    case SET_AT: case TARGET: if (p && p->n < LATER) { int i = p->n++; while (i > 0 && p->later[i - 1].at > o->t) { p->later[i] = p->later[i - 1]; i--; } p->later[i] = (Event){ o->t, o->v, o->w, o->op }; } break;
    case CANCEL: if (p) { int k = 0; while (k < p->n && p->later[k].at < o->t) k++; p->n = k; } break;
    case SAMPLE: if (pack && o->a >= 0 && (uint32_t)o->a < many && !entries[o->a].plain) { n->e = &entries[o->a]; n->pitch = fabsf(o->v); n->back = o->v < 0; } break;
    case START: n->start = o->t; n->from = (uint32_t)(o->v * SOUND_RATE); n->pos = -1; break; case STOP: n->stop = o->t; break; case LOOP: n->loop = 1; break;
    case KIND: n->kind = o->a; break; case EARS: n->one = o->a == 1; break; case BIG: if (!n->big) { if (n->ring >= 0) shortUsed[n->ring] = 0; line(n, 1); } break;
    case HALL: if (pack && o->a >= 0 && (uint32_t)o->v < many) hall(&entries[o->a], &entries[(int)o->v]); break;
    case HARMONIC: if (o->id < WAVES && o->a >= 0 && o->a < 12) harmonic[o->id][o->a] = o->v; break;
    case WAVE: if (o->a < 0 || o->a >= WAVES) break; n->wave = o->a; if (!ready[o->a]) { ready[o->a] = 1; float *t = waves[o->a], most = 0; for (int i = 0; i < TABLE; i++) { double x = 0; for (int k = 1; k < 12; k++) if (harmonic[o->a][k]) x += harmonic[o->a][k] * sin(PI2 * k * i / TABLE); t[i] = x; if (fabs(x) > most) most = fabs(x); } if (most > 0) for (int i = 0; i < TABLE; i++) t[i] /= most; } break;
  }
}

// ---------- a block
static void run(int id);
/** All that goes in, added up. 0: nothing but silence. */
static int mix(Node *n, int first, float *l, float *r, int *two) {
  int any = 0; *two = 0;
  for (int w = first; w >= 0; w = wire[w].nextIn) {
    Node *f = &node[wire[w].from]; run(wire[w].from); if (f->quiet) continue;
    if (!any) { memcpy(l, f->l, sizeof(float) * B); if (f->two) { memcpy(r, f->r, sizeof(float) * B); *two = 1; } any = 1; continue; }
    if (f->two && !*two) { memcpy(r, l, sizeof(float) * B); *two = 1; }
    for (int i = 0; i < B; i++) l[i] += f->l[i]; if (*two) { const float *s = f->two ? f->r : f->l; for (int i = 0; i < B; i++) r[i] += s[i]; }
  }
  if (any && n->one && *two) { for (int i = 0; i < B; i++) l[i] = 0.5f * (l[i] + r[i]); *two = 0; }
  return any;
}
/** Where a dial is at the end of this block. */
static float dial(Param *p) {
  double t = (double)now / SOUND_RATE, end = t + (double)B / SOUND_RATE;
  while (p->n && p->later[0].at < end) {
    Event e = p->later[0]; if (p->tau > 0 && e.at > t) { p->v = p->target + (p->v - p->target) * expf(-(float)(e.at - t) / p->tau); t = e.at; }
    if (e.kind == SET_AT) { p->v = p->target = e.v; p->tau = 0; } else { p->target = e.v; p->tau = e.tau > 1e-5f ? e.tau : 1e-5f; } memmove(p->later, p->later + 1, sizeof(Event) * --p->n);
  }
  if (p->tau > 0) { p->v = p->target + (p->v - p->target) * expf(-(float)(end - t) / p->tau); if (fabsf(p->v - p->target) < 1e-6f) { p->v = p->target; p->tau = 0; } }
  return p->v;
}
static float pushed(Node *n, int i) { float v = dial(&n->p[i]), l[B], r[B]; int two; if (n->p[i].in >= 0 && mix(n, n->p[i].in, l, r, &two)) v += l[B / 2]; return v; }

/** The next sample of a sound, or the one before it: some are heard from the end to the beginning. */
static float decode(Node *n) {
  const Entry *e = n->e; if (n->next >= e->length) { if (!n->loop) return 0; n->next = 0; }
  uint32_t k = n->next++, i = n->back ? e->length - 1 - k : k, cell = i / CELL;
  if (cell + 1 != n->cell) { // 256 of them at once
    const uint8_t *c = bytes + e->at + cell * CELL_BYTES; int pred = (int16_t)(c[0] | c[1] << 8), idx = c[2]; n->cell = cell + 1;
    for (int j = 0; j < CELL; j++) { int b = c[4 + j / 2] >> (j & 1 ? 4 : 0) & 15, s = STEP[idx], d = s >> 3; if (b & 4) d += s; if (b & 2) d += s >> 1; if (b & 1) d += s >> 2; pred += b & 8 ? -d : d; pred = pred > 32767 ? 32767 : pred < -32768 ? -32768 : pred; idx += MOVE[b & 7]; idx = idx < 0 ? 0 : idx > 88 ? 88 : idx; n->cells[j] = pred; }
  }
  return n->cells[i % CELL] * e->gain;
}
static void source(Node *n) {
  double t = (double)now / SOUND_RATE; n->quiet = 1; n->two = 0; if (!n->e || n->ended || n->start >= t + (double)B / SOUND_RATE) return; if (n->stop <= t) { n->ended = 1; return; }
  int i = 0; if (n->pos < 0) { if (n->start > t) i = (int)((n->start - t) * SOUND_RATE); n->pos = 0; n->next = n->from; if (n->next >= n->e->length) { n->ended = 1; return; } n->win[0] = 0; for (int k = 1; k < 4; k++) n->win[k] = decode(n); }
  float rate = dial(&n->p[0]) * n->pitch, *w = n->win; double pos = n->pos; for (int k = 0; k < i; k++) n->l[k] = 0;
  for (; i < B; i++) { float x = (float)pos, a = w[0], b = w[1], c = w[2], d = w[3]; n->l[i] = b + 0.5f * x * (c - a + x * (2 * a - 5 * b + 4 * c - d + x * (3 * (b - c) + d - a))); pos += rate; while (pos >= 1) { pos -= 1; w[0] = w[1]; w[1] = w[2]; w[2] = w[3]; w[3] = decode(n); } }
  n->pos = pos; n->quiet = 0; if (!n->loop && n->next >= n->e->length + 0u) n->ended = 1;
}
static void tone(Node *n) {
  double t = (double)now / SOUND_RATE; n->quiet = 1; n->two = 0; if (n->start > t || n->stop <= t) return; float f = dial(&n->p[0]) * exp2f(pushed(n, 1) / 1200); double step = f / SOUND_RATE, x = n->phase; n->quiet = 0;
  if (n->wave < 0) for (int i = 0; i < B; i++) { n->l[i] = sinf((float)(PI2 * x)); x += step; if (x >= 1) x -= 1; }
  else { const float *w = waves[n->wave]; for (int i = 0; i < B; i++) { double at = x * TABLE; int k = (int)at; float part = at - k; n->l[i] = w[k & (TABLE - 1)] * (1 - part) + w[(k + 1) & (TABLE - 1)] * part; x += step; if (x >= 1) x -= 1; } } n->phase = x;
}
static void filter(Node *n) {
  float f = dial(&n->p[0]), q = dial(&n->p[1]), db = dial(&n->p[2]); int two, any = mix(n, n->in, n->l, n->r, &two);
  if (any) n->rest = 0; else { if (n->rest > SOUND_RATE / 5 / B) { n->quiet = 1; memset(n->s, 0, sizeof n->s); return; } n->rest++; memset(n->l, 0, sizeof n->l); two = n->two; if (two) memset(n->r, 0, sizeof n->r); }
  if (two && !n->two) { n->s[2] = n->s[0]; n->s[3] = n->s[1]; } n->two = two; n->quiet = 0;
  if (fabsf(f - n->asked[0]) > 0.002f * f || q != n->asked[1] || db != n->asked[2]) {
    n->asked[0] = f; n->asked[1] = q; n->asked[2] = db; double x = f / (SOUND_RATE / 2.); if (x > 1) x = 1; double a0 = 1, a1 = 0, a2 = 0, b0 = 1, b1 = 0, b2 = 0, w = PI2 / 2 * x, c = cos(w), s = sin(w), A = pow(10, db / 40);
    if (n->kind == LOWPASS || n->kind == HIGHPASS) { if (x >= 1) { if (n->kind == HIGHPASS) b0 = 0; } else { double al = s / 2 * pow(10, -q / 20); a0 = 1 + al; a1 = -2 * c; a2 = 1 - al; double k = n->kind == LOWPASS ? (1 - c) / 2 : (1 + c) / 2; b0 = b2 = k; b1 = n->kind == LOWPASS ? 2 * k : -2 * k; } }
    else if (n->kind == PEAKING) { double al = s / (2 * q); b0 = 1 + al * A; b1 = a1 = -2 * c; b2 = 1 - al * A; a0 = 1 + al / A; a2 = 1 - al / A; }
    else { double al = s / 2 * sqrt(2), k = 2 * sqrt(A) * al; b0 = A * (A + 1 + (A - 1) * c + k); b1 = -2 * A * (A - 1 + (A + 1) * c); b2 = A * (A + 1 + (A - 1) * c - k); a0 = A + 1 - (A - 1) * c + k; a1 = 2 * (A - 1 - (A + 1) * c); a2 = A + 1 - (A - 1) * c - k; }
    n->k[0] = b0 / a0; n->k[1] = b1 / a0; n->k[2] = b2 / a0; n->k[3] = a1 / a0; n->k[4] = a2 / a0;
  }
  const float b0 = n->k[0], b1 = n->k[1], b2 = n->k[2], a1 = n->k[3], a2 = n->k[4];
  for (int ear = 0; ear <= n->two; ear++) { float *x = ear ? n->r : n->l, s0 = n->s[ear * 2], s1 = n->s[ear * 2 + 1]; for (int i = 0; i < B; i++) { float in = x[i], out = b0 * in + s0; s0 = b1 * in - a1 * out + s1; s1 = b2 * in - a2 * out; x[i] = out; } if (fabsf(s0) < 1e-20f) s0 = 0; if (fabsf(s1) < 1e-20f) s1 = 0; n->s[ear * 2] = s0; n->s[ear * 2 + 1] = s1; }
}
static void gainOf(Node *n) {
  float was = n->p[0].was, v = pushed(n, 0); n->p[0].was = v; int two; if ((was == 0 && v == 0) || !mix(n, n->in, n->l, n->r, &two)) { n->quiet = 1; return; } n->quiet = 0; n->two = two;
  float step = (v - was) / B; for (int ear = 0; ear <= two; ear++) { float *x = ear ? n->r : n->l, g = was; if (step) for (int i = 0; i < B; i++) { g += step; x[i] *= g; } else for (int i = 0; i < B; i++) x[i] *= v; }
}
static void panner(Node *n) {
  float v = dial(&n->p[0]); int two; if (!mix(n, n->in, n->l, n->r, &two)) { n->quiet = 1; return; } n->quiet = 0; n->two = 1; v = v < -1 ? -1 : v > 1 ? 1 : v;
  if (!two) { float x = (v + 1) * (float)PI2 / 8, a = cosf(x), b = sinf(x); for (int i = 0; i < B; i++) { n->r[i] = n->l[i] * b; n->l[i] *= a; } }
  else { float x = (v <= 0 ? v + 1 : v) * (float)PI2 / 4, a = cosf(x), b = sinf(x); for (int i = 0; i < B; i++) { float l = n->l[i], r = n->r[i]; if (v <= 0) { n->l[i] = l + r * a; n->r[i] = r * b; } else { n->l[i] = l * a; n->r[i] = r + l * b; } } }
}
/** What comes out of a delay went in long ago, so it is known before anything else, and a ring of boxes is no trouble. */
static void delay(Node *n) {
  int size = n->big ? LONG : SHORT; n->quiet = 1; if (!n->line) return; if (n->rest > (uint32_t)size / B + 1) return; n->quiet = 0; n->two = 1; int d = (int)(dial(&n->p[0]) * SOUND_RATE + 0.5f); if (d < B) d = B; if (d > size - B) d = size - B; int at = ((int)n->write - d + size) % size;
  for (int i = 0; i < B; i++) { n->l[i] = n->line[at]; n->r[i] = n->line[at + size]; if (++at == size) at = 0; }
}
static void feed(Node *n) { if (!n->line) return; float l[B], r[B]; int two, size = n->big ? LONG : SHORT, any = mix(n, n->in, l, r, &two); if (any) n->rest = 0; else if (n->rest > (uint32_t)size / B + 1) return; else n->rest++; int at = n->write; for (int i = 0; i < B; i++) { n->line[at] = any ? l[i] : 0; n->line[at + size] = any ? (two ? r[i] : l[i]) : 0; if (++at == size) at = 0; } n->write = at; }

// ---------- the street that he stands in: 1.5 seconds of it, in pieces of 512, multiplied in the other world
enum { P = 512, F = 1024, PIECES = 72 };
typedef struct { float re, im; } C;
static C spin[F / 2], past[PIECES][P + 1], left[PIECES][P + 1], right[PIECES][P + 1]; static uint16_t flip[F]; static float heap[F], outL[P], outR[P], tailL[P], tailR[P]; static int filled, turn, hasHall, calm = 1 << 20;
static void fft(C *x) { for (int i = 0; i < F; i++) if (flip[i] > i) { C t = x[i]; x[i] = x[flip[i]]; x[flip[i]] = t; } for (int s = 1; s < F; s *= 2) for (int k = 0, step = F / 2 / s; k < s; k++) { C w = spin[k * step]; for (int i = k; i < F; i += 2 * s) { C *a = &x[i], *b = &x[i + s]; float re = b->re * w.re - b->im * w.im, im = b->re * w.im + b->im * w.re; b->re = a->re - re; b->im = a->im - im; a->re += re; a->im += im; } } }
static void hall(const Entry *l, const Entry *r) {
  for (int i = 0; i < F / 2; i++) spin[i] = (C){ cos(PI2 * i / F), -sin(PI2 * i / F) }; for (int i = 0; i < F; i++) { int x = 0; for (int b = 0; b < 10; b++) if (i >> b & 1) x |= 512 >> b; flip[i] = x; }
  static C x[F]; for (int ear = 0; ear < 2; ear++) { const Entry *e = ear ? r : l; const int16_t *s = (const int16_t *)(bytes + e->at); for (int p = 0; p < PIECES; p++) { memset(x, 0, sizeof x); for (int i = 0; i < P; i++) { uint32_t k = (uint32_t)((p + 1) * P + i); if (k < e->length) x[i].re = s[k] * e->gain; } fft(x); memcpy(ear ? right[p] : left[p], x, sizeof(C) * (P + 1)); } } // the first 21 ms of it are silent, and that is just what the pieces cost
  hasHall = 1;
}
static void room(Node *n) {
  int two, any = mix(n, n->in, n->l, n->r, &two); if (any) calm = 0; else if (calm > PIECES * P) { n->quiet = 1; return; } else { calm += B; memset(n->l, 0, sizeof n->l); } n->quiet = !hasHall; if (!hasHall) return;
  memcpy(heap + P + filled, n->l, sizeof n->l); memcpy(n->l, outL + filled, sizeof n->l); memcpy(n->r, outR + filled, sizeof n->r); n->two = 1; filled += B; if (filled < P) return; filled = 0;
  static C x[F]; for (int i = 0; i < P; i++) { x[i] = (C){ heap[P + i], 0 }; x[P + i] = (C){ 0, 0 }; } fft(x); turn = (turn + PIECES - 1) % PIECES; memcpy(past[turn], x, sizeof past[0]);
  static C a[P + 1], b[P + 1]; memset(a, 0, sizeof a); memset(b, 0, sizeof b);
  for (int p = 0; p < PIECES; p++) { const C *h = past[(turn + p) % PIECES], *l = left[p], *r = right[p]; for (int i = 0; i <= P; i++) { a[i].re += h[i].re * l[i].re - h[i].im * l[i].im; a[i].im += h[i].re * l[i].im + h[i].im * l[i].re; b[i].re += h[i].re * r[i].re - h[i].im * r[i].im; b[i].im += h[i].re * r[i].im + h[i].im * r[i].re; } }
  // Both ears at once: one in the real part, one in the other. Backwards is forwards with the other sign.
  for (int i = 0; i <= P; i++) { x[i] = (C){ a[i].re - b[i].im, -(a[i].im + b[i].re) }; if (i && i < P) x[F - i] = (C){ a[i].re + b[i].im, -(-a[i].im + b[i].re) }; } fft(x);
  for (int i = 0; i < P; i++) { outL[i] = x[i].re / F + tailL[i]; outR[i] = -x[i].im / F + tailR[i]; tailL[i] = x[P + i].re / F; tailR[i] = -x[P + i].im / F; }
}

// ---------- the two compressors and the limiter, as browsers do it
static float dB(float x) { return x > 0 ? 20 * log10f(x) : -1000; }
static float lin(float d) { return powf(10, 0.05f * d); }
static void squeeze(Node *n) {
  int two; if (!mix(n, n->in, n->l, n->r, &two)) { if (n->rest > 400) { n->quiet = 1; return; } n->rest++; memset(n->l, 0, sizeof n->l); two = 0; } else n->rest = 0; if (!two) memcpy(n->r, n->l, sizeof n->r); n->two = 1; n->quiet = 0;
  float thr = dial(&n->p[0]), ratio = dial(&n->p[2]), edge = lin(thr), part = 1 - 1 / ratio, attack = fmaxf(0.001f, dial(&n->p[3])) * SOUND_RATE, y = dial(&n->p[4]) * SOUND_RATE, make = lin(-0.6f * thr * part);
  const float y1 = 0.09f * y, y2 = 0.16f * y, y3 = 0.42f * y, y4 = 0.98f * y, kA = y1, kB = -1.5788320352845888f * y1 + 2.3305837032074286f * y2 - 0.9141194204840429f * y3 + 0.1623677525612032f * y4, kC = 0.5334142869106424f * y1 - 1.272736789213631f * y2 + 0.9258856042207512f * y3 - 0.18656310191776226f * y4,
    kD = 0.08783463138207234f * y1 - 0.1694162967925622f * y2 + 0.08588057951595272f * y3 - 0.00429891410546283f * y4, kE = -0.042416883008123074f * y1 + 0.1115693827987602f * y2 - 0.09764676325265872f * y3 + 0.028494263462021576f * y4;
  float *wait = looks[n->kind][0], *wait2 = looks[n->kind][1]; const int ahead = 144; uint32_t at = n->next;
  for (int from = 0; from < B; from += 32) {
    if (!(n->average >= 0)) n->average = 1; float want = asinf(fminf(1, n->average)) * (4 / (float)PI2), rate; int up = want > n->now; float diff = dB(n->now / (want > 1e-6f ? want : 1e-6f));
    if (up) { n->attack = -1; float x = 0.25f * (fmaxf(-12, fminf(0, diff)) + 12), x2 = x * x, f = kA + kB * x + kC * x2 + kD * x2 * x + kE * x2 * x2; rate = lin(5 / f); } else { if (n->attack < diff) n->attack = diff; rate = 1 - powf(0.25f / fmaxf(0.5f, n->attack), 1 / attack); }
    for (int i = from; i < from + 32; i++) {
      float l = n->l[i], r = n->r[i], a = fmaxf(fabsf(l), fabsf(r)), hold = a > edge ? powf(a / edge, -part) : 1;
      if (hold > n->average) { float d = -dB(hold); n->average += (hold - n->average) * (lin(fmaxf(2, d) / (0.0025f * SOUND_RATE)) - 1); } else n->average = hold; if (n->average > 1) n->average = 1;
      if (rate < 1) n->now += (want - n->now) * rate; else n->now = fminf(1, n->now * rate);
      float g = make * sinf((float)PI2 / 4 * n->now); uint32_t out = (at - ahead) & 255; wait[at & 255] = l; wait2[at & 255] = r; at++; n->l[i] = wait[out] * g; n->r[i] = wait2[out] * g;
    }
  }
  n->next = at;
}
static void curve(Node *n) { int two; if (!mix(n, n->in, n->l, n->r, &two)) { n->quiet = 1; return; } n->quiet = 0; n->two = two; for (int ear = 0; ear <= two; ear++) { float *x = ear ? n->r : n->l; for (int i = 0; i < B; i++) { float v = (x[i] + 1) * 1024; if (v <= 0) x[i] = roof[0]; else if (v >= 2048) x[i] = roof[2048]; else { int k = (int)v; x[i] = roof[k] + (roof[k + 1] - roof[k]) * (v - k); } } } }

static void run(int id) {
  Node *n = &node[id]; if (n->done == now) return; n->done = now;
  switch (n->type) { case GAIN: gainOf(n); break; case FILTER: filter(n); break; case SOURCE: source(n); break; case TONE: tone(n); break; case PAN: panner(n); break; case DELAY: delay(n); break; case ROOM: room(n); break; case SQUEEZE: squeeze(n); break; case ROOF: curve(n); break; default: { int two; n->quiet = !mix(n, n->in, n->l, n->r, &two); n->two = two; } }
}
static float doneL[B], doneR[B]; static int left_;
static void block(void) {
  uint32_t t = atomic_load_explicit(&tail, memory_order_relaxed), h = atomic_load_explicit(&head, memory_order_acquire); while (t != h) { carryOut(&ring[t % RING]); t++; } atomic_store_explicit(&tail, t, memory_order_release);
  memset(doneL, 0, sizeof doneL); memset(doneR, 0, sizeof doneR); if (outlet >= 0) { run(outlet); Node *n = &node[outlet]; if (!n->quiet) { memcpy(doneL, n->l, sizeof doneL); memcpy(doneR, n->two ? n->r : n->l, sizeof doneR); } for (int i = 0; i < NODES; i++) if (node[i].used && node[i].type == DELAY) feed(&node[i]); }
  now += B; atomic_store_explicit(&clockNow, now, memory_order_release);
}
static _Atomic int busy; int sound_busy(void) { return atomic_load(&heard) ? atomic_load(&busy) : -1; }
static double sec(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec + t.tv_nsec / 1e9; }
void sound_render(float *l, float *r, int count) {
  static double worked; static int made; double from = sec(); int all = count; if (fresh) begin(); atomic_store(&heard, 1);
  while (count > 0) { if (!left_) { block(); left_ = B; } int n = count < left_ ? count : left_; memcpy(l, doneL + B - left_, n * sizeof(float)); memcpy(r, doneR + B - left_, n * sizeof(float)); l += n; r += n; count -= n; left_ -= n; }
  worked += sec() - from; made += all; if (made >= SOUND_RATE) { atomic_store(&busy, (int)(worked * SOUND_RATE / made * 1000 + 0.5)); worked = made = 0; }
}
void sound_on(int on) { atomic_store(&listening, on); if (!on) atomic_store(&heard, 0); }

/** For the tests: how many boxes there are just now. */
int sound_boxes(void) { int n = 0; for (int i = 0; i < NODES; i++) n += node[i].used; return n; }

// ---------- what the game's engine sees of it
static void send(Order o) {
  uint32_t h = atomic_load_explicit(&head, memory_order_relaxed); for (int i = 0; h - atomic_load_explicit(&tail, memory_order_acquire) >= RING - 1; i++) { if (i > 100) return; nanosleep(&(struct timespec){ 0, 1000000 }, NULL); } // never so far, and never for long
  ring[h % RING] = o; atomic_store_explicit(&head, h + 1, memory_order_release);
}
/** __au(op, id, a, v, w, t) */
static JSValue au(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) {
  double x[6] = { 0 }; for (int i = 0; i < argc && i < 6; i++) if (JS_ToFloat64(js, &x[i], argv[i])) return JS_EXCEPTION;
  send((Order){ (uint8_t)x[0], (int16_t)x[1], (int16_t)x[2], (float)x[3], (float)x[4], x[5] }); return JS_UNDEFINED;
}
/** The time in seconds, or -1: nobody is listening. */
static JSValue auTime(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { return JS_NewFloat64(js, pack && atomic_load(&listening) && atomic_load(&heard) ? (double)atomic_load_explicit(&clockNow, memory_order_acquire) / SOUND_RATE : -1); }
void sound_init(JSContext *js, JSValue all) { send((Order){ .op = ANEW }); JS_SetPropertyStr(js, all, "__au", JS_NewCFunction(js, au, "__au", 6)); JS_SetPropertyStr(js, all, "__auTime", JS_NewCFunction(js, auTime, "__auTime", 0)); }
