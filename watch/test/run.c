// Walks on Linux, in real time when HIK_REAL is set (otherwise the painter on the other thread has less time than on a watch): how long a picture takes, and what it looks like.  run bundle.js dist seconds seed [file.png every]
#include "../native/engine.h"
#include "../native/sound.h"
#include <stdio.h>
#include <stdlib.h>
#include <time.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
static double ms(void) { struct timespec t; clock_gettime(CLOCK_MONOTONIC, &t); return t.tv_sec * 1e3 + t.tv_nsec / 1e6; }
static double drew[1 << 16]; static int drawn; static void shown(void *w, void *n, double t) { if (drawn < 1 << 16) drew[drawn++] = t; }
static int up(const void *a, const void *b) { double x = *(double *)a, y = *(double *)b; return (x > y) - (x < y); }
extern const Outside linuxes; void outside_is(Hik *h); int outside_asks(void);
/** HIK_SOUND=sounds.bin HIK_WAV=out.wav: what the wrist hears, and how long that takes. */
static FILE *wav; static double ear; static unsigned heard; static double loud; static void word(unsigned v, int n) { fwrite(&v, 1, n, wav); }
static void header(void) { unsigned b = heard * 4; rewind(wav); fwrite("RIFF", 1, 4, wav); word(36 + b, 4); fwrite("WAVEfmt ", 1, 8, wav); word(16, 4); word(1, 2); word(2, 2); word(SOUND_RATE, 4); word(SOUND_RATE * 4, 4); word(4, 2); word(16, 2); fwrite("data", 1, 4, wav); word(b, 4); }
static void listen(int n) { static float l[4096], r[4096]; double a = ms(); sound_render(l, r, n); ear += ms() - a; heard += n; for (int i = 0; i < n; i++) loud += l[i] * l[i] + r[i] * r[i]; if (wav) for (int i = 0; i < n; i++) { short s[2] = { l[i] * 32767, r[i] * 32767 }; fwrite(s, 2, 2, wav); } }
/** HIK_EAR: the sound on a thread of its own, as on a watch, for the thread sanitizer. */
static _Atomic int over; static void *beside(void *w) { while (!over) { listen(480); nanosleep(&(struct timespec){ 0, 15000000 }, NULL); } return NULL; }
/** HIK_SAYS="2 me;5 walk;40 page": what is pressed on the pages, and when (seconds). HIK_BOARD: where the scoreboard is. */
static char *plan(int i) { static char now[40]; const char *s = getenv("HIK_SAYS"); for (; s && *s; s = strchr(s, ';') ? strchr(s, ';') + 1 : "") { double t; if (sscanf(s, "%lf %39[^;]", &t, now) == 2 && (int)(t * 30) == i) return now; } return NULL; }
/** HIK_SAVE: a file with what was kept before, and where it is kept again. */
static const char *save(void) { static char s[200000]; FILE *f = getenv("HIK_SAVE") ? fopen(getenv("HIK_SAVE"), "rb") : NULL; if (!f) return "{\"firstDone\":true,\"walks\":30,\"lids\":30}"; s[fread(s, 1, sizeof s - 1, f)] = 0; fclose(f); return s; }
/** How much memory it takes just now, in MB. */
static double megs(void) { FILE *f = fopen("/proc/self/statm", "r"); long a = 0, b = 0; if (f) { if (fscanf(f, "%ld %ld", &a, &b) < 2) b = 0; fclose(f); } return b * 4096 / 1e6; }
int main(int argc, char **argv) {
  FILE *f = fopen(argv[1], "rb"); fseek(f, 0, SEEK_END); long n = ftell(f); rewind(f); char *s = malloc(n + 1); if (fread(s, 1, n, f) != (size_t)n) return 1; s[n] = 0; fclose(f); if (getenv("HIK_BOARD")) { char *t = malloc(n + 300); n = sprintf(t, "globalThis.__board='%s';", getenv("HIK_BOARD")); strcpy(t + n, s); free(s); s = t; n = strlen(s); }
  if (getenv("HIK_SOUND")) { if (!sound_load(getenv("HIK_SOUND"))) return 2; sound_on(1); if (getenv("HIK_WAV")) { wav = fopen(getenv("HIK_WAV"), "wb"); header(); } listen(800); }
  pthread_t ears; int sounds = heard > 0, own = sounds && getenv("HIK_EAR"); if (own) pthread_create(&ears, NULL, beside, NULL);
  double wide = 184, high = 224; if (getenv("HIK_SIZE")) sscanf(getenv("HIK_SIZE"), "%lfx%lf", &wide, &high); // points
  double dist = atof(argv[2]), seconds = atof(argv[3]), t0 = ms(); if (getenv("HIK_TWICE")) { Hik *one = hik_open(s, n, 184, 224, 2, 1, "", "en", 30, 1, NULL); for (int i = 0; i < 200; i++) { hik_frame(one, 1.0 / 30, 0, 0, 0); hik_show(one, shown, NULL); if (sounds && !own) listen(800); } hik_frame(one, 1.0 / 30, 0, 0, 0); hik_close(one); t0 = ms(); } Hik *h = hik_open(s, n, wide, high, 2, atof(argv[4]), save(), getenv("HIK_LANG") ? getenv("HIK_LANG") : "en", dist, !getenv("HIK_STILL"), getenv("HIK_BOARD") ? &linuxes : NULL); outside_is(h); if (!h) { fprintf(stderr, "%s\n", hik_error()); return 1; }
  double opened = ms() - t0; int all = (int)(seconds * 30), every = argc > 6 ? atoi(argv[6]) : 0; double *t = malloc(sizeof(double) * all); char name[300];
  for (int i = 0; i < all; i++) { double r = hik_robot(h), a = ms(); char *say = plan(i); static int held; static double fx, fy; if (held) held--; if (say && sscanf(say, "press %lf %lf", &fx, &fy) >= 0 && !strncmp(say, "press", 5)) { held = 4; say = NULL; } if (say) { char *a = hik_ask(h, say); printf("  %.1f s, %s: %.900s\n", i / 30.0, say, a); free(a); } int felt = hik_frame(h, 1.0 / 30, held > 0, fx, fy); if (felt >= 0 && felt & 256) { double m = megs(); char *l = hik_ask(h, "language"), *k = hik_save(h); hik_close(h); double m2 = megs(); h = hik_open(s, n, wide, high, 2, atof(argv[4]), k, l, dist, !getenv("HIK_STILL"), getenv("HIK_BOARD") ? &linuxes : NULL); if (!h) { fprintf(stderr, "%s: %s\n", l, hik_error()); return 1; } outside_is(h); printf("  to %s: %.0f MB, closed %.0f, opened %.0f\n", l, m, m2, megs()); free(hik_ask(h, "settings")); free(l); free(k); continue; } if (felt < 0) { fprintf(stderr, "picture %d: %s\n", i, hik_error()); return 1; } double think = ms() - a; hik_show(h, shown, NULL); if (sounds && !own) listen(800); t[i] = think - (0); t[i] -= hik_robot(h) - r; if (getenv("HIK_REAL")) { double spare = 1000.0 / 30 - (ms() - a); if (spare > 0) nanosleep(&(struct timespec){ 0, (long)(spare * 1e6) }, NULL); } if (getenv("HIK_SLOW") && t[i] > atof(getenv("HIK_SLOW"))) printf("  %5.1f s %5d m %6.1f ms\n", i / 30.0, hik_metres(h), t[i]); if (every && i % every == every - 1) { snprintf(name, sizeof name, argv[5], i / every); hik_png(h, name); } }
  if (own) { over = 1; pthread_join(ears, NULL); }
  double first = t[0]; qsort(t, all, sizeof *t, up); printf("%5.0f m: opened in %.0f ms, first picture %.0f ms, then %.1f ms (middle) %.1f (95 of 100) %.1f (worst); %d m walked\n", dist, opened, first, t[all / 2], t[all * 95 / 100], t[all - 2], hik_metres(h)); if (getenv("HIK_SAVE")) { char *k = hik_save(h); FILE *f = fopen(getenv("HIK_SAVE"), "wb"); fputs(k, f); fclose(f); free(k); } while (outside_asks()) nanosleep(&(struct timespec){ 0, 10000000 }, NULL); hik_close(h); qsort(drew, drawn, sizeof *drew, up); printf("         drawing on the other thread: %.1f ms (middle) %.1f (95 of 100) %.1f (worst)\n", drew[drawn / 2], drew[drawn * 95 / 100], drew[drawn - 1]); printf("         %.0f MB\n", megs());
  if (heard) { printf("sound: %.2f ms for a second, %d boxes at the end\n", ear / (heard / (double)SOUND_RATE), sound_boxes()); if (wav) { header(); fclose(wav); } }
  free(s); free(t); double db = heard ? 10 * log10(loud / heard / 2 + 1e-12) : -20; if (heard) printf("       %.1f dB\n", db); return !(db > -30 && db < -10); // silence is a mistake, and so is a roar
}
