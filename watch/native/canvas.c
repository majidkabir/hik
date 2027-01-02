// A canvas for the watch: the part of CanvasRenderingContext2D that src/art uses, on Core Graphics. On Linux the same file draws with Cairo, for the tests.
// The ink lines (src/art/pen.ts: ribbon, trace) are 9 out of 10 calls when they are drawn point by point. Here a whole line is one call: ribbon(), lay() and blob().
#include "canvas.h"
#include <math.h>
#include <stdint.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#ifdef __ARM_NEON
#include <arm_neon.h>
#endif

typedef struct { double r, g, b, a; } Colour;
enum { G_LINEAR = 1, G_RADIAL, G_PATTERN };
typedef struct Bits Bits;
// A picture as it was at one moment. Nobody changes it any more, so any thread may look at it.
typedef struct {
  int ref, w, h, stride; uint32_t *px; // stride: in pixels
  short *ends;                         // of every row: where its first pixel is that is not empty, and after the last one. Only for the bigger ones
#ifdef __APPLE__
  CGImageRef its;
#else
  cairo_surface_t *its;
#endif
} *Shot;
static Shot shotKeep(Shot i) { __atomic_add_fetch(&i->ref, 1, __ATOMIC_RELAXED); return i; }
static void shotFree(Shot i) {
  if (__atomic_sub_fetch(&i->ref, 1, __ATOMIC_ACQ_REL)) return;
#ifdef __APPLE__
  CGImageRelease(i->its);
#else
  cairo_surface_destroy(i->its);
#endif
  free(i->ends); free(i->px); free(i);
}
typedef struct { int ref, kind, n, w, h; double x0, y0, r0, x1, y1, r1, scale; Colour c[8]; double at[8]; Shot shot; } Paint;
/** What is to be drawn on the screen's canvas, for the thread that draws it: see "the list". */
typedef struct { char *at; size_t n, room; } List;
typedef struct { Colour fill, stroke; Paint *fillPaint, *strokePaint; double alpha, width; int cap, join, blend, dashes; double dash[4]; double m[6]; } State;
struct Bits {
  int ref, w, h;
  State s, stack[48]; int depth; List *list; Shot image; int screen, clipped, fresh; // the last three: see blit() list: he does not draw, he writes down
#ifdef __APPLE__
  CGContextRef g; CGMutablePathRef path;
#else
  cairo_t *g; cairo_surface_t *surface;
#endif
};
void canvas_report(void);
static JSClassID ctxClass, paintClass; // the same numbers in both engines: canvas_init is called for one after the other

// ---- colours and paints
static double hex2(const char *s) { int v = 0; for (int i = 0; i < 2; i++) { char c = s[i]; v = v * 16 + (c <= '9' ? c - '0' : (c | 32) - 'a' + 10); } return v / 255.0; }
static double hex1(char c) { char s[2] = { c, c }; return hex2(s); }
static Colour colourOf(const char *s) {
  Colour c = { 0, 0, 0, 1 }; size_t n = strlen(s);
  if (s[0] == '#') {
    if (n >= 7) { c.r = hex2(s + 1); c.g = hex2(s + 3); c.b = hex2(s + 5); if (n >= 9) c.a = hex2(s + 7); }
    else if (n >= 4) { c.r = hex1(s[1]); c.g = hex1(s[2]); c.b = hex1(s[3]); if (n >= 5) c.a = hex1(s[4]); }
  } else if (!strncmp(s, "rgb", 3)) {
    double v[4] = { 0, 0, 0, 1 }; const char *p = strchr(s, '('); int i = 0;
    while (p && *p && i < 4) { while (*p && !((*p >= '0' && *p <= '9') || *p == '.' || *p == '-')) p++; if (!*p) break; char *e; v[i++] = strtod(p, &e); if (e == p) break; p = e; }
    c = (Colour){ v[0] / 255, v[1] / 255, v[2] / 255, v[3] };
  } else if (!strcmp(s, "white")) c = (Colour){ 1, 1, 1, 1 }; else if (!strcmp(s, "transparent")) c.a = 0; else if (!strcmp(s, "red")) c.r = 1;
  return c;
}
static void paintFree(Paint *p) { if (p && __atomic_sub_fetch(&p->ref, 1, __ATOMIC_ACQ_REL) == 0) { if (p->shot) shotFree(p->shot); free(p); } }
static Paint *paintKeep(Paint *p) { if (p) __atomic_add_fetch(&p->ref, 1, __ATOMIC_RELAXED); return p; }

// ---- the bitmap
static void surfaceOff(Bits *b) {
  if (b->image) shotFree(b->image); b->image = NULL;
#ifdef __APPLE__
  if (b->path) CGPathRelease(b->path); if (b->g) CGContextRelease(b->g); b->path = NULL; b->g = NULL;
#else
  if (b->g) cairo_destroy(b->g); if (b->surface) cairo_surface_destroy(b->surface); b->g = NULL; b->surface = NULL;
#endif
}
static void stateReset(Bits *b) {
  for (int i = 0; i < b->depth; i++) { paintFree(b->stack[i].fillPaint); paintFree(b->stack[i].strokePaint); }
  b->depth = 0; paintFree(b->s.fillPaint); paintFree(b->s.strokePaint);
  b->s = (State){ .fill = { 0, 0, 0, 1 }, .stroke = { 0, 0, 0, 1 }, .alpha = 1, .width = 1, .m = { 1, 0, 0, 1, 0, 0 } };
}
static void resize(Bits *b, int w, int h) {
  surfaceOff(b); stateReset(b); b->w = w; b->h = h; if (w < 1 || h < 1) return;
#ifdef __APPLE__
  CGColorSpaceRef rgb = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  b->g = CGBitmapContextCreate(NULL, w, h, 8, 0, rgb, kCGImageAlphaPremultipliedFirst | kCGBitmapByteOrder32Little); CGColorSpaceRelease(rgb); if (!b->g) return;
  CGContextTranslateCTM(b->g, 0, h); CGContextScaleCTM(b->g, 1, -1); CGContextSetMiterLimit(b->g, 10); CGContextSetInterpolationQuality(b->g, kCGInterpolationLow); b->path = CGPathCreateMutable();
#else
  b->surface = cairo_image_surface_create(CAIRO_FORMAT_ARGB32, w, h); b->g = cairo_create(b->surface); cairo_set_miter_limit(b->g, 10); cairo_set_tolerance(b->g, 0.2);
#endif
}
static void bitsFree(Bits *b) { if (b && --b->ref == 0) { surfaceOff(b); stateReset(b); free(b); } }
static inline void touched(Bits *b) { b->fresh = 0; if (b->image) { shotFree(b->image); b->image = NULL; } }
/** Made once, and thrown away when somebody draws on it. */
static Shot shotOf(Bits *b) {
  if (b->image || !b->g) return b->image;
  int w = b->w, h = b->h; Shot i = calloc(1, sizeof *i); if (!i) return NULL; i->ref = 1; i->w = w; i->h = h; i->stride = w; i->px = malloc((size_t)w * h * 4); if (!i->px) { free(i); return NULL; }
#ifdef __APPLE__
  const char *from = CGBitmapContextGetData(b->g); size_t row = CGBitmapContextGetBytesPerRow(b->g);
#else
  cairo_surface_flush(b->surface); const char *from = (const char *)cairo_image_surface_get_data(b->surface); size_t row = cairo_image_surface_get_stride(b->surface);
#endif
  for (int y = 0; y < h; y++) memcpy(i->px + (size_t)y * w, from + y * row, (size_t)w * 4);
#ifdef __APPLE__
  CGDataProviderRef all = CGDataProviderCreateWithData(NULL, i->px, (size_t)w * h * 4, NULL); CGColorSpaceRef rgb = CGColorSpaceCreateWithName(kCGColorSpaceSRGB);
  i->its = CGImageCreate(w, h, 8, 32, (size_t)w * 4, rgb, kCGImageAlphaPremultipliedFirst | kCGBitmapByteOrder32Little, all, NULL, true, kCGRenderingIntentDefault); CGColorSpaceRelease(rgb); CGDataProviderRelease(all);
#else
  i->its = cairo_image_surface_create_for_data((unsigned char *)i->px, CAIRO_FORMAT_ARGB32, w, h, w * 4);
#endif
  if (w * h >= 4000 && w < 32000 && (i->ends = malloc(h * 2 * sizeof *i->ends))) for (int y = 0; y < h; y++) { const uint32_t *p = i->px + (size_t)y * w; int a = 0, z = w; while (a < z && !p[a]) a++; while (z > a && !p[z - 1]) z--; i->ends[y * 2] = a; i->ends[y * 2 + 1] = z; }
  return b->image = i;
}

