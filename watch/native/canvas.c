// A canvas for the watch: the part of CanvasRenderingContext2D that src/art uses, on Core Graphics. On Linux the same file draws with Cairo, for the tests.
// The ink lines (src/art/pen.ts: ribbon, trace) are 9 out of 10 calls when they are drawn point by point. Here a whole line is one call: ribbon(), lay() and blob().
#include "canvas.h"
#include <math.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct { double r, g, b, a; } Colour;
enum { G_LINEAR = 1, G_RADIAL, G_PATTERN };
typedef struct Bits Bits;
typedef struct { int ref, kind, n; double x0, y0, r0, x1, y1, r1, scale; Colour c[8]; double at[8]; Bits *bits; } Paint;
typedef struct { Colour fill, stroke; Paint *fillPaint, *strokePaint; double alpha, width; int cap, join, blend, dashes; double dash[4]; double m[6]; } State;
struct Bits {
  int ref, w, h;
  State s, stack[48]; int depth;
#ifdef __APPLE__
  CGContextRef g; CGImageRef image; CGMutablePathRef path;
#else
  cairo_t *g; cairo_surface_t *surface;
#endif
};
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
static void bitsFree(Bits *b);
static void paintFree(Paint *p) { if (p && --p->ref == 0) { if (p->bits) bitsFree(p->bits); free(p); } }
static Paint *paintKeep(Paint *p) { if (p) p->ref++; return p; }

