// The game in a box: quickjs, the canvas and the bundle. Call everything from one thread. It has two of its own: one makes the next street, one draws.
#pragma once
#include <stddef.h>
#ifdef __APPLE__
#include <CoreGraphics/CoreGraphics.h>
#endif
typedef struct Hik Hik;
/** Called on the thread that draws, with the finished picture and how long the drawing took. The picture is gone afterwards unless you keep it. */
#ifdef __APPLE__
typedef void (*Shown)(void *whom, CGImageRef picture, double ms);
#else
typedef void (*Shown)(void *whom, void *nothing, double ms);
#endif
/** What only the watch can do, for tonight's street. All of it is called on the game's thread. */
typedef struct {
  void *whom;
  /** A question to the scoreboard; body NULL: a GET. The answer comes by hik_reply, whenever it likes. */
  void (*send)(void *whom, int id, const char *url, const char *body);
  /** The public half of the secret key, P-256, 65 bytes. It is made when there is none. drop: throws it away. 0: no. */
  int (*key)(void *whom, int drop, unsigned char out[65]);
  /** ECDSA with SHA-256, r and s. 0: no. */
  int (*sign)(void *whom, const char *text, size_t length, unsigned char out[64]);
} Outside;
/** NULL when the bundle does not run; hik_error() then says why. outside: NULL when there is no scoreboard. */
Hik *hik_open(const char *bundle, size_t length, double w, double h, double scale, double seed, const char *saved, const char *lang, double dist, int plays, const Outside *outside);
/** From any thread, as long as the game is open. status 0: no answer. */
void hik_reply(Hik *h, int id, int status, const char *text);
/** "page": what the page that is open says, as JSON. Anything else is a button on it (watch/src/tonight.ts). free() it */
char *hik_ask(Hik *h, const char *what);
void hik_close(Hik *h);
int hik_frame(Hik *h, double seconds, int held, double x, double y); // x, y: where the finger came down. The answer: the bits of watch/src/main.ts, or -1 after a mistake
/** After hik_frame: has it drawn. Waits while the picture before is still being drawn. */
void hik_show(Hik *h, Shown shown, void *whom);
void hik_away(Hik *h);
void hik_back(Hik *h);
int hik_metres(Hik *h);
double hik_robot(Hik *h);                         // for the tests: ms spent by the test player
char *hik_save(Hik *h);                            // free() it
const char *hik_error(void);
#ifndef __APPLE__
int hik_png(Hik *h, const char *file);
#endif