// ---- a picture on the screen, a little larger or smaller. Core Graphics takes half of all its time for the scenery: eight pictures, most of them empty for the most part. This only looks at what is in them.
#define TWO 0x00ff00ffu
static inline uint32_t mix(uint32_t a, uint32_t b, uint32_t f) { uint32_t n = 256 - f; return ((((a & TWO) * n + (b & TWO) * f) >> 8) & TWO) | ((((a >> 8) & TWO) * n + ((b >> 8) & TWO) * f) & ~TWO); } // f: 0..256
static inline uint32_t less(uint32_t a, uint32_t f) { return ((((a & TWO) * f) >> 8) & TWO) | ((((a >> 8) & TWO) * f) & ~TWO); }
#ifdef __ARM_NEON
/** The same sums, eight numbers at once: two pixels above, two below, and what is there already. */
static inline uint32_t mix4(const uint32_t *up, const uint32_t *dn, uint8_t fx, uint8_t fy) {
  uint32x2_t a = vld1_u32(up), c = vld1_u32(dn); uint8x8_t l = vreinterpret_u8_u32(vzip1_u32(a, c)), r = vreinterpret_u8_u32(vzip2_u32(a, c)), f = vdup_n_u8(fx), g = vdup_n_u8(fy);
  uint8x8_t h = vshrn_n_u16(vmlsl_u8(vmlal_u8(vshll_n_u8(l, 8), r, f), l, f), 8), d = vreinterpret_u8_u32(vdup_lane_u32(vreinterpret_u32_u8(h), 1));
  return vget_lane_u32(vreinterpret_u32_u8(vshrn_n_u16(vmlsl_u8(vmlal_u8(vshll_n_u8(h, 8), d, g), h, g), 8)), 0);
}
#endif
/** All of a picture at x, y in w by h pixels of the screen, and no further than `in` (left, top, right, bottom). False: that is not for here. A pixel belongs to it if its middle does, so two pictures side by side have no seam. flip: it stands on its head, as in a puddle. */
static int blit(Bits *b, Shot i, double x, double y, double w, double h, const double *in, double alpha, int flip) {
  if (!b->screen || !i->ends || b->clipped || b->fresh || w <= 0 || h <= 0 || i->w > w * 2 || i->h > h * 2 || w > i->w * 8.0 || h > i->h * 8.0) return 0;
#ifdef __APPLE__
  char *to = CGBitmapContextGetData(b->g); size_t row = CGBitmapContextGetBytesPerRow(b->g); if (!to) return 0;
#else
  cairo_surface_flush(b->surface); char *to = (char *)cairo_image_surface_get_data(b->surface); size_t row = cairo_image_surface_get_stride(b->surface);
#endif
  int l = (int)ceil(fmax(0, fmax(x, in[0])) - 0.5), t = (int)ceil(fmax(0, fmax(y, in[1])) - 0.5), r = (int)ceil(fmin(b->w, fmin(x + w, in[2])) - 0.5), e = (int)ceil(fmin(b->h, fmin(y + h, in[3])) - 0.5); if (l >= r || t >= e) return 1;
  double kx = i->w / w, ky = i->h / h; uint32_t a = (uint32_t)lround(fmin(1, fmax(0, alpha)) * 256); if (!a) return 1; int64_t step = (int64_t)(kx * 65536), first = (int64_t)floor(((l + 0.5 - x) * kx - 0.5) * 65536); int last = i->w - 1;
  for (int Y = t; Y < e; Y++) {
    double v = (Y + 0.5 - y) * ky - 0.5; if (flip) v = i->h - 1 - v; int y0 = (int)floor(v); uint32_t fy = (uint32_t)((v - y0) * 256); int y1 = y0 + 1; if (y0 < 0) y0 = 0; if (y1 < 0) y1 = 0; if (y0 >= i->h) y0 = i->h - 1; if (y1 >= i->h) y1 = i->h - 1;
    const short *p0 = i->ends + y0 * 2, *p1 = i->ends + y1 * 2; int a0 = p0[0] < p0[1] ? p0[0] : 1 << 20, a1 = p1[0] < p1[1] ? p1[0] : 1 << 20, from = a0 < a1 ? a0 : a1, til = p0[1] > p1[1] ? p0[1] : p1[1]; if (from >= til) continue;
    int X = l, R = r; double q = floor((from - 0.5) / kx + x - 0.5) - 1, z = ceil((til + 0.5) / kx + x - 0.5) + 2; if (q > X) X = (int)q; if (z < R) R = (int)z;
    const uint32_t *up = i->px + (size_t)y0 * i->stride, *dn = i->px + (size_t)y1 * i->stride; uint32_t *out = (uint32_t *)(void *)(to + Y * row); int64_t u = first + step * (X - l);
    for (; X < R; X++, u += step) {
      int c = (int)(u >> 16), d = c + 1; uint32_t s;
#ifdef __ARM_NEON
      if (c >= 0 && d <= last) { // all but the very edge
        uint64_t A, C; memcpy(&A, up + c, 8); memcpy(&C, dn + c, 8); if (!(A | C)) continue; s = (uint32_t)A; if (A != C || s != (uint32_t)(A >> 32)) s = mix4(up + c, dn + c, (uint8_t)(u >> 8), (uint8_t)fy);
        goto lay;
      }
#endif
      if (c < 0) c = 0; if (d < 0) d = 0; if (c > last) c = last; if (d > last) d = last;
      uint32_t A = up[c], B = up[d], C = dn[c], D = dn[d]; if (!(A | B | C | D)) continue;
      s = A; if (A != B || A != C || A != D) { uint32_t fx = (u >> 8) & 255; s = mix(mix(A, B, fx), mix(C, D, fx), fy); }
#ifdef __ARM_NEON
    lay:
#endif
      if (a < 256) s = less(s, a); uint32_t o = s >> 24; if (o == 255) { out[X] = s; continue; }
      o = 255 - o; out[X] = s + less(out[X], o + (o >> 7));
    }
  }
#ifndef __APPLE__
  cairo_surface_mark_dirty(b->surface);
#endif
  return 1;
}
static const double ALL[4] = { -1e9, -1e9, 1e9, 1e9 };
/** The same for a picture as the game asks for it. */
static int blitted(Bits *b, Shot i, double sx, double sy, double sw, double sh, double x, double y, double w, double h) {
  const double *m = b->s.m; if (b->s.blend || m[1] != 0 || m[2] != 0 || m[0] <= 0 || m[3] == 0 || w <= 0 || h <= 0) return 0;
  if (m[3] < 0) { if (sx || sy || sw != i->w || sh != i->h) return 0; double X = x * m[0] + m[4], Y = (y + h) * m[3] + m[5], in[4] = { X, Y, X + w * m[0], Y - h * m[3] }; return blit(b, i, X, Y, w * m[0], -h * m[3], in, b->s.alpha, 1); }
  double kx = w / sw * m[0], ky = h / sh * m[3], X = x * m[0] + m[4], Y = y * m[3] + m[5], in[4] = { X, Y, X + w * m[0], Y + h * m[3] };
  return blit(b, i, X - sx * kx, Y - sy * ky, i->w * kx, i->h * ky, in, b->s.alpha, 0);
}

// ---- the list. The screen's canvas is drawn on another thread than the one that thinks: here the one that thinks writes down what to do. canvas_draw() does it.
enum { L_CONCAT = 1, L_MATRIX, L_NEW, L_MOVE, L_LINE, L_CURVE, L_QUAD, L_CLOSE, L_PAINT, L_CLIP, L_SAVE, L_RESTORE, L_IMAGE, L_CLEAR, L_BOX, L_RIBBON, L_TRACE };
typedef struct { int what, n; } Head; // n: how many bytes follow
static void *note(List *l, int what, size_t n) {
  size_t all = sizeof(Head) + ((n + 7) & ~(size_t)7); if (l->n + all > l->room) { l->room = (l->n + all) * 2; l->at = realloc(l->at, l->room); }
  Head *h = (Head *)(l->at + l->n); h->what = what; h->n = (int)(all - sizeof *h); l->n += all; return h + 1;
}
static void noteN(List *l, int what, int n, const double *v) { memcpy(note(l, what, n * sizeof *v), v, n * sizeof *v); }
#define NOTE(what, ...) if (b->list) { const double v_[] = { __VA_ARGS__ }; noteN(b->list, what, sizeof v_ / sizeof *v_, v_); return; }
typedef struct { Colour fill, stroke; Paint *fillPaint, *strokePaint; double alpha, width, dash[4], box[4]; int cap, join, blend, dashes, isStroke, evenodd; } Brush;
static void noteBrush(Bits *b, int what, int stroke, int evenodd, const double *box) {
  Brush *q = note(b->list, what, sizeof *q); State *s = &b->s; *q = (Brush){ s->fill, s->stroke, paintKeep(s->fillPaint), paintKeep(s->strokePaint), s->alpha, s->width, { 0 }, { 0 }, s->cap, s->join, s->blend, s->dashes, stroke, evenodd }; memcpy(q->dash, s->dash, sizeof q->dash); if (box) memcpy(q->box, box, sizeof q->box);
}
typedef struct { Shot shot; double at[8], alpha; int blend, w, h; } Blit;

