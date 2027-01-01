// What a watch does for tonight's street, on Linux: a key of its own for every run, and curl for the questions. Only for tests, with a server from test/board.mjs.
#include "../native/engine.h"
#include <openssl/evp.h>
#include <openssl/ec.h>
#include <openssl/ecdsa.h>
#include <pthread.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <unistd.h>
static EVP_PKEY *mine; static Hik *to; static int asked;
typedef struct { int id; char *url, *body; } Question;
static void *carry(void *of) {
  Question *q = of; char file[] = "/tmp/hik-askXXXXXX", cmd[700]; int f = mkstemp(file); if (q->body && write(f, q->body, strlen(q->body)) < 0) {} close(f);
  snprintf(cmd, sizeof cmd, "curl -s --noproxy localhost,127.0.0.1,::1 -m 20 -w '\n%%{http_code}' -H 'content-type: text/plain' %s%s '%s'", q->body ? "--data-binary @" : "", q->body ? file : "", q->url);
  FILE *p = popen(cmd, "r"); char *text = calloc(1, 1 << 20); size_t n = fread(text, 1, (1 << 20) - 1, p); pclose(p); unlink(file); text[n] = 0; char *last = strrchr(text, '\n'); int status = last ? atoi(last + 1) : 0; if (last) *last = 0;
  if (getenv("HIK_ASKS")) printf("    %s -> %d %.90s\n", strrchr(q->url, '/') , status, text); hik_reply(to, q->id, status, text); free(text); free(q->url); free(q->body); free(q); __atomic_sub_fetch(&asked, 1, __ATOMIC_ACQ_REL); return NULL;
}
static void ask(void *whom, int id, const char *url, const char *body) { Question *q = malloc(sizeof *q); *q = (Question){ id, strdup(url), body ? strdup(body) : NULL }; __atomic_add_fetch(&asked, 1, __ATOMIC_ACQ_REL); pthread_t t; pthread_create(&t, NULL, carry, q); pthread_detach(t); }
static int key(void *whom, int drop, unsigned char out[65]) { if (drop) { EVP_PKEY_free(mine); mine = NULL; return 0; } if (!mine) mine = EVP_EC_gen("P-256"); unsigned char *b = NULL; size_t n = EVP_PKEY_get1_encoded_public_key(mine, &b); if (n == 65) memcpy(out, b, 65); OPENSSL_free(b); return n == 65; }
static int sign(void *whom, const char *text, size_t length, unsigned char out[64]) {
  unsigned char der[100]; size_t n = sizeof der; EVP_MD_CTX *c = EVP_MD_CTX_new(); int ok = EVP_DigestSignInit(c, NULL, EVP_sha256(), NULL, mine) > 0 && EVP_DigestSign(c, der, &n, (const unsigned char *)text, length) > 0; EVP_MD_CTX_free(c); if (!ok) return 0;
  const unsigned char *d = der; ECDSA_SIG *s = d2i_ECDSA_SIG(NULL, &d, (long)n); BN_bn2binpad(ECDSA_SIG_get0_r(s), out, 32); BN_bn2binpad(ECDSA_SIG_get0_s(s), out + 32, 32); ECDSA_SIG_free(s); return 1;
}
const Outside linuxes = { NULL, ask, key, sign };
void outside_is(Hik *h) { to = h; }
int outside_asks(void) { return __atomic_load_n(&asked, __ATOMIC_ACQUIRE); }
