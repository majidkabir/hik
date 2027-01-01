// The few things of a browser that the drawing of Hik needs, for a machine without a browser. See canvas.c.
#pragma once
#include "quickjs.h"
#ifdef __APPLE__
#include <CoreGraphics/CoreGraphics.h>
#else
#include <cairo.h>
#endif

int canvas_init(JSContext *js);                       // puts __Ctx into the global object; watch/src/browser.ts makes `document` of it
/** The canvas that is shown. One thread writes down what to draw on it (canvas_turn), another one draws (canvas_draw), while the first already thinks about the next picture. */
typedef struct Screen Screen;
Screen *canvas_screen(JSValueConst ctx);
int canvas_turn(Screen *s);
void canvas_draw(Screen *s, int which);
void canvas_off(Screen *s);
void canvas_leave(void); // at the end of every thread that drew
#ifdef __APPLE__
CGImageRef canvas_image(Screen *s); // the picture as it is now; the caller releases it
#else
int canvas_png(Screen *s, const char *file);
#endif