// ---- the matrix: [a b c d e f] as in a browser
static void mul(double *m, const double *q) { // m = m * q
  double a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
  m[0] = a * q[0] + c * q[1]; m[1] = b * q[0] + d * q[1]; m[2] = a * q[2] + c * q[3]; m[3] = b * q[2] + d * q[3]; m[4] = a * q[4] + c * q[5] + e; m[5] = b * q[4] + d * q[5] + f;
}
static void concat(Bits *b, const double *q) {
  mul(b->s.m, q); if (b->list) { noteN(b->list, L_CONCAT, 6, q); return; }
#ifdef __APPLE__
  CGContextConcatCTM(b->g, CGAffineTransformMake(q[0], q[1], q[2], q[3], q[4], q[5]));
#else
  cairo_matrix_t m; cairo_matrix_init(&m, q[0], q[1], q[2], q[3], q[4], q[5]); cairo_transform(b->g, &m);
  if (cairo_status(b->g)) { /* a scale of nothing: draw nothing, but go on */ }
#endif
}
static int singular(const double *m) { return fabs(m[0] * m[3] - m[1] * m[2]) < 1e-12; }
static void setMatrix(Bits *b, const double *q) {
  if (b->list) { noteN(b->list, L_MATRIX, 6, q); memcpy(b->s.m, q, sizeof b->s.m); return; }
#ifdef __APPLE__
  double *m = b->s.m; CGAffineTransform now = CGAffineTransformMake(m[0], m[1], m[2], m[3], m[4], m[5]);
  if (!singular(m)) CGContextConcatCTM(b->g, CGAffineTransformInvert(now)); CGContextConcatCTM(b->g, CGAffineTransformMake(q[0], q[1], q[2], q[3], q[4], q[5]));
#else
  cairo_matrix_t m; cairo_matrix_init(&m, q[0], q[1], q[2], q[3], q[4], q[5]); cairo_set_matrix(b->g, &m);
#endif
  memcpy(b->s.m, q, sizeof b->s.m);
}

// ---- the path. On Apple it is kept beside the context, in pixels, because painting there throws the context's own path away
#ifdef __APPLE__
static CGAffineTransform here(Bits *b) { double *m = b->s.m; return CGAffineTransformMake(m[0], m[1], m[2], m[3], m[4], m[5]); }
#define PATH_NEW(b) do { CGPathRelease((b)->path); (b)->path = CGPathCreateMutable(); } while (0)
#endif
static void pathNew(Bits *b) {
  if (b->list) { note(b->list, L_NEW, 0); return; }
#ifdef __APPLE__
  PATH_NEW(b);
#else
  cairo_new_path(b->g);
#endif
}
static void moveTo(Bits *b, double x, double y) {
  NOTE(L_MOVE, x, y)
#ifdef __APPLE__
  CGAffineTransform t = here(b); CGPathMoveToPoint(b->path, &t, x, y);
#else
  cairo_move_to(b->g, x, y);
#endif
}
static void lineTo(Bits *b, double x, double y) {
  NOTE(L_LINE, x, y)
#ifdef __APPLE__
  CGAffineTransform t = here(b); if (CGPathIsEmpty(b->path)) CGPathMoveToPoint(b->path, &t, x, y); else CGPathAddLineToPoint(b->path, &t, x, y);
#else
  cairo_line_to(b->g, x, y);
#endif
}
static void closePath(Bits *b) {
  if (b->list) { note(b->list, L_CLOSE, 0); return; }
#ifdef __APPLE__
  if (!CGPathIsEmpty(b->path)) CGPathCloseSubpath(b->path);
#else
  cairo_close_path(b->g);
#endif
}
static void curveTo(Bits *b, double ax, double ay, double bx, double by, double x, double y) {
  NOTE(L_CURVE, ax, ay, bx, by, x, y)
#ifdef __APPLE__
  CGAffineTransform t = here(b); if (CGPathIsEmpty(b->path)) CGPathMoveToPoint(b->path, &t, ax, ay); CGPathAddCurveToPoint(b->path, &t, ax, ay, bx, by, x, y);
#else
  cairo_curve_to(b->g, ax, ay, bx, by, x, y);
#endif
}
static void quadTo(Bits *b, double cx, double cy, double x, double y) {
  NOTE(L_QUAD, cx, cy, x, y)
#ifdef __APPLE__
  CGAffineTransform t = here(b); if (CGPathIsEmpty(b->path)) CGPathMoveToPoint(b->path, &t, cx, cy); CGPathAddQuadCurveToPoint(b->path, &t, cx, cy, x, y);
#else
  double x0 = cx, y0 = cy; if (cairo_has_current_point(b->g)) cairo_get_current_point(b->g, &x0, &y0);
  cairo_curve_to(b->g, x0 + 2.0 / 3 * (cx - x0), y0 + 2.0 / 3 * (cy - y0), x + 2.0 / 3 * (cx - x), y + 2.0 / 3 * (cy - y), x, y);
#endif
}
/** An arc in short curves, so that both machines draw the same one. */
static void ellipse(Bits *b, double x, double y, double rx, double ry, double rot, double a0, double a1, int back) {
  double sweep = a1 - a0, full = 2 * M_PI; if (!back) { if (sweep >= full) sweep = full; else { sweep = fmod(sweep, full); if (sweep < 0) sweep += full; } } else { if (sweep <= -full) sweep = -full; else { sweep = fmod(sweep, full); if (sweep > 0) sweep -= full; } }
  int n = (int)ceil(fabs(sweep) / (M_PI / 2) - 1e-9); if (n < 1) n = 1; double st = sweep / n, k = 4.0 / 3 * tan(st / 4), c = cos(rot), s = sin(rot);
#define PX(u, v) (x + (u) * rx * c - (v) * ry * s)
#define PY(u, v) (y + (u) * rx * s + (v) * ry * c)
  lineTo(b, PX(cos(a0), sin(a0)), PY(cos(a0), sin(a0)));
  for (int i = 0; i < n; i++) { double p = a0 + st * i, q = p + st, cp = cos(p), sp = sin(p), cq = cos(q), sq = sin(q); curveTo(b, PX(cp - k * sp, sp + k * cp), PY(cp - k * sp, sp + k * cp), PX(cq + k * sq, sq - k * cq), PY(cq + k * sq, sq - k * cq), PX(cq, sq), PY(cq, sq)); }
}
static void rect(Bits *b, double x, double y, double w, double h) { moveTo(b, x, y); lineTo(b, x + w, y); lineTo(b, x + w, y + h); lineTo(b, x, y + h); closePath(b); }

