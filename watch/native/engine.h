// The game in a box: quickjs, the canvas and the bundle. Everything on one thread.
#pragma once
#include <stddef.h>
#ifdef __APPLE__
#include <CoreGraphics/CoreGraphics.h>
#endif
typedef struct Hik Hik;
/** NULL when the bundle does not run; hik_error() then says why. */
Hik *hik_open(const char *bundle, size_t length, double w, double h, double scale, double seed, const char *saved, const char *lang, double dist, int plays);
void hik_close(Hik *h);
int hik_frame(Hik *h, double seconds, int held);   // the bits of watch/src/main.ts, or -1 after a mistake
void hik_away(Hik *h);
void hik_back(Hik *h);
int hik_metres(Hik *h);
double hik_robot(Hik *h);                         // for the tests: ms spent by the test player
char *hik_save(Hik *h);                            // free() it
const char *hik_error(void);
#ifdef __APPLE__
CGImageRef hik_image(Hik *h) CF_RETURNS_RETAINED;
#else
int hik_png(Hik *h, const char *file);
#endif
