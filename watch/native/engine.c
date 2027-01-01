#include "engine.h"
#include "canvas.h"
void sound_init(JSContext *js, JSValue all);
#include <stdlib.h>
#include <string.h>
#include <stdio.h>
#include <math.h>
#include <time.h>
#include <pthread.h>
#ifdef __APPLE__
#include <pthread/qos.h>
#endif

/** Letters between the two threads: jobs one way, pictures the other. */
typedef struct Letter { struct Letter *next; char text[]; } Letter;
typedef struct { pthread_mutex_t lock; pthread_cond_t moved; Letter *jobs, *plans, *done, *mail; Outside out; /* jobs: scenery, which goes before the plans */ int busy, end, runs; pthread_t thread; char *bundle, *lang; size_t length; } Post;
/** The one that draws. next: which list it has to draw, or -1: it has nothing to do. */
typedef struct { pthread_mutex_t lock; pthread_cond_t moved; pthread_t thread; Screen *screen; int next, busy, end, runs; Shown shown; void *whom; } Easel;
struct Hik { JSRuntime *rt; JSContext *js; JSValue hik, frame, ctx; Post *post; Easel *easel; };
static _Thread_local char wrong[600];
const char *hik_error(void) { return wrong; }
static void put(Letter **at, const char *text) { size_t n = strlen(text) + 1; Letter *l = malloc(sizeof *l + n); l->next = NULL; memcpy(l->text, text, n); while (*at) at = &(*at)->next; *at = l; }
static Letter *get(Letter **at) { Letter *l = *at; if (l) *at = l->next; return l; }