// ---- painting
#ifdef __APPLE__
static const CGBlendMode BLEND[] = { kCGBlendModeNormal, kCGBlendModeMultiply, kCGBlendModeScreen, kCGBlendModeDestinationOut, kCGBlendModeColor, kCGBlendModePlusLighter, kCGBlendModeDestinationOver, kCGBlendModeSourceAtop, kCGBlendModeCopy, kCGBlendModeSourceIn, kCGBlendModeDestinationIn, kCGBlendModeOverlay };
static void drawCG(CGContextRef g, CGImageRef i, double x, double y, double w, double h) { CGContextSaveGState(g); CGContextTranslateCTM(g, x, y + h); CGContextScaleCTM(g, 1, -1); CGContextDrawImage(g, CGRectMake(0, 0, w, h), i); CGContextRestoreGState(g); }
/** Fills whatever is clipped now. */
static void flood(Bits *b, Paint *p) {
  CGContextSetAlpha(b->g, b->s.alpha); CGContextSetBlendMode(b->g, BLEND[b->s.blend]);
  if (p->kind == G_PATTERN) {
    if (!p->shot) return; CGImageRef i = p->shot->its; double w = p->w * p->scale, h = p->h * p->scale; CGRect box = CGContextGetClipBoundingBox(b->g);
    if (w > 0.5 && h > 0.5) for (double y = floor(CGRectGetMinY(box) / h) * h; y < CGRectGetMaxY(box); y += h) for (double x = floor(CGRectGetMinX(box) / w) * w; x < CGRectGetMaxX(box); x += w) drawCG(b->g, i, x, y, w, h);
    return;
  }
  CGFloat c[32], at[8]; for (int i = 0; i < p->n; i++) { c[i * 4] = p->c[i].r; c[i * 4 + 1] = p->c[i].g; c[i * 4 + 2] = p->c[i].b; c[i * 4 + 3] = p->c[i].a; at[i] = p->at[i]; }
  CGColorSpaceRef rgb = CGColorSpaceCreateWithName(kCGColorSpaceSRGB); CGGradientRef gr = CGGradientCreateWithColorComponents(rgb, c, at, p->n); CGColorSpaceRelease(rgb); if (!gr) return;
  CGGradientDrawingOptions all = kCGGradientDrawsBeforeStartLocation | kCGGradientDrawsAfterEndLocation;
  if (p->kind == G_LINEAR) CGContextDrawLinearGradient(b->g, gr, CGPointMake(p->x0, p->y0), CGPointMake(p->x1, p->y1), all); else CGContextDrawRadialGradient(b->g, gr, CGPointMake(p->x0, p->y0), p->r0, CGPointMake(p->x1, p->y1), p->r1, all);
  CGGradientRelease(gr);
}
static void brush(Bits *b, int stroke) {
  Colour c = stroke ? b->s.stroke : b->s.fill; CGContextRef g = b->g; CGContextSetAlpha(g, b->s.alpha); CGContextSetBlendMode(g, BLEND[b->s.blend]);
  if (!stroke) { CGContextSetRGBFillColor(g, c.r, c.g, c.b, c.a); return; }
  CGContextSetRGBStrokeColor(g, c.r, c.g, c.b, c.a); CGContextSetLineWidth(g, b->s.width); CGContextSetLineCap(g, (CGLineCap)b->s.cap); CGContextSetLineJoin(g, (CGLineJoin)b->s.join);
  if (b->s.dashes) { CGFloat d[4]; for (int i = 0; i < b->s.dashes; i++) d[i] = b->s.dash[i]; CGContextSetLineDash(g, 0, d, b->s.dashes); } else CGContextSetLineDash(g, 0, NULL, 0);
}
static void addPath(Bits *b) { // it is in pixels; the context counts in whatever it counts in now
  if (singular(b->s.m)) return; CGAffineTransform t = CGAffineTransformInvert(here(b)); CGPathRef p = CGPathCreateCopyByTransformingPath(b->path, &t); CGContextBeginPath(b->g); CGContextAddPath(b->g, p); CGPathRelease(p);
}
static void paint(Bits *b, int stroke, int evenodd) {
  if (b->list) { noteBrush(b, L_PAINT, stroke, evenodd, NULL); return; }
  if (!b->g || singular(b->s.m) || CGPathIsEmpty(b->path)) return; touched(b); Paint *p = stroke ? b->s.strokePaint : b->s.fillPaint;
  if (p) { CGContextSaveGState(b->g); if (stroke) { brush(b, 1); addPath(b); CGContextReplacePathWithStrokedPath(b->g); CGContextClip(b->g); } else { addPath(b); if (evenodd) CGContextEOClip(b->g); else CGContextClip(b->g); } flood(b, p); CGContextRestoreGState(b->g); return; }
  brush(b, stroke);
  if (!stroke) { // a colour is the same whatever the matrix is: no need to turn the path back
    CGContextSaveGState(b->g); CGContextConcatCTM(b->g, CGAffineTransformInvert(here(b))); CGContextBeginPath(b->g); CGContextAddPath(b->g, b->path); if (evenodd) CGContextEOFillPath(b->g); else CGContextFillPath(b->g); CGContextRestoreGState(b->g); return;
  }
  addPath(b); CGContextStrokePath(b->g);
}
static void clip(Bits *b, int evenodd) {
  NOTE(L_CLIP, evenodd)
  if (!b->g) return; if (singular(b->s.m) || CGPathIsEmpty(b->path)) { CGContextClipToRect(b->g, CGRectZero); return; }
  addPath(b); if (evenodd) CGContextEOClip(b->g); else CGContextClip(b->g);
}
static void push(Bits *b) { if (b->list) { note(b->list, L_SAVE, 0); return; } CGContextSaveGState(b->g); }
static void pop(Bits *b) { if (b->list) { note(b->list, L_RESTORE, 0); return; } CGContextRestoreGState(b->g); }
static void image(Bits *b, Shot i, int ow, int oh, double sx, double sy, double sw, double sh, double x, double y, double w, double h) {
  if (!i || singular(b->s.m) || blitted(b, i, sx, sy, sw, sh, x, y, w, h)) return; touched(b); CGContextSetAlpha(b->g, b->s.alpha); CGContextSetBlendMode(b->g, BLEND[b->s.blend]);
  if (sx == 0 && sy == 0 && sw == ow && sh == oh) { drawCG(b->g, i->its, x, y, w, h); return; }
  CGContextSaveGState(b->g); CGContextClipToRect(b->g, CGRectMake(x, y, w, h)); double kx = w / sw, ky = h / sh; drawCG(b->g, i->its, x - sx * kx, y - sy * ky, ow * kx, oh * ky); CGContextRestoreGState(b->g);
}
static void clear(Bits *b, double x, double y, double w, double h) { NOTE(L_CLEAR, x, y, w, h) touched(b); CGContextClearRect(b->g, CGRectMake(x, y, w, h)); }
#else
static const cairo_operator_t BLEND[] = { CAIRO_OPERATOR_OVER, CAIRO_OPERATOR_MULTIPLY, CAIRO_OPERATOR_SCREEN, CAIRO_OPERATOR_DEST_OUT, CAIRO_OPERATOR_HSL_COLOR, CAIRO_OPERATOR_ADD, CAIRO_OPERATOR_DEST_OVER, CAIRO_OPERATOR_ATOP, CAIRO_OPERATOR_SOURCE, CAIRO_OPERATOR_IN, CAIRO_OPERATOR_DEST_IN, CAIRO_OPERATOR_OVERLAY };
static void brush(Bits *b, int stroke) {
  cairo_t *g = b->g; State *s = &b->s; Paint *p = stroke ? s->strokePaint : s->fillPaint; Colour c = stroke ? s->stroke : s->fill; cairo_set_operator(g, BLEND[s->blend]);
  if (!p) cairo_set_source_rgba(g, c.r, c.g, c.b, c.a * s->alpha);
  else if (p->kind == G_PATTERN) { if (p->shot) { cairo_set_source_surface(g, p->shot->its, 0, 0); cairo_pattern_t *q = cairo_get_source(g); cairo_pattern_set_extend(q, CAIRO_EXTEND_REPEAT); cairo_matrix_t m; cairo_matrix_init_scale(&m, 1 / p->scale, 1 / p->scale); cairo_pattern_set_matrix(q, &m); } }
  else { cairo_pattern_t *q = p->kind == G_LINEAR ? cairo_pattern_create_linear(p->x0, p->y0, p->x1, p->y1) : cairo_pattern_create_radial(p->x0, p->y0, p->r0, p->x1, p->y1, p->r1); for (int i = 0; i < p->n; i++) cairo_pattern_add_color_stop_rgba(q, p->at[i], p->c[i].r, p->c[i].g, p->c[i].b, p->c[i].a * s->alpha); cairo_set_source(g, q); cairo_pattern_destroy(q); }
  if (stroke) { cairo_set_line_width(g, s->width); cairo_set_line_cap(g, (cairo_line_cap_t)s->cap); cairo_set_line_join(g, (cairo_line_join_t)s->join); cairo_set_dash(g, s->dash, s->dashes, 0); }
}
static void paint(Bits *b, int stroke, int evenodd) { if (b->list) { noteBrush(b, L_PAINT, stroke, evenodd, NULL); return; } touched(b); if (!b->g || singular(b->s.m)) return; brush(b, stroke); cairo_set_fill_rule(b->g, evenodd ? CAIRO_FILL_RULE_EVEN_ODD : CAIRO_FILL_RULE_WINDING); if (stroke) cairo_stroke_preserve(b->g); else cairo_fill_preserve(b->g); }
static void clip(Bits *b, int evenodd) { NOTE(L_CLIP, evenodd) if (!b->g) return; cairo_set_fill_rule(b->g, evenodd ? CAIRO_FILL_RULE_EVEN_ODD : CAIRO_FILL_RULE_WINDING); cairo_clip_preserve(b->g); }
static void push(Bits *b) { if (b->list) { note(b->list, L_SAVE, 0); return; } cairo_save(b->g); }
static void pop(Bits *b) { if (b->list) { note(b->list, L_RESTORE, 0); return; } cairo_restore(b->g); }
static void image(Bits *b, Shot i, int ow, int oh, double sx, double sy, double sw, double sh, double x, double y, double w, double h) {
  if (singular(b->s.m) || blitted(b, i, sx, sy, sw, sh, x, y, w, h)) return; touched(b); cairo_path_t *was = cairo_copy_path(b->g); cairo_save(b->g); cairo_new_path(b->g); cairo_set_operator(b->g, BLEND[b->s.blend]); cairo_rectangle(b->g, x, y, w, h); cairo_clip(b->g); cairo_translate(b->g, x, y); cairo_scale(b->g, w / sw, h / sh);
  cairo_set_source_surface(b->g, i->its, -sx, -sy); cairo_pattern_set_filter(cairo_get_source(b->g), CAIRO_FILTER_BILINEAR); cairo_paint_with_alpha(b->g, b->s.alpha); cairo_restore(b->g); cairo_new_path(b->g); cairo_append_path(b->g, was); cairo_path_destroy(was);
}
static void clear(Bits *b, double x, double y, double w, double h) { NOTE(L_CLEAR, x, y, w, h) touched(b); cairo_save(b->g); cairo_new_path(b->g); cairo_set_operator(b->g, CAIRO_OPERATOR_CLEAR); cairo_rectangle(b->g, x, y, w, h); cairo_fill(b->g); cairo_restore(b->g); }
#endif

