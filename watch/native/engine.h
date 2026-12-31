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
/** NULL when the bundle does not run; hik_error() then says why. */
Hik *hik_open(const char *bundle, size_t length, double w, double h, double scale, double seed, const char *saved, const char *lang, double dist, int plays);
void hik_close(Hik *h);
int hik_frame(Hik *h, double seconds, int held);   // the bits of watch/src/main.ts, or -1 after a mistake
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
