#!/bin/sh
# Fetches quickjs-ng (MIT), the small JavaScript engine, at one known commit.
set -e; cd "$(dirname "$0")"; C=2605c2ae9a61f9f303736d91201d9b02aa2eecb1
[ -f quickjs/quickjs.c ] && exit 0; rm -rf quickjs; git init -q quickjs; cd quickjs; git fetch -q --depth 1 https://github.com/quickjs-ng/quickjs $C; git checkout -q FETCH_HEAD; test "$(git rev-parse HEAD)" = $C