// ---- the pen: the same sums as hash, noise1, ribbon and trace in src/art/pen.ts. tests: watch/test
static int32_t toInt(double v) { return (int32_t)(int64_t)fmod(trunc(v), 4294967296.0); }
static double hash3(int32_t a, int32_t i) {
  uint32_t h = ((uint32_t)a * 374761393u) ^ ((uint32_t)(i + 1013) * 668265263u) ^ (7919u * 2147483647u);
  h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return h / 4294967296.0;
}
static double noise1(int32_t seed, double x) { double i = floor(x), f = x - i, u = f * f * (3 - 2 * f); return (hash3(seed, (int32_t)i) * (1 - u) + hash3(seed, (int32_t)i + 1) * u) * 2 - 1; }
#define MOST 4096
typedef struct { double pts[MOST * 2], lx[2048], ly[2048], rx[2048], ry[2048]; } Desk; // room to work in, one for each thread. Thread-locals themselves may not be larger than 64 KB on the older watches
static _Thread_local Desk *desk;
#define pts (desk->pts)
static int points(JSContext *js, JSValueConst arr) {
  JSValue l = JS_GetPropertyStr(js, arr, "length"); int n = 0; JS_ToInt32(js, &n, l); JS_FreeValue(js, l); if (n > MOST * 2) n = MOST * 2;
  for (int i = 0; i < n; i++) { JSValue v = JS_GetPropertyUint32(js, arr, i); if (JS_VALUE_GET_TAG(v) == JS_TAG_INT) pts[i] = JS_VALUE_GET_INT(v); else JS_ToFloat64(js, &pts[i], v); JS_FreeValue(js, v); }
  return n / 2;
}
static double num(JSContext *js, int argc, JSValueConst *argv, int i, double def) { double d = def; if (i < argc && !JS_IsUndefined(argv[i])) JS_ToFloat64(js, &d, argv[i]); return d; }

#define ME Bits *b = JS_GetOpaque2(js, self, ctxClass); if (!b) return JS_EXCEPTION; if (!b->g) return JS_UNDEFINED
#define N(i) num(js, argc, argv, i, 0)
#define FN(name) static JSValue js_##name(JSContext *js, JSValueConst self, int argc, JSValueConst *argv)

/** One pen stroke through the points, filled with fillStyle. */
typedef struct { double w, amp, taper, from, to, den; int32_t seed; int closed; } Ink;
/** A line without the points that lie where it goes anyway: less than a tenth of a pixel beside it. At most four in a row, so that what is lost cannot add up. */
typedef struct { Bits *b; double kx, ky, x, y, far; int have, left; } Thin; // k: the last one that was drawn. x, y: the one that waits
static Thin thin(Bits *b) { double s = sqrt(fabs(b->s.m[0] * b->s.m[3] - b->s.m[1] * b->s.m[2])); return (Thin){ .b = b, .far = s > 1e-6 ? 0.1 / s : 0 }; }
static void thinTo(Thin *t, double x, double y) {
  if (t->have) { double ax = t->x - t->kx, ay = t->y - t->ky, bx = x - t->kx, by = y - t->ky, l = bx * bx + by * by, c = ax * by - ay * bx;
    if (t->left < 4 && c * c <= t->far * t->far * l && ax * (x - t->x) + ay * (y - t->y) >= 0) t->left++; else { lineTo(t->b, t->x, t->y); t->kx = t->x; t->ky = t->y; t->left = 0; } }
  t->x = x; t->y = y; t->have = 1;
}
static void thinFrom(Thin *t, double x, double y) { moveTo(t->b, x, y); t->kx = x; t->ky = y; t->have = 0; t->left = 0; }
static void thinEnd(Thin *t) { if (t->have) lineTo(t->b, t->x, t->y); t->have = 0; }
static void ribbon(Bits *b, const double *p, int n, const Ink *k) {
  if (b->list) { noteBrush(b, L_RIBBON, 0, 0, NULL); char *at = note(b->list, 0, sizeof *k + n * 2 * sizeof *p); memcpy(at, k, sizeof *k); memcpy(at + sizeof *k, p, n * 2 * sizeof *p); return; } // a second note with the points
  int closed = k->closed; double w = k->w, amp = k->amp, taper = k->taper, from = k->from, to = k->to, den = k->den; int32_t seed = k->seed;
  double fr = 1 / den; int total = n + (closed ? (int)(2 * den) : 0), a = (int)floor(from * (total - 1)), z = (int)fmin(2040, ceil(to * (total - 1))); if (z - a < 1 || n < 1) return;
  double *lx = desk->lx, *ly = desk->ly, *rx = desk->rx, *ry = desk->ry; int m = 0; double off = closed ? w * 0.35 : 0; const double NC = cos(-0.62), NS = sin(-0.62);
  for (int i = a; i <= z; i++) {
    int i0 = i % n, i1 = closed ? (i + 1) % n : (i + 1 < n ? i + 1 : n - 1), i2 = closed ? (i - 1 + n) % n : (i > 0 ? i - 1 : 0); if (i0 < 0) i0 += n;
    double dx = p[i1 * 2] - p[i2 * 2], dy = p[i1 * 2 + 1] - p[i2 * 2 + 1], l = sqrt(dx * dx + dy * dy); if (l == 0) l = 1; dx /= l; dy /= l;
    double hw = w * 0.5 * (0.62 + 0.62 * fabs(dx * NS - dy * NC)) * (1 + 0.16 * noise1(seed + 5, i * 0.31 * fr)); int e = i - a < z - i ? i - a : z - i;
    if (e < 2 && z - a > 5) hw *= e == 0 ? taper : taper + (1 - taper) * 0.72;
    double over = closed ? ((double)i / total - 0.5) * off : 0, x = p[i0 * 2] + noise1(seed, i * 0.27 * fr) * amp - dy * over, y = p[i0 * 2 + 1] + noise1(seed + 1, i * 0.27 * fr) * amp + dx * over;
    lx[m] = x - dy * hw; ly[m] = y + dx * hw; rx[m] = x + dy * hw; ry[m] = y - dx * hw; m++;
  }
  pathNew(b); Thin t = thin(b); thinFrom(&t, lx[0], ly[0]); for (int i = 1; i < m; i++) thinTo(&t, lx[i], ly[i]); for (int i = m - 1; i >= 0; i--) thinTo(&t, rx[i], ry[i]); thinEnd(&t); closePath(b); paint(b, 0, 0);
}
/** The path of a shape that wobbles. */
typedef struct { double amp, dx, dy, fr; int32_t seed; int closed; } Shake;
static void trace(Bits *b, const double *p, int n, const Shake *k) {
  if (b->list) { char *at = note(b->list, L_TRACE, sizeof *k + n * 2 * sizeof *p); memcpy(at, k, sizeof *k); memcpy(at + sizeof *k, p, n * 2 * sizeof *p); return; }
  pathNew(b); Thin t = thin(b); for (int i = 0; i < n; i++) { double x = p[i * 2] + k->dx, y = p[i * 2 + 1] + k->dy; if (k->amp != 0) { x += noise1(k->seed, i * 0.27 * k->fr) * k->amp; y += noise1(k->seed + 1, i * 0.27 * k->fr) * k->amp; } if (i) thinTo(&t, x, y); else thinFrom(&t, x, y); }
  thinEnd(&t); if (k->closed) closePath(b);
}