// ---- the bitmap
static void surfaceOff(Bits *b) {
#ifdef __APPLE__
  if (b->image) CGImageRelease(b->image); if (b->path) CGPathRelease(b->path); if (b->g) CGContextRelease(b->g); b->image = NULL; b->path = NULL; b->g = NULL;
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
static inline void touched(Bits *b) {
#ifdef __APPLE__
  if (b->image) { CGImageRelease(b->image); b->image = NULL; }
#endif
}

// ---- the matrix: [a b c d e f] as in a browser
static void mul(double *m, const double *q) { // m = m * q
  double a = m[0], b = m[1], c = m[2], d = m[3], e = m[4], f = m[5];
  m[0] = a * q[0] + c * q[1]; m[1] = b * q[0] + d * q[1]; m[2] = a * q[2] + c * q[3]; m[3] = b * q[2] + d * q[3]; m[4] = a * q[4] + c * q[5] + e; m[5] = b * q[4] + d * q[5] + f;
}
static void concat(Bits *b, const double *q) {
  mul(b->s.m, q);
#ifdef __APPLE__
  CGContextConcatCTM(b->g, CGAffineTransformMake(q[0], q[1], q[2], q[3], q[4], q[5]));
#else
  cairo_matrix_t m; cairo_matrix_init(&m, q[0], q[1], q[2], q[3], q[4], q[5]); cairo_transform(b->g, &m);
  if (cairo_status(b->g)) { /* a scale of nothing: draw nothing, but go on */ }
#endif
}
static int singular(const double *m) { return fabs(m[0] * m[3] - m[1] * m[2]) < 1e-12; }
static void setMatrix(Bits *b, const double *q) {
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
#ifdef __APPLE__
  PATH_NEW(b);
#else
  cairo_new_path(b->g);
#endif
}
static void moveTo(Bits *b, double x, double y) {
#ifdef __APPLE__
  CGAffineTransform t = here(b); CGPathMoveToPoint(b->path, &t, x, y);
#else
  cairo_move_to(b->g, x, y);
#endif
}
static void lineTo(Bits *b, double x, double y) {
#ifdef __APPLE__
  CGAffineTransform t = here(b); if (CGPathIsEmpty(b->path)) CGPathMoveToPoint(b->path, &t, x, y); else CGPathAddLineToPoint(b->path, &t, x, y);
#else
  cairo_line_to(b->g, x, y);
#endif
}
static void closePath(Bits *b) {
#ifdef __APPLE__
  if (!CGPathIsEmpty(b->path)) CGPathCloseSubpath(b->path);
#else
  cairo_close_path(b->g);
#endif
}
static void curveTo(Bits *b, double ax, double ay, double bx, double by, double x, double y) {
#ifdef __APPLE__
  CGAffineTransform t = here(b); if (CGPathIsEmpty(b->path)) CGPathMoveToPoint(b->path, &t, ax, ay); CGPathAddCurveToPoint(b->path, &t, ax, ay, bx, by, x, y);
#else
  cairo_curve_to(b->g, ax, ay, bx, by, x, y);
#endif
}
static void quadTo(Bits *b, double cx, double cy, double x, double y) {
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
static CGImageRef imageOf(Bits *b) { if (!b->image && b->g) b->image = CGBitmapContextCreateImage(b->g); return b->image; } // made once, and thrown away when somebody draws on it
static void drawCG(CGContextRef g, CGImageRef i, double x, double y, double w, double h) { CGContextSaveGState(g); CGContextTranslateCTM(g, x, y + h); CGContextScaleCTM(g, 1, -1); CGContextDrawImage(g, CGRectMake(0, 0, w, h), i); CGContextRestoreGState(g); }
/** Fills whatever is clipped now. */
static void flood(Bits *b, Paint *p) {
  CGContextSetAlpha(b->g, b->s.alpha); CGContextSetBlendMode(b->g, BLEND[b->s.blend]);
  if (p->kind == G_PATTERN) {
    if (!p->bits || !p->bits->g) return; CGImageRef i = imageOf(p->bits); double w = p->bits->w * p->scale, h = p->bits->h * p->scale; CGRect box = CGContextGetClipBoundingBox(b->g);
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
  if (!b->g || singular(b->s.m) || CGPathIsEmpty(b->path)) return; touched(b); Paint *p = stroke ? b->s.strokePaint : b->s.fillPaint;
  if (p) { CGContextSaveGState(b->g); if (stroke) { brush(b, 1); addPath(b); CGContextReplacePathWithStrokedPath(b->g); CGContextClip(b->g); } else { addPath(b); if (evenodd) CGContextEOClip(b->g); else CGContextClip(b->g); } flood(b, p); CGContextRestoreGState(b->g); return; }
  brush(b, stroke);
  if (!stroke) { // a colour is the same whatever the matrix is: no need to turn the path back
    CGContextSaveGState(b->g); CGContextConcatCTM(b->g, CGAffineTransformInvert(here(b))); CGContextBeginPath(b->g); CGContextAddPath(b->g, b->path); if (evenodd) CGContextEOFillPath(b->g); else CGContextFillPath(b->g); CGContextRestoreGState(b->g); return;
  }
  addPath(b); CGContextStrokePath(b->g);
}
static void clip(Bits *b, int evenodd) {
  if (!b->g) return; if (singular(b->s.m) || CGPathIsEmpty(b->path)) { CGContextClipToRect(b->g, CGRectZero); return; }
  addPath(b); if (evenodd) CGContextEOClip(b->g); else CGContextClip(b->g);
}
static void push(Bits *b) { CGContextSaveGState(b->g); }
static void pop(Bits *b) { CGContextRestoreGState(b->g); }
static void image(Bits *b, Bits *o, double sx, double sy, double sw, double sh, double x, double y, double w, double h) {
  CGImageRef i = imageOf(o); if (!i || singular(b->s.m)) return; touched(b); CGContextSetAlpha(b->g, b->s.alpha); CGContextSetBlendMode(b->g, BLEND[b->s.blend]);
  if (sx == 0 && sy == 0 && sw == o->w && sh == o->h) { drawCG(b->g, i, x, y, w, h); return; }
  CGContextSaveGState(b->g); CGContextClipToRect(b->g, CGRectMake(x, y, w, h)); double kx = w / sw, ky = h / sh; drawCG(b->g, i, x - sx * kx, y - sy * ky, o->w * kx, o->h * ky); CGContextRestoreGState(b->g);
}
static void clear(Bits *b, double x, double y, double w, double h) { touched(b); CGContextClearRect(b->g, CGRectMake(x, y, w, h)); }
#else
static const cairo_operator_t BLEND[] = { CAIRO_OPERATOR_OVER, CAIRO_OPERATOR_MULTIPLY, CAIRO_OPERATOR_SCREEN, CAIRO_OPERATOR_DEST_OUT, CAIRO_OPERATOR_HSL_COLOR, CAIRO_OPERATOR_ADD, CAIRO_OPERATOR_DEST_OVER, CAIRO_OPERATOR_ATOP, CAIRO_OPERATOR_SOURCE, CAIRO_OPERATOR_IN, CAIRO_OPERATOR_DEST_IN, CAIRO_OPERATOR_OVERLAY };
static void brush(Bits *b, int stroke) {
  cairo_t *g = b->g; State *s = &b->s; Paint *p = stroke ? s->strokePaint : s->fillPaint; Colour c = stroke ? s->stroke : s->fill; cairo_set_operator(g, BLEND[s->blend]);
  if (!p) cairo_set_source_rgba(g, c.r, c.g, c.b, c.a * s->alpha);
  else if (p->kind == G_PATTERN) { if (p->bits && p->bits->surface) { cairo_set_source_surface(g, p->bits->surface, 0, 0); cairo_pattern_t *q = cairo_get_source(g); cairo_pattern_set_extend(q, CAIRO_EXTEND_REPEAT); cairo_matrix_t m; cairo_matrix_init_scale(&m, 1 / p->scale, 1 / p->scale); cairo_pattern_set_matrix(q, &m); } }
  else { cairo_pattern_t *q = p->kind == G_LINEAR ? cairo_pattern_create_linear(p->x0, p->y0, p->x1, p->y1) : cairo_pattern_create_radial(p->x0, p->y0, p->r0, p->x1, p->y1, p->r1); for (int i = 0; i < p->n; i++) cairo_pattern_add_color_stop_rgba(q, p->at[i], p->c[i].r, p->c[i].g, p->c[i].b, p->c[i].a * s->alpha); cairo_set_source(g, q); cairo_pattern_destroy(q); }
  if (stroke) { cairo_set_line_width(g, s->width); cairo_set_line_cap(g, (cairo_line_cap_t)s->cap); cairo_set_line_join(g, (cairo_line_join_t)s->join); cairo_set_dash(g, s->dash, s->dashes, 0); }
}
static void paint(Bits *b, int stroke, int evenodd) { if (!b->g || singular(b->s.m)) return; brush(b, stroke); cairo_set_fill_rule(b->g, evenodd ? CAIRO_FILL_RULE_EVEN_ODD : CAIRO_FILL_RULE_WINDING); if (stroke) cairo_stroke_preserve(b->g); else cairo_fill_preserve(b->g); }
static void clip(Bits *b, int evenodd) { if (!b->g) return; cairo_set_fill_rule(b->g, evenodd ? CAIRO_FILL_RULE_EVEN_ODD : CAIRO_FILL_RULE_WINDING); cairo_clip_preserve(b->g); }
static void push(Bits *b) { cairo_save(b->g); }
static void pop(Bits *b) { cairo_restore(b->g); }
static void image(Bits *b, Bits *o, double sx, double sy, double sw, double sh, double x, double y, double w, double h) {
  if (singular(b->s.m)) return; cairo_path_t *was = cairo_copy_path(b->g); cairo_save(b->g); cairo_new_path(b->g); cairo_set_operator(b->g, BLEND[b->s.blend]); cairo_rectangle(b->g, x, y, w, h); cairo_clip(b->g); cairo_translate(b->g, x, y); cairo_scale(b->g, w / sw, h / sh);
  cairo_surface_flush(o->surface); cairo_set_source_surface(b->g, o->surface, -sx, -sy); cairo_pattern_set_filter(cairo_get_source(b->g), CAIRO_FILTER_BILINEAR); cairo_paint_with_alpha(b->g, b->s.alpha); cairo_restore(b->g); cairo_new_path(b->g); cairo_append_path(b->g, was); cairo_path_destroy(was);
}
static void clear(Bits *b, double x, double y, double w, double h) { cairo_save(b->g); cairo_new_path(b->g); cairo_set_operator(b->g, CAIRO_OPERATOR_CLEAR); cairo_rectangle(b->g, x, y, w, h); cairo_fill(b->g); cairo_restore(b->g); }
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

static Bits *of(JSValueConst v) { return JS_GetOpaque(v, ctxClass); }
#define ME Bits *b = JS_GetOpaque2(js, self, ctxClass); if (!b) return JS_EXCEPTION; if (!b->g) return JS_UNDEFINED
#define N(i) num(js, argc, argv, i, 0)
#define FN(name) static JSValue js_##name(JSContext *js, JSValueConst self, int argc, JSValueConst *argv)

/** ribbon(p, closed, w, seed, amp, taper, from, to, den): one pen stroke through the points, filled with fillStyle. */
FN(ribbon) {
  ME; int n = points(js, argv[0]), closed = JS_ToBool(js, argv[1]); double w = N(2), amp = N(4), taper = num(js, argc, argv, 5, 0.5), from = N(6), to = num(js, argc, argv, 7, 1), den = num(js, argc, argv, 8, 1); int32_t seed = toInt(N(3));
  double fr = 1 / den; int total = n + (closed ? (int)(2 * den) : 0), a = (int)floor(from * (total - 1)), z = (int)fmin(2040, ceil(to * (total - 1))); if (z - a < 1 || n < 1) return JS_UNDEFINED;
  double *lx = desk->lx, *ly = desk->ly, *rx = desk->rx, *ry = desk->ry; int m = 0; double off = closed ? w * 0.35 : 0; const double NC = cos(-0.62), NS = sin(-0.62);
  for (int i = a; i <= z; i++) {
    int i0 = i % n, i1 = closed ? (i + 1) % n : (i + 1 < n ? i + 1 : n - 1), i2 = closed ? (i - 1 + n) % n : (i > 0 ? i - 1 : 0); if (i0 < 0) i0 += n;
    double dx = pts[i1 * 2] - pts[i2 * 2], dy = pts[i1 * 2 + 1] - pts[i2 * 2 + 1], l = sqrt(dx * dx + dy * dy); if (l == 0) l = 1; dx /= l; dy /= l;
    double hw = w * 0.5 * (0.62 + 0.62 * fabs(dx * NS - dy * NC)) * (1 + 0.16 * noise1(seed + 5, i * 0.31 * fr)); int e = i - a < z - i ? i - a : z - i;
    if (e < 2 && z - a > 5) hw *= e == 0 ? taper : taper + (1 - taper) * 0.72;
    double over = closed ? ((double)i / total - 0.5) * off : 0, x = pts[i0 * 2] + noise1(seed, i * 0.27 * fr) * amp - dy * over, y = pts[i0 * 2 + 1] + noise1(seed + 1, i * 0.27 * fr) * amp + dx * over;
    lx[m] = x - dy * hw; ly[m] = y + dx * hw; rx[m] = x + dy * hw; ry[m] = y - dx * hw; m++;
  }
  pathNew(b); moveTo(b, lx[0], ly[0]); for (int i = 1; i < m; i++) lineTo(b, lx[i], ly[i]); for (int i = m - 1; i >= 0; i--) lineTo(b, rx[i], ry[i]); closePath(b); paint(b, 0, 0); return JS_UNDEFINED;
}
/** trace(p, closed, seed, amp, dx, dy, fr): the path of a shape that wobbles. */
FN(trace) {
  ME; int n = points(js, argv[0]), closed = JS_ToBool(js, argv[1]); int32_t seed = toInt(N(2)); double amp = N(3), dx = N(4), dy = N(5), fr = num(js, argc, argv, 6, 1);
  pathNew(b); for (int k = 0; k < n; k++) { double x = pts[k * 2] + dx, y = pts[k * 2 + 1] + dy; if (amp != 0) { x += noise1(seed, k * 0.27 * fr) * amp; y += noise1(seed + 1, k * 0.27 * fr) * amp; } if (k) lineTo(b, x, y); else moveTo(b, x, y); }
  if (closed) closePath(b); return JS_UNDEFINED;
}
/** through(p): a new path through the points, straight from one to the next. */
FN(through) { ME; int n = points(js, argv[0]); pathNew(b); for (int k = 0; k < n; k++) if (k) lineTo(b, pts[k * 2], pts[k * 2 + 1]); else moveTo(b, pts[0], pts[1]); return JS_UNDEFINED; }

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
static JSValue js_box(JSContext *js, JSValueConst self, int argc, JSValueConst *argv, int stroke) { // fillRect and strokeRect leave the path alone
  ME; double x = N(0), y = N(1), w = N(2), h = N(3);
#ifdef __APPLE__
  Paint *p = stroke ? b->s.strokePaint : b->s.fillPaint; if (singular(b->s.m)) return JS_UNDEFINED; touched(b);
  if (!p) { brush(b, stroke); if (stroke) CGContextStrokeRect(b->g, CGRectMake(x, y, w, h)); else CGContextFillRect(b->g, CGRectMake(x, y, w, h)); return JS_UNDEFINED; }
  CGMutablePathRef was = b->path; b->path = CGPathCreateMutable(); rect(b, x, y, w, h); paint(b, stroke, 0); CGPathRelease(b->path); b->path = was;
#else
  cairo_path_t *was = cairo_copy_path(b->g); cairo_new_path(b->g); rect(b, x, y, w, h); paint(b, stroke, 0); cairo_new_path(b->g); cairo_append_path(b->g, was); cairo_path_destroy(was);
#endif
  return JS_UNDEFINED;
}
FN(fillRect) { return js_box(js, self, argc, argv, 0); }
FN(strokeRect) { return js_box(js, self, argc, argv, 1); }
FN(clearRect) { ME; clear(b, N(0), N(1), N(2), N(3)); return JS_UNDEFINED; }
/** image(ctx, …): as drawImage, with 2, 4 or 8 numbers. */
FN(image) {
  ME; Bits *o = argc ? of(argv[0]) : NULL; if (!o || !o->g || o == b) return JS_UNDEFINED; double sx = 0, sy = 0, sw = o->w, sh = o->h, x, y, w, h;
  if (argc >= 9) { sx = N(1); sy = N(2); sw = N(3); sh = N(4); x = N(5); y = N(6); w = N(7); h = N(8); } else { x = N(1); y = N(2); w = argc >= 5 ? N(3) : sw; h = argc >= 5 ? N(4) : sh; }
  if (sw <= 0 || sh <= 0 || w == 0 || h == 0) return JS_UNDEFINED; image(b, o, sx, sy, sw, sh, x, y, w, h); return JS_UNDEFINED;
}
FN(setLineDash) { ME; int n = points(js, argv[0]) * 2; if (n > 4) n = 4; b->s.dashes = n; for (int i = 0; i < n; i++) b->s.dash[i] = pts[i]; return JS_UNDEFINED; }

static JSValue paintNew(JSContext *js, Paint **out, int kind) { Paint *p = calloc(1, sizeof *p); p->ref = 1; p->kind = kind; p->scale = 1; JSValue v = JS_NewObjectClass(js, paintClass); JS_SetOpaque(v, p); *out = p; return v; }
FN(createLinearGradient) { Paint *p; JSValue v = paintNew(js, &p, G_LINEAR); p->x0 = N(0); p->y0 = N(1); p->x1 = N(2); p->y1 = N(3); return v; }
FN(createRadialGradient) { Paint *p; JSValue v = paintNew(js, &p, G_RADIAL); p->x0 = N(0); p->y0 = N(1); p->r0 = N(2); p->x1 = N(3); p->y1 = N(4); p->r1 = N(5); return v; }
FN(pattern) { Paint *p; JSValue v = paintNew(js, &p, G_PATTERN); Bits *o = argc ? of(argv[0]) : NULL; if (o) { o->ref++; p->bits = o; } return v; }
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
  F(ribbon, 9), F(trace, 7), F(through, 1), F(size, 2), F(save, 0), F(restore, 0), F(translate, 2), F(scale, 2), F(rotate, 1), F(transform, 6), F(setTransform, 6), F(getTransform, 0), F(beginPath, 0), F(closePath, 0), F(moveTo, 2), F(lineTo, 2), F(bezierCurveTo, 6), F(quadraticCurveTo, 4), F(rect, 4), F(arc, 6), F(ellipse, 8), F(fill, 1), F(stroke, 0), F(clip, 1), F(fillRect, 4), F(strokeRect, 4), F(clearRect, 4), F(image, 9), F(setLineDash, 1), F(createLinearGradient, 4), F(createRadialGradient, 6), F(pattern, 1),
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
#ifdef __APPLE__
CGImageRef canvas_image(JSContext *js, JSValueConst v) { Bits *b = of(v); return b && b->g ? CGBitmapContextCreateImage(b->g) : NULL; }
#else
int canvas_png(JSContext *js, JSValueConst v, const char *file) { Bits *b = of(v); return b && b->g ? cairo_surface_write_to_png(b->surface, file) : -1; }
#endif
