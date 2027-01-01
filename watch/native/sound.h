// A small sound card: the part of Web Audio that src/audio/desk.ts asks for, and nothing else. 24000 Hz, two ears.
#pragma once
#ifdef __cplusplus
extern "C" {
#endif
enum { SOUND_RATE = 24000 };
/** The sounds that the watch brings along (watch/sound/pack.ts). 0: there is no such file, and the game is silent. */
int sound_load(const char *file);
/** On the system's sound thread: the next so many samples. */
void sound_render(float *left, float *right, int count);
/** Nobody is listening any more, or again. While nobody is, the game does not think about sound. */
void sound_on(int on);
/** How many ms of work a second of sound is, or -1: nobody is listening. */
int sound_busy(void);
int sound_boxes(void);
#ifdef __cplusplus
}
#endif