static Bits *of(JSValueConst v) { return JS_GetOpaque(v, ctxClass); }
#define ME Bits *b = JS_GetOpaque2(js, self, ctxClass); if (!b) return JS_EXCEPTION; if (!b->g) return JS_UNDEFINED
#define N(i) num(js, argc, argv, i, 0)
#define FN(name) static JSValue js_##name(JSContext *js, JSValueConst self, int argc, JSValueConst *argv)

/** ribbon(p, closed, w, seed, amp, taper, from, to, den) */
FN(ribbon) { ME; int n = points(js, argv[0]); Ink k = { N(2), N(4), num(js, argc, argv, 5, 0.5), N(6), num(js, argc, argv, 7, 1), num(js, argc, argv, 8, 1), toInt(N(3)), JS_ToBool(js, argv[1]) }; ribbon(b, pts, n, &k); return JS_UNDEFINED; }
/** trace(p, closed, seed, amp, dx, dy, fr) */
FN(trace) { ME; int n = points(js, argv[0]); Shake k = { N(3), N(4), N(5), num(js, argc, argv, 6, 1), toInt(N(2)), JS_ToBool(js, argv[1]) }; trace(b, pts, n, &k); return JS_UNDEFINED; }

// ---- what a browser has
FN(size) { Bits *b = JS_GetOpaque2(js, self, ctxClass); if (!b) return JS_EXCEPTION; resize(b, (int)N(0), (int)N(1)); return JS_UNDEFINED; }
FN(save) { ME; if (b->depth < 48) { b->stack[b->depth] = b->s; paintKeep(b->s.fillPaint); paintKeep(b->s.strokePaint); push(b); } b->depth++; return JS_UNDEFINED; }
FN(restore) { ME; if (b->depth > 0) { b->depth--; if (b->depth < 48) { paintFree(b->s.fillPaint); paintFree(b->s.strokePaint); b->s = b->stack[b->depth]; pop(b); } } return JS_UNDEFINED; }
FN(translate) { ME; double q[6] = { 1, 0, 0, 1, N(0), N(1) }; concat(b, q); return JS_UNDEFINED; }
FN(scale) { ME; double x = N(0), y = N(1); if (x == 0) x = 1e-5; if (y == 0) y = 1e-5; double q[6] = { x, 0, 0, y, 0, 0 }; concat(b, q); return JS_UNDEFINED; }
FN(rotate) { ME; double a = N(0), q[6] = { cos(a), sin(a), -sin(a), cos(a), 0, 0 }; concat(b, q); return JS_UNDEFINED; }
FN(transform) { ME; double q[6]; for (int i = 0; i < 6; i++) q[i] = N(i); if (!singular(q)) concat(b, q); return JS_UNDEFINED; }
FN(setTransform) { ME; double q[6] = { 1, 0, 0, 1, 0, 0 }; if (argc >= 6) for (int i = 0; i < 6; i++) q[i] = N(i); else if (argc && JS_IsObject(argv[0])) { static const char *const k[] = { "a", "b", "c", "d", "e", "f" }; for (int i = 0; i < 6; i++) { JSValue v = JS_GetPropertyStr(js, argv[0], k[i]); JS_ToFloat64(js, &q[i], v); JS_FreeValue(js, v); } } if (!singular(q)) setMatrix(b, q); return JS_UNDEFINED; }
FN(getTransform) { ME; static const char *const k[] = { "a", "b", "c", "d", "e", "f" }; JSValue o = JS_NewObject(js); for (int i = 0; i < 6; i++) JS_SetPropertyStr(js, o, k[i], JS_NewFloat64(js, b->s.m[i])); return o; }
FN(beginPath) { ME; pathNew(b); return JS_UNDEFINED; }
FN(closePath) { ME; closePath(b); return JS_UNDEFINED; }
FN(moveTo) { ME; moveTo(b, N(0), N(1)); return JS_UNDEFINED; }
FN(lineTo) { ME; lineTo(b, N(0), N(1)); return JS_UNDEFINED; }
FN(bezierCurveTo) { ME; curveTo(b, N(0), N(1), N(2), N(3), N(4), N(5)); return JS_UNDEFINED; }
FN(quadraticCurveTo) { ME; quadTo(b, N(0), N(1), N(2), N(3)); return JS_UNDEFINED; }
FN(rect) { ME; rect(b, N(0), N(1), N(2), N(3)); return JS_UNDEFINED; }
FN(arc) { ME; ellipse(b, N(0), N(1), N(2), N(2), 0, N(3), N(4), argc > 5 && JS_ToBool(js, argv[5])); return JS_UNDEFINED; }
FN(ellipse) { ME; ellipse(b, N(0), N(1), N(2), N(3), N(4), N(5), N(6), argc > 7 && JS_ToBool(js, argv[7])); return JS_UNDEFINED; }
static int odd(JSContext *js, int argc, JSValueConst *argv) { return argc > 0 && JS_IsString(argv[0]); } // the only word anybody says here is 'evenodd'
FN(fill) { ME; paint(b, 0, odd(js, argc, argv)); return JS_UNDEFINED; }
FN(stroke) { ME; paint(b, 1, 0); return JS_UNDEFINED; }
FN(clip) { ME; clip(b, odd(js, argc, argv)); return JS_UNDEFINED; }
static void box(Bits *b, double x, double y, double w, double h, int stroke) { // leaves the path alone
  if (b->list) { noteBrush(b, L_BOX, stroke, 0, (double[]){ x, y, w, h }); return; }
#ifdef __APPLE__
  Paint *p = stroke ? b->s.strokePaint : b->s.fillPaint; if (singular(b->s.m)) return; touched(b);
  if (!p) { brush(b, stroke); if (stroke) CGContextStrokeRect(b->g, CGRectMake(x, y, w, h)); else CGContextFillRect(b->g, CGRectMake(x, y, w, h)); return; }
  CGMutablePathRef was = b->path; b->path = CGPathCreateMutable(); rect(b, x, y, w, h); paint(b, stroke, 0); CGPathRelease(b->path); b->path = was;
#else
  cairo_path_t *was = cairo_copy_path(b->g); cairo_new_path(b->g); rect(b, x, y, w, h); paint(b, stroke, 0); cairo_new_path(b->g); cairo_append_path(b->g, was); cairo_path_destroy(was);
#endif
}
static JSValue js_box(JSContext *js, JSValueConst self, int argc, JSValueConst *argv, int stroke) { ME; box(b, N(0), N(1), N(2), N(3), stroke); return JS_UNDEFINED; }
FN(fillRect) { return js_box(js, self, argc, argv, 0); }
FN(strokeRect) { return js_box(js, self, argc, argv, 1); }
FN(clearRect) { ME; clear(b, N(0), N(1), N(2), N(3)); return JS_UNDEFINED; }
/** image(ctx, …): as drawImage, with 2, 4 or 8 numbers. */
FN(image) {
  ME; Bits *o = argc ? of(argv[0]) : NULL; if (!o || !o->g || o == b) return JS_UNDEFINED; double sx = 0, sy = 0, sw = o->w, sh = o->h, x, y, w, h;
  if (argc >= 9) { sx = N(1); sy = N(2); sw = N(3); sh = N(4); x = N(5); y = N(6); w = N(7); h = N(8); } else { x = N(1); y = N(2); w = argc >= 5 ? N(3) : sw; h = argc >= 5 ? N(4) : sh; }
  if (sw <= 0 || sh <= 0 || w == 0 || h == 0) return JS_UNDEFINED; Shot i = shotOf(o); if (!i) return JS_UNDEFINED;
  if (b->list) { Blit *t = note(b->list, L_IMAGE, sizeof *t); *t = (Blit){ shotKeep(i), { sx, sy, sw, sh, x, y, w, h }, b->s.alpha, b->s.blend, o->w, o->h }; return JS_UNDEFINED; }
  image(b, i, o->w, o->h, sx, sy, sw, sh, x, y, w, h); return JS_UNDEFINED;
}
FN(setLineDash) { ME; int n = points(js, argv[0]) * 2; if (n > 4) n = 4; b->s.dashes = n; for (int i = 0; i < n; i++) b->s.dash[i] = pts[i]; return JS_UNDEFINED; }

