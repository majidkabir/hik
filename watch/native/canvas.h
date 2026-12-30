// The few things of a browser that the drawing of Hik needs, for a machine without a browser. See canvas.c.
#pragma once
#include "quickjs.h"
#ifdef __APPLE__
#include <CoreGraphics/CoreGraphics.h>
#else
#include <cairo.h>
#endif

int canvas_init(JSContext *js);                       // puts __Ctx into the global object; watch/src/browser.ts makes `document` of it
#ifdef __APPLE__
CGImageRef canvas_image(JSContext *js, JSValueConst ctx); // the picture as it is now; the caller releases it
#else
int canvas_png(JSContext *js, JSValueConst ctx, const char *file);
#endif
