#include "engine.h"
#include "canvas.h"
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <time.h>

struct Hik { JSRuntime *rt; JSContext *js; JSValue hik, frame, ctx; };
static char wrong[600];
const char *hik_error(void) { return wrong; }

static void complain(JSContext *js) {
  JSValue e = JS_GetException(js), at = JS_GetPropertyStr(js, e, "stack"); const char *m = JS_ToCString(js, e), *s = JS_ToCString(js, at);
  snprintf(wrong, sizeof wrong, "%s\n%s", m ? m : "?", s ? s : ""); JS_FreeCString(js, m); JS_FreeCString(js, s); JS_FreeValue(js, at); JS_FreeValue(js, e);
}
static JSValue say(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { const char *s = argc ? JS_ToCString(js, argv[0]) : NULL; if (s) { fprintf(stderr, "%s\n", s); JS_FreeCString(js, s); } return JS_UNDEFINED; }
static JSValue now(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return JS_NewFloat64(js, t.tv_sec * 1e3 + t.tv_nsec / 1e6); }

/** Calls hik[name](...); the answer is the caller's. */
static JSValue call(Hik *h, const char *name, int argc, JSValueConst *argv) { JSValue f = JS_GetPropertyStr(h->js, h->hik, name), r = JS_Call(h->js, f, h->hik, argc, argv); JS_FreeValue(h->js, f); if (JS_IsException(r)) complain(h->js); return r; }

Hik *hik_open(const char *bundle, size_t length, double w, double ht, double scale, double seed, const char *saved, const char *lang, double dist, int plays) {
  Hik *h = calloc(1, sizeof *h); wrong[0] = 0; h->rt = JS_NewRuntime(); JS_SetMaxStackSize(h->rt, 384 * 1024); h->js = JS_NewContext(h->rt); JSContext *js = h->js; h->hik = h->frame = h->ctx = JS_UNDEFINED;
  JSValue all = JS_GetGlobalObject(js), console = JS_NewObject(js), perf = JS_NewObject(js); for (const char *const *n = (const char *const[]){ "log", "error", "warn", NULL }; *n; n++) JS_SetPropertyStr(js, console, *n, JS_NewCFunction(js, say, *n, 1));
  JS_SetPropertyStr(js, perf, "now", JS_NewCFunction(js, now, "now", 0)); JS_SetPropertyStr(js, all, "console", console); JS_SetPropertyStr(js, all, "performance", perf); canvas_init(js);
  JSValue r = JS_Eval(js, bundle, length, "hik.js", JS_EVAL_TYPE_GLOBAL); int ok = !JS_IsException(r); if (!ok) complain(js); JS_FreeValue(js, r);
  if (ok) {
    h->hik = JS_GetPropertyStr(js, all, "hik"); JSValue a[8] = { JS_NewFloat64(js, w), JS_NewFloat64(js, ht), JS_NewFloat64(js, scale), JS_NewFloat64(js, seed), JS_NewString(js, saved ? saved : ""), JS_NewString(js, lang), JS_NewFloat64(js, dist), JS_NewBool(js, plays) };
    h->ctx = call(h, "open", 8, (JSValueConst *)a); ok = !JS_IsException(h->ctx); for (int i = 0; i < 8; i++) JS_FreeValue(js, a[i]); h->frame = JS_GetPropertyStr(js, h->hik, "frame");
  }
  JS_FreeValue(js, all); if (!ok) { hik_close(h); return NULL; } return h;
}
void hik_close(Hik *h) { if (!h) return; JS_FreeValue(h->js, h->frame); JS_FreeValue(h->js, h->ctx); JS_FreeValue(h->js, h->hik); JS_FreeContext(h->js); JS_FreeRuntime(h->rt); free(h); }
int hik_frame(Hik *h, double seconds, int held) {
  JSValue a[2] = { JS_NewFloat64(h->js, seconds), JS_NewBool(h->js, held) }, r = JS_Call(h->js, h->frame, h->hik, 2, (JSValueConst *)a); if (JS_IsException(r)) { complain(h->js); return -1; }
  int n = 0; JS_ToInt32(h->js, &n, r); JS_FreeValue(h->js, r); return n;
}
void hik_away(Hik *h) { JS_FreeValue(h->js, call(h, "away", 0, NULL)); }
void hik_back(Hik *h) { JS_FreeValue(h->js, call(h, "back", 0, NULL)); }
int hik_metres(Hik *h) { JSValue r = call(h, "metres", 0, NULL); int n = 0; JS_ToInt32(h->js, &n, r); JS_FreeValue(h->js, r); return n; }
double hik_robot(Hik *h) { JSValue r = call(h, "robot", 0, NULL); double n = 0; JS_ToFloat64(h->js, &n, r); JS_FreeValue(h->js, r); return n; }
char *hik_save(Hik *h) { JSValue r = call(h, "save", 0, NULL); const char *s = JS_ToCString(h->js, r); char *t = s ? strdup(s) : NULL; JS_FreeCString(h->js, s); JS_FreeValue(h->js, r); return t; }
#ifdef __APPLE__
CGImageRef hik_image(Hik *h) { return canvas_image(h->js, h->ctx); }
#else
int hik_png(Hik *h, const char *file) { return canvas_png(h->js, h->ctx, file); }
#endif