static JSValue paintNew(JSContext *js, Paint **out, int kind) { Paint *p = calloc(1, sizeof *p); p->ref = 1; p->kind = kind; p->scale = 1; JSValue v = JS_NewObjectClass(js, paintClass); JS_SetOpaque(v, p); *out = p; return v; }
FN(createLinearGradient) { Paint *p; JSValue v = paintNew(js, &p, G_LINEAR); p->x0 = N(0); p->y0 = N(1); p->x1 = N(2); p->y1 = N(3); return v; }
FN(createRadialGradient) { Paint *p; JSValue v = paintNew(js, &p, G_RADIAL); p->x0 = N(0); p->y0 = N(1); p->r0 = N(2); p->x1 = N(3); p->y1 = N(4); p->r1 = N(5); return v; }
FN(pattern) { Paint *p; JSValue v = paintNew(js, &p, G_PATTERN); Bits *o = argc ? of(argv[0]) : NULL; if (o && shotOf(o)) { p->shot = shotKeep(o->image); p->w = o->w; p->h = o->h; } return v; }
FN(addColorStop) { Paint *p = JS_GetOpaque2(js, self, paintClass); if (!p) return JS_EXCEPTION; const char *s = JS_ToCString(js, argv[1]); if (!s) return JS_EXCEPTION; if (p->n < 8) { p->at[p->n] = N(0); p->c[p->n++] = colourOf(s); } JS_FreeCString(js, s); return JS_UNDEFINED; }
FN(setScale) { Paint *p = JS_GetOpaque2(js, self, paintClass); if (!p) return JS_EXCEPTION; p->scale = N(0); return JS_UNDEFINED; }

