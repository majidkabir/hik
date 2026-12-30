#!/bin/sh
# Everything the watch app needs before Xcode can build it. On a Mac, after npm ci.
set -e; cd "$(dirname "$0")/../.."
watch/native/quickjs.sh
npx esbuild watch/src/main.ts --bundle --minify --format=iife --target=es2022 --outfile=watch/app/hik.js --log-level=warning
ruby -e 'require "xcodeproj"' 2>/dev/null || sudo gem install xcodeproj --no-document
ruby watch/xcode/add-target.rb