static void complain(JSContext *js) {
  JSValue e = JS_GetException(js), at = JS_GetPropertyStr(js, e, "stack"); const char *m = JS_ToCString(js, e), *s = JS_ToCString(js, at);
  snprintf(wrong, sizeof wrong, "%s\n%s", m ? m : "?", s ? s : ""); JS_FreeCString(js, m); JS_FreeCString(js, s); JS_FreeValue(js, at); JS_FreeValue(js, e);
}
static JSValue say(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { const char *s = argc ? JS_ToCString(js, argv[0]) : NULL; if (s) { fprintf(stderr, "%s\n", s); JS_FreeCString(js, s); } return JS_UNDEFINED; }
static JSValue now(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return JS_NewFloat64(js, t.tv_sec * 1e3 + t.tv_nsec / 1e6); }

/** Calls hik[name](...); the answer is the caller's. */
static JSValue call(Hik *h, const char *name, int argc, JSValueConst *argv) { JSValue f = JS_GetPropertyStr(h->js, h->hik, name), r = JS_Call(h->js, f, h->hik, argc, argv); JS_FreeValue(h->js, f); if (JS_IsException(r)) complain(h->js); return r; }

static double ms(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
/** For the tests: HIK_LATE=4 makes the helper four times slower. A watch is, and only then does it show who waits for whom. */
static void lag(int begins) {
#ifndef __APPLE__
  static double from; static double times = -1; if (times < 0) { const char *t = getenv("HIK_LATE"); times = t ? atof(t) - 1 : 0; } if (!begins && times > 0) nanosleep(&(struct timespec){ (time_t)((ms() - from) * times / 1e3), (long)(fmod((ms() - from) * times, 1e3) * 1e6) }, NULL); from = ms();
#endif
}
static Post *postOf(JSContext *js) { return JS_GetContextOpaque(js); }
static JSValue ask(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { Post *p = postOf(js); const char *s = JS_ToCString(js, argv[0]); if (!s) return JS_EXCEPTION; pthread_mutex_lock(&p->lock); put(argc > 1 && JS_ToBool(js, argv[1]) ? &p->jobs : &p->plans, s); pthread_cond_broadcast(&p->moved); pthread_mutex_unlock(&p->lock); JS_FreeCString(js, s); return JS_UNDEFINED; }
static JSValue fetch(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) {
  Post *p = postOf(js); int wait = argc && JS_ToBool(js, argv[0]); pthread_mutex_lock(&p->lock); while (wait && !p->done && (p->jobs || p->plans || p->busy)) pthread_cond_wait(&p->moved, &p->lock);
  Letter *l = get(&p->done); pthread_mutex_unlock(&p->lock); if (!l) return JS_UNDEFINED; JSValue v = JS_NewString(js, l->text); free(l); return v;
}
/** back(key): takes a piece of scenery out of the queue again, if nobody has begun with it. */
static JSValue back(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) {
  Post *p = postOf(js); const char *key = JS_ToCString(js, argv[0]); if (!key) return JS_EXCEPTION; char start[200]; snprintf(start, sizeof start, "{\"paint\":{\"key\":\"%s\"", key); JS_FreeCString(js, key); int found = 0;
  pthread_mutex_lock(&p->lock); for (Letter **at = &p->jobs; *at; at = &(*at)->next) if (!strncmp((*at)->text, start, strlen(start))) { Letter *l = *at; *at = l->next; free(l); found = 1; break; } pthread_mutex_unlock(&p->lock); return JS_NewBool(js, found);
}
/** In the helper, while it makes a plan: more() is the next piece of scenery, answer(text) sends it off. */
static JSValue more(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { lag(0); Post *p = postOf(js); pthread_mutex_lock(&p->lock); Letter *l = get(&p->jobs); pthread_mutex_unlock(&p->lock); if (!l) return JS_UNDEFINED; JSValue v = JS_NewString(js, l->text); free(l); return v; }
static JSValue answer(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { Post *p = postOf(js); const char *s = JS_ToCString(js, argv[0]); if (!s) return JS_EXCEPTION; lag(0); pthread_mutex_lock(&p->lock); put(&p->done, s); pthread_cond_broadcast(&p->moved); pthread_mutex_unlock(&p->lock); JS_FreeCString(js, s); return JS_UNDEFINED; }
/** The scoreboard: send(id, url, body), mail() is an answer that has come, key(drop) and sign(text) are bytes or nothing. */
static JSValue sendOut(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) {
  Post *p = postOf(js); int id = 0; JS_ToInt32(js, &id, argv[0]); const char *url = JS_ToCString(js, argv[1]), *body = argc > 2 && JS_IsString(argv[2]) ? JS_ToCString(js, argv[2]) : NULL;
  if (url && p->out.send) p->out.send(p->out.whom, id, url, body); JS_FreeCString(js, url); if (body) JS_FreeCString(js, body); return JS_UNDEFINED;
}
static JSValue mail(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { Post *p = postOf(js); pthread_mutex_lock(&p->lock); Letter *l = get(&p->mail); pthread_mutex_unlock(&p->lock); if (!l) return JS_UNDEFINED; JSValue v = JS_NewString(js, l->text); free(l); return v; }
static JSValue list(JSContext *js, const unsigned char *b, int n) { JSValue a = JS_NewArray(js); for (int i = 0; i < n; i++) JS_SetPropertyUint32(js, a, i, JS_NewInt32(js, b[i])); return a; }
static JSValue key(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { Post *p = postOf(js); unsigned char b[65]; return p->out.key && p->out.key(p->out.whom, argc && JS_ToBool(js, argv[0]), b) ? list(js, b, 65) : JS_UNDEFINED; }
static JSValue sign(JSContext *js, JSValueConst self, int argc, JSValueConst *argv) { Post *p = postOf(js); unsigned char b[64]; size_t n; const char *s = JS_ToCStringLen(js, &n, argv[0]); if (!s) return JS_EXCEPTION; int ok = p->out.sign && p->out.sign(p->out.whom, s, n, b); JS_FreeCString(js, s); return ok ? list(js, b, 64) : JS_UNDEFINED; }
static void pending(JSRuntime *rt) { JSContext *c; while (JS_ExecutePendingJob(rt, &c) > 0) {} }

/** Something that the watch did not have: memory, or a thread. */
static int lacks(const char *what) { snprintf(wrong, sizeof wrong, "no %s left", what); return 0; }
/** An engine with the bundle in it: the one that plays, or the one that helps. */
static int engine(Hik *h, const char *bundle, size_t length, Post *post, int helps) {
  h->rt = JS_NewRuntime(); h->js = h->rt ? JS_NewContext(h->rt) : NULL; if (!h->js) return lacks("memory"); JS_SetMaxStackSize(h->rt, 384 * 1024); JSContext *js = h->js; h->hik = h->frame = h->ctx = JS_UNDEFINED; JS_SetContextOpaque(js, post);
  JSValue all = JS_GetGlobalObject(js), console = JS_NewObject(js), perf = JS_NewObject(js); for (const char *const *n = (const char *const[]){ "log", "error", "warn", NULL }; *n; n++) JS_SetPropertyStr(js, console, *n, JS_NewCFunction(js, say, *n, 1));
  JS_SetPropertyStr(js, perf, "now", JS_NewCFunction(js, now, "now", 0)); JS_SetPropertyStr(js, all, "console", console); JS_SetPropertyStr(js, all, "performance", perf); canvas_init(js);
  if (helps) { JS_SetPropertyStr(js, all, "__more", JS_NewCFunction(js, more, "__more", 0)); JS_SetPropertyStr(js, all, "__answer", JS_NewCFunction(js, answer, "__answer", 1)); }
  else { sound_init(js, all); JS_SetPropertyStr(js, all, "__back", JS_NewCFunction(js, back, "__back", 1)); JS_SetPropertyStr(js, all, "__post", JS_NewCFunction(js, ask, "__post", 2)); JS_SetPropertyStr(js, all, "__fetch", JS_NewCFunction(js, fetch, "__fetch", 1));
    if (post->out.send) { JS_SetPropertyStr(js, all, "__send", JS_NewCFunction(js, sendOut, "__send", 3)); JS_SetPropertyStr(js, all, "__mail", JS_NewCFunction(js, mail, "__mail", 0)); JS_SetPropertyStr(js, all, "__key", JS_NewCFunction(js, key, "__key", 1)); JS_SetPropertyStr(js, all, "__sign", JS_NewCFunction(js, sign, "__sign", 1)); } }
  JSValue r = JS_Eval(js, bundle, length, "hik.js", JS_EVAL_TYPE_GLOBAL); int ok = !JS_IsException(r); if (!ok) complain(js); JS_FreeValue(js, r); if (ok) h->hik = JS_GetPropertyStr(js, all, "hik"); JS_FreeValue(js, all); return ok;
}
static void engineOff(Hik *h) { if (!h->js) { if (h->rt) JS_FreeRuntime(h->rt); return; } JS_FreeValue(h->js, h->frame); JS_FreeValue(h->js, h->ctx); JS_FreeValue(h->js, h->hik); JS_FreeContext(h->js); JS_FreeRuntime(h->rt); }

static void *painter(void *of) {
  Post *p = of; Hik h = { 0 }; int ok = engine(&h, p->bundle, p->length, p, 1);
  if (ok) { JSValue l = JS_NewString(h.js, p->lang), r = call(&h, "helps", 1, (JSValueConst *)&l); ok = !JS_IsException(r); JS_FreeValue(h.js, r); JS_FreeValue(h.js, l); pending(h.rt); }
  pthread_mutex_lock(&p->lock);
  for (;;) {
    while (!p->jobs && !p->plans && !p->end) pthread_cond_wait(&p->moved, &p->lock); if (p->end) break; Letter *job = get(p->jobs ? &p->jobs : &p->plans); p->busy = 1; pthread_mutex_unlock(&p->lock);
    const char *text = NULL; JSValue r = JS_UNDEFINED; lag(1); if (ok) { JSValue j = JS_NewString(h.js, job->text); r = call(&h, "work", 1, (JSValueConst *)&j); JS_FreeValue(h.js, j); if (JS_IsException(r)) { fprintf(stderr, "painter: %s\n", wrong); ok = 0; } else text = JS_ToCString(h.js, r); pending(h.rt); }
    lag(0); pthread_mutex_lock(&p->lock); if (text) put(&p->done, text); p->busy = 0; pthread_cond_broadcast(&p->moved); pthread_mutex_unlock(&p->lock); if (text) JS_FreeCString(h.js, text); JS_FreeValue(h.js, r); free(job); pthread_mutex_lock(&p->lock);
  }
  pthread_mutex_unlock(&p->lock); engineOff(&h); canvas_leave(); return NULL;
}

static void *drawer(void *of) {
  Easel *e = of; pthread_mutex_lock(&e->lock);
  for (;;) {
    while (e->next < 0 && !e->end) pthread_cond_wait(&e->moved, &e->lock); if (e->next < 0) break; int n = e->next; e->next = -1; e->busy = 1; Shown shown = e->shown; void *whom = e->whom; pthread_mutex_unlock(&e->lock);
    double from = ms(); canvas_draw(e->screen, n);
#ifdef __APPLE__
    if (shown) { CGImageRef i = canvas_image(e->screen); shown(whom, i, ms() - from); CGImageRelease(i); }
#else
    if (shown) shown(whom, NULL, ms() - from);
#endif
    pthread_mutex_lock(&e->lock); e->busy = 0; pthread_cond_broadcast(&e->moved);
  }
  pthread_mutex_unlock(&e->lock); canvas_leave(); return NULL;
}
static void rested(Easel *e) { while (e->next >= 0 || e->busy) pthread_cond_wait(&e->moved, &e->lock); }
void hik_show(Hik *h, Shown shown, void *whom) { Easel *e = h->easel; pthread_mutex_lock(&e->lock); rested(e); e->shown = shown; e->whom = whom; e->next = canvas_turn(e->screen); pthread_cond_broadcast(&e->moved); pthread_mutex_unlock(&e->lock); }
static int begin(pthread_t *t, void *(*run)(void *), void *with, int soon) {
  pthread_attr_t a; pthread_attr_init(&a); pthread_attr_setstacksize(&a, 4 << 20);
#ifdef __APPLE__
  pthread_attr_set_qos_class_np(&a, soon ? QOS_CLASS_USER_INTERACTIVE : QOS_CLASS_UTILITY, 0);
#endif
  int ok = !pthread_create(t, &a, run, with); pthread_attr_destroy(&a); return ok;
}

Hik *hik_open(const char *bundle, size_t length, double w, double ht, double scale, double seed, const char *saved, const char *lang, double dist, int plays, const Outside *outside) {
  wrong[0] = 0; Hik *h = calloc(1, sizeof *h); Post *p = calloc(1, sizeof *p); if (!h || !p) { lacks("memory"); free(h); free(p); return NULL; }
  if (outside) p->out = *outside; h->post = p; pthread_mutex_init(&p->lock, NULL); pthread_cond_init(&p->moved, NULL); int ok = engine(h, bundle, length, p, 0); JSContext *js = h->js;
  if (ok) { p->bundle = malloc(length + 1); p->lang = strdup(lang); if (!p->bundle || !p->lang) ok = lacks("memory"); }
  if (ok) { memcpy(p->bundle, bundle, length); p->bundle[length] = 0; p->length = length; ok = p->runs = begin(&p->thread, painter, p, 0); if (!ok) lacks("thread"); }
  if (ok) {
    JSValue v[8] = { JS_NewFloat64(js, w), JS_NewFloat64(js, ht), JS_NewFloat64(js, scale), JS_NewFloat64(js, seed), JS_NewString(js, saved ? saved : ""), JS_NewString(js, lang), JS_NewFloat64(js, dist), JS_NewBool(js, plays) };
    h->ctx = call(h, "open", 8, (JSValueConst *)v); ok = !JS_IsException(h->ctx); for (int i = 0; i < 8; i++) JS_FreeValue(js, v[i]); h->frame = JS_GetPropertyStr(js, h->hik, "frame"); pending(h->rt);
  }
  if (ok) {
    Easel *e = calloc(1, sizeof *e); ok = e ? 1 : lacks("memory");
    if (ok) { pthread_mutex_init(&e->lock, NULL); pthread_cond_init(&e->moved, NULL); e->next = -1; e->screen = canvas_screen(h->ctx); h->easel = e; ok = e->screen ? 1 : lacks("canvas"); }
    if (ok) { ok = e->runs = begin(&e->thread, drawer, e, 1); if (!ok) lacks("thread"); }
  }
  if (!ok) { hik_close(h); return NULL; } return h;
}
/** After a mistake, before another one is opened. A picture that was shown stays where it is: it is a copy. */
void hik_close(Hik *h) {
  if (!h) return; Easel *e = h->easel; Post *p = h->post;
  if (e) {
    if (e->runs) { pthread_mutex_lock(&e->lock); rested(e); e->end = 1; pthread_cond_broadcast(&e->moved); pthread_mutex_unlock(&e->lock); pthread_join(e->thread, NULL); }
    canvas_off(e->screen); pthread_cond_destroy(&e->moved); pthread_mutex_destroy(&e->lock); free(e);
  }
  if (p->runs) { pthread_mutex_lock(&p->lock); p->end = 1; pthread_cond_broadcast(&p->moved); pthread_mutex_unlock(&p->lock); pthread_join(p->thread, NULL); }
  for (Letter *l; (l = get(&p->jobs)) || (l = get(&p->plans)) || (l = get(&p->done)) || (l = get(&p->mail)); ) free(l); free(p->bundle); free(p->lang); pthread_cond_destroy(&p->moved); pthread_mutex_destroy(&p->lock); engineOff(h); free(p); free(h);
}
int hik_frame(Hik *h, double seconds, int held, double x, double y) {
  JSValue a[4] = { JS_NewFloat64(h->js, seconds), JS_NewBool(h->js, held), JS_NewFloat64(h->js, x), JS_NewFloat64(h->js, y) }, r = JS_Call(h->js, h->frame, h->hik, 4, (JSValueConst *)a); if (JS_IsException(r)) { complain(h->js); return -1; }
  int n = 0; JS_ToInt32(h->js, &n, r); JS_FreeValue(h->js, r); pending(h->rt); return n;
}
void hik_away(Hik *h) { JS_FreeValue(h->js, call(h, "away", 0, NULL)); }
void hik_back(Hik *h) { JS_FreeValue(h->js, call(h, "back", 0, NULL)); }
int hik_metres(Hik *h) { JSValue r = call(h, "metres", 0, NULL); int n = 0; JS_ToInt32(h->js, &n, r); JS_FreeValue(h->js, r); return n; }
double hik_robot(Hik *h) { JSValue r = call(h, "robot", 0, NULL); double n = 0; JS_ToFloat64(h->js, &n, r); JS_FreeValue(h->js, r); return n; }
void hik_reply(Hik *h, int id, int status, const char *text) { Post *p = h->post; size_t n = strlen(text) + 40; char *s = malloc(n); if (!s) return; snprintf(s, n, "%d %d %s", id, status, text); pthread_mutex_lock(&p->lock); put(&p->mail, s); pthread_mutex_unlock(&p->lock); free(s); }
char *hik_ask(Hik *h, const char *what) { JSValue w = JS_NewString(h->js, what), r = call(h, "ask", 1, (JSValueConst *)&w); const char *s = JS_IsException(r) ? NULL : JS_ToCString(h->js, r); char *t = strdup(s ? s : ""); JS_FreeCString(h->js, s); JS_FreeValue(h->js, r); JS_FreeValue(h->js, w); pending(h->rt); return t; }
char *hik_save(Hik *h) { JSValue r = call(h, "save", 0, NULL); const char *s = JS_ToCString(h->js, r); char *t = s ? strdup(s) : NULL; JS_FreeCString(h->js, s); JS_FreeValue(h->js, r); return t; }
#ifndef __APPLE__
int hik_png(Hik *h, const char *file) { Easel *e = h->easel; pthread_mutex_lock(&e->lock); rested(e); pthread_mutex_unlock(&e->lock); return canvas_png(e->screen, file); }
#endif