enum { P_FILL, P_STROKE, P_ALPHA, P_WIDTH, P_CAP, P_JOIN, P_BLEND };
static const char *const CAPS[] = { "butt", "round", "square" }, *const JOINS[] = { "miter", "round", "bevel" }, *const BLENDS[] = { "source-over", "multiply", "screen", "destination-out", "color", "lighter", "destination-over", "source-atop", "copy", "source-in", "destination-in", "overlay" };
static int indexOf(const char *const *all, int n, const char *s, int def) { for (int i = 0; i < n; i++) if (!strcmp(all[i], s)) return i; return def; }
static JSValue js_get(JSContext *js, JSValueConst self, int what) {
  Bits *b = JS_GetOpaque2(js, self, ctxClass); if (!b) return JS_EXCEPTION; State *s = &b->s; char t[40]; Colour c;
  switch (what) {
    case P_ALPHA: return JS_NewFloat64(js, s->alpha); case P_WIDTH: return JS_NewFloat64(js, s->width); case P_CAP: return JS_NewString(js, CAPS[s->cap]); case P_JOIN: return JS_NewString(js, JOINS[s->join]); case P_BLEND: return JS_NewString(js, BLENDS[s->blend]);
    default: c = what == P_FILL ? s->fill : s->stroke; snprintf(t, sizeof t, "#%02x%02x%02x%02x", (int)lround(c.r * 255), (int)lround(c.g * 255), (int)lround(c.b * 255), (int)lround(c.a * 255)); return JS_NewString(js, t);
  }
}
static JSValue js_set(JSContext *js, JSValueConst self, JSValueConst v, int what) {
  Bits *b = JS_GetOpaque2(js, self, ctxClass); if (!b) return JS_EXCEPTION; State *s = &b->s; double d;
  if (what == P_ALPHA || what == P_WIDTH) { if (JS_ToFloat64(js, &d, v)) return JS_EXCEPTION; if (what == P_ALPHA) { if (d >= 0 && d <= 1) s->alpha = d; } else if (d > 0) s->width = d; return JS_UNDEFINED; }
  if (what <= P_STROKE) {
    Paint *p = JS_IsObject(v) ? JS_GetOpaque(v, paintClass) : NULL, **at = what == P_FILL ? &s->fillPaint : &s->strokePaint;
    paintKeep(p); paintFree(*at); *at = p; if (p) return JS_UNDEFINED;
  }
  const char *t = JS_ToCString(js, v); if (!t) return JS_EXCEPTION;
  switch (what) { case P_FILL: s->fill = colourOf(t); break; case P_STROKE: s->stroke = colourOf(t); break; case P_CAP: s->cap = indexOf(CAPS, 3, t, s->cap); break; case P_JOIN: s->join = indexOf(JOINS, 3, t, s->join); break; case P_BLEND: s->blend = indexOf(BLENDS, 12, t, 0); break; }
  JS_FreeCString(js, t); return JS_UNDEFINED;
}
FN(newCtx) { Bits *b = calloc(1, sizeof *b); b->ref = 1; JSValue proto = JS_GetPropertyStr(js, self, "prototype"), v = JS_NewObjectProtoClass(js, proto, ctxClass); JS_FreeValue(js, proto); JS_SetOpaque(v, b); resize(b, (int)N(0), (int)N(1)); return v; }
/** A picture goes to the other thread as a number. Whoever gives it has an empty canvas afterwards, so only one thread at a time knows it. */
static JSValue js_give(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { Bits *b = argc ? JS_GetOpaque2(js, argv[0], ctxClass) : NULL; if (!b) return JS_EXCEPTION; if (b->ref != 1) return JS_ThrowInternalError(js, "somebody else has it too"); Bits *e = calloc(1, sizeof *e); e->ref = 1; resize(e, 0, 0); JS_SetOpaque(argv[0], e); return JS_NewFloat64(js, (double)(uintptr_t)b); }
static JSValue js_take(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { double n = num(js, argc, argv, 0, 0); if (n == 0) return JS_UNDEFINED; JSValue v = JS_NewObjectClass(js, ctxClass); JS_SetOpaque(v, (Bits *)(uintptr_t)n); return v; }
static void ctxGone(JSRuntime *rt, JSValueConst v) { bitsFree(JS_GetOpaque(v, ctxClass)); }
static void paintGone(JSRuntime *rt, JSValueConst v) { paintFree(JS_GetOpaque(v, paintClass)); }

#define F(name, n) JS_CFUNC_DEF(#name, n, js_##name)
#define P(name, what) JS_CGETSET_MAGIC_DEF(name, js_get, js_set, what)
static const JSCFunctionListEntry ctxProto[] = {
  F(ribbon, 9), F(trace, 7), F(size, 2), F(save, 0), F(restore, 0), F(translate, 2), F(scale, 2), F(rotate, 1), F(transform, 6), F(setTransform, 6), F(getTransform, 0), F(beginPath, 0), F(closePath, 0), F(moveTo, 2), F(lineTo, 2), F(bezierCurveTo, 6), F(quadraticCurveTo, 4), F(rect, 4), F(arc, 6), F(ellipse, 8), F(fill, 1), F(stroke, 0), F(clip, 1), F(fillRect, 4), F(strokeRect, 4), F(clearRect, 4), F(image, 9), F(setLineDash, 1), F(createLinearGradient, 4), F(createRadialGradient, 6), F(pattern, 1),
  P("fillStyle", P_FILL), P("strokeStyle", P_STROKE), P("globalAlpha", P_ALPHA), P("lineWidth", P_WIDTH), P("lineCap", P_CAP), P("lineJoin", P_JOIN), P("globalCompositeOperation", P_BLEND),
};
static const JSCFunctionListEntry paintProto[] = { F(addColorStop, 2), F(setScale, 1) };

int canvas_init(JSContext *js) {
  if (!desk) desk = malloc(sizeof *desk); // for as long as the thread lives, which is as long as the app
  JSRuntime *rt = JS_GetRuntime(js); JSClassDef c = { "Ctx", .finalizer = ctxGone }, p = { "Paint", .finalizer = paintGone };
  JS_NewClassID(rt, &ctxClass); JS_NewClassID(rt, &paintClass); if (JS_NewClass(rt, ctxClass, &c) || JS_NewClass(rt, paintClass, &p)) return -1;
  JSValue proto = JS_NewObject(js), paints = JS_NewObject(js), make = JS_NewCFunction2(js, js_newCtx, "Ctx", 2, JS_CFUNC_constructor, 0), all = JS_GetGlobalObject(js);
  JS_SetPropertyFunctionList(js, proto, ctxProto, sizeof ctxProto / sizeof *ctxProto); JS_SetPropertyFunctionList(js, paints, paintProto, sizeof paintProto / sizeof *paintProto);
  JS_SetConstructor(js, make, proto); JS_SetClassProto(js, ctxClass, proto); JS_SetClassProto(js, paintClass, paints); JS_SetPropertyStr(js, all, "__Ctx", make); JS_SetPropertyStr(js, all, "__give", JS_NewCFunction(js, js_give, "__give", 1)); JS_SetPropertyStr(js, all, "__take", JS_NewCFunction(js, js_take, "__take", 1)); JS_FreeValue(js, all); return 0;
}

// ---- the thread that draws
struct Screen { Bits real; List lists[2]; int turn; Bits *mine; double matrices[48][6]; int clipped[48]; };
/** From now on this canvas is only written down. */
Screen *canvas_screen(JSValueConst ctx) {
  Bits *b = of(ctx); if (!b || !b->g || b->depth) return NULL; Screen *s = calloc(1, sizeof *s); if (!s) return NULL; s->real = *b; s->real.screen = 1; s->real.image = NULL; s->real.s.fillPaint = s->real.s.strokePaint = NULL; s->mine = b; b->list = &s->lists[0]; b->image = NULL; return s; // b keeps the context, only to know that it has one
}
/** After the last picture, when nobody draws any more. The canvas itself belongs to the game. What was written down and never drawn is drawn now: that lets go of it. */
void canvas_leave(void) { free(desk); desk = NULL; } // the last thing a thread does here
void canvas_off(Screen *s) { if (!s) return; canvas_draw(s, s->turn); s->mine->list = NULL; if (s->real.image) shotFree(s->real.image);
#ifdef __APPLE__
  s->mine->path = s->real.path; // the one who drew has a new one by now, and has let go of the one that the game still knows
#endif
  free(s->lists[0].at); free(s->lists[1].at); free(s); }
/** On the thread that thinks: what it has written goes to the other one, and it gets an empty sheet. The other one must have finished the one before. */
int canvas_turn(Screen *s) { int full = s->turn; s->turn = !full; s->lists[s->turn].n = 0; s->mine->list = &s->lists[s->turn]; return full; }
/** A box full of the same small picture, the squares of the paper: one after the other. */
static int tiled(Bits *b, const Brush *q) {
  const Paint *p = q->fillPaint; const double *m = b->s.m; if (q->isStroke || !p || p->kind != G_PATTERN || !p->shot || q->blend || m[1] != 0 || m[2] != 0 || m[0] <= 0 || m[3] <= 0 || q->box[2] <= 0 || q->box[3] <= 0) return 0;
  double w = p->w * p->scale * m[0], h = p->h * p->scale * m[3], in[4] = { q->box[0] * m[0] + m[4], q->box[1] * m[3] + m[5], 0, 0 }; in[2] = in[0] + q->box[2] * m[0]; in[3] = in[1] + q->box[3] * m[3]; if (w < 16 || h < 16) return 0;
  for (double y = m[5] + floor((fmax(0, in[1]) - m[5]) / h) * h; y < fmin(b->h, in[3]); y += h) for (double x = m[4] + floor((fmax(0, in[0]) - m[4]) / w) * w; x < fmin(b->w, in[2]); x += w) if (!blit(b, p->shot, x, y, w, h, in, q->alpha, 0)) return 0;
  return 1;
}
static void take(State *s, const Brush *q) { s->fill = q->fill; s->stroke = q->stroke; s->fillPaint = q->fillPaint; s->strokePaint = q->strokePaint; s->alpha = q->alpha; s->width = q->width; s->cap = q->cap; s->join = q->join; s->blend = q->blend; s->dashes = q->dashes; memcpy(s->dash, q->dash, sizeof s->dash); }
#include <time.h>
static double P[24], PX[24]; static int PN[24]; static double ms(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
void canvas_report(void) {
#ifdef __ARM_NEON
  static int once; if (!once++) { uint32_t z = 12345, v[4]; int bad = 0; for (int i = 0; i < 300000; i++) { for (int k = 0; k < 4; k++) { z = z * 1664525 + 1013904223; v[k] = z ^ (z >> 13); } uint32_t fx = (z >> 9) & 255, fy = (z >> 20) & 255; if (mix4(v, v + 2, fx, fy) != mix(mix(v[0], v[1], fx), mix(v[2], v[3], fx), fy)) bad++; } fprintf(stderr, "img<5 mix4: %d of 300000 wrong\n", bad); }
#endif
 static const char *W[] = {"img<5%","img5-50","img>50","paint","paintPat","ribbon","box","boxPat","clip","trace","other","stroke"}; for (int i = 0; i < 12; i++) fprintf(stderr, "%s %.2f ms %.0f  ", W[i], P[i] / P[23], PN[i] / P[23]); fprintf(stderr, "\n"); }
void canvas_draw(Screen *s, int which) {
  P[23]++; double t0 = 0; if (P[23] == 300) { canvas_report(); memset(P, 0, sizeof P); memset(PN, 0, sizeof PN); }
  if (!desk) desk = malloc(sizeof *desk); List *l = &s->lists[which]; Bits *b = &s->real; double (*m)[6] = s->matrices;
#ifdef __APPLE__
  if (b->fresh && l->n) { CGContextSaveGState(b->g); CGContextConcatCTM(b->g, CGAffineTransformInvert(CGContextGetCTM(b->g))); CGContextClearRect(b->g, CGRectMake(0, 0, 1, 1)); CGContextRestoreGState(b->g); touched(b); } // the picture before this one is still on its way to the glass: now it gets its own copy, and blit() may write
#endif
  for (size_t i = 0; i < l->n; ) {
    Head *h = (Head *)(l->at + i); const double *v = (const double *)(h + 1); i += sizeof *h + h->n;
    t0 = ms(); int kind = 10; if (h->what == L_IMAGE) { const Blit *t = (const Blit *)v; double dw = fabs(t->at[6] * b->s.m[0]) + fabs(t->at[6] * b->s.m[1]), dh = fabs(t->at[7] * b->s.m[3]) + fabs(t->at[7] * b->s.m[2]), f = fmin(dw, b->w) * fmin(dh, b->h) / (b->w * b->h); kind = f < .05 ? 0 : f < .5 ? 1 : 2; if (f > .5 && P[23] == 200) fprintf(stderr, "big %dx%d -> %.0fx%.0f at %.2f,%.2f a %.2f blend %d\n", t->w, t->h, dw, dh, b->s.m[4] + t->at[4] * b->s.m[0], b->s.m[5] + t->at[5] * b->s.m[3], t->alpha, t->blend); } else if (h->what == L_PAINT) { const Brush *q = (const Brush *)v; kind = q->isStroke ? 11 : q->fillPaint ? 4 : 3; } else if (h->what == L_BOX) { const Brush *q = (const Brush *)v; kind = q->fillPaint ? 7 : 6; } else if (h->what == L_RIBBON) kind = 5; else if (h->what == L_CLIP) kind = 8; else if (h->what == L_TRACE) kind = 9;
    switch (h->what) {
      case L_CONCAT: concat(b, v); break; case L_MATRIX: setMatrix(b, v); break; case L_NEW: pathNew(b); break; case L_MOVE: moveTo(b, v[0], v[1]); break; case L_LINE: lineTo(b, v[0], v[1]); break; case L_CLOSE: closePath(b); break;
      case L_CURVE: curveTo(b, v[0], v[1], v[2], v[3], v[4], v[5]); break; case L_QUAD: quadTo(b, v[0], v[1], v[2], v[3]); break; case L_CLIP: b->clipped = 1; clip(b, v[0] != 0); break; case L_CLEAR: clear(b, v[0], v[1], v[2], v[3]); break;
      case L_SAVE: s->clipped[b->depth] = b->clipped; memcpy(m[b->depth++], b->s.m, sizeof *m); push(b); break; case L_RESTORE: memcpy(b->s.m, m[--b->depth], sizeof *m); b->clipped = s->clipped[b->depth]; pop(b); break;
      case L_IMAGE: { const Blit *t = (const Blit *)v; b->s.alpha = t->alpha; b->s.blend = t->blend; image(b, t->shot, t->w, t->h, t->at[0], t->at[1], t->at[2], t->at[3], t->at[4], t->at[5], t->at[6], t->at[7]); shotFree(t->shot); break; }
      case L_TRACE: trace(b, v + sizeof(Shake) / sizeof *v, (h->n - (int)sizeof(Shake)) / 16, (const Shake *)v); break;
      case L_PAINT: case L_BOX: case L_RIBBON: {
        const Brush *q = (const Brush *)v; take(&b->s, q);
        if (h->what == L_PAINT) paint(b, q->isStroke, q->evenodd); else if (h->what == L_BOX) { if (!tiled(b, q)) box(b, q->box[0], q->box[1], q->box[2], q->box[3], q->isStroke); }
        else { Head *g = (Head *)(l->at + i); const double *w = (const double *)(g + 1); i += sizeof *g + g->n; ribbon(b, w + sizeof(Ink) / sizeof *w, (g->n - (int)sizeof(Ink)) / 16, (const Ink *)w); }
        b->s.fillPaint = b->s.strokePaint = NULL; paintFree(q->fillPaint); paintFree(q->strokePaint); break;
      }
    }
    P[kind] += ms() - t0; PN[kind]++;
  }
}
#ifdef __APPLE__
CGImageRef canvas_image(Screen *s) { s->real.fresh = 1; return CGBitmapContextCreateImage(s->real.g); }
#else
int canvas_png(Screen *s, const char *file) { return cairo_surface_write_to_png(s->real.surface, file); }
#endif
