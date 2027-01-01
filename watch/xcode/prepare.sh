#!/bin/sh
# Everything the watch app needs before Xcode can build it. On a Mac, after npm ci.
set -e; cd "$(dirname "$0")/../.."
watch/native/quickjs.sh
watch/sound/make.sh watch/app/sounds.bin
node watch/build.mjs watch/app/hik.js
ruby -e 'require "xcodeproj"' 2>/dev/null || sudo gem install xcodeproj --no-document
ruby watch/xcode/add-target.rb
