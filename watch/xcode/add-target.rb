# Puts the watch app into the Xcode project, on the build machine only: the project in the repository stays the iPhone's.
# ruby watch/xcode/add-target.rb   (after watch/native/quickjs.sh and the bundle watch/app/hik.js)
require 'xcodeproj'
root = File.expand_path('../..', __dir__); project = Xcodeproj::Project.open("#{root}/ios/App/App.xcodeproj"); phone = project.targets.find { |t| t.name == 'App' }
abort 'already there' if project.targets.any? { |t| t.name == 'HikWatch' }
watch = project.new_target(:application, 'HikWatch', :watchos, '10.0', nil, :swift); group = project.main_group.new_group('Watch', "#{root}/watch")
c = %w[engine.c canvas.c sound.c quickjs/quickjs.c quickjs/dtoa.c quickjs/libregexp.c quickjs/libunicode.c]
c.each { |f| watch.source_build_phase.add_file_reference(group.new_file("#{root}/watch/native/#{f}")).settings = { 'COMPILER_FLAGS' => '-w' } }
%w[HikWatchApp.swift Game.swift Sound.swift Line.swift Pages.swift].each { |f| watch.source_build_phase.add_file_reference(group.new_file("#{root}/watch/app/#{f}")) }
%w[Assets.xcassets hik.js sounds.bin].each { |f| watch.resources_build_phase.add_file_reference(group.new_file("#{root}/watch/app/#{f}")) }
watch.resources_build_phase.add_file_reference(group.new_file("#{root}/watch/native/quickjs/LICENSE")) # its licence goes wherever it goes
watch.build_configurations.each do |b|
  b.build_settings.merge!(
    'PRODUCT_BUNDLE_IDENTIFIER' => 'com.majidkabir.hik.watchkitapp', 'PRODUCT_NAME' => 'HikWatch', 'INFOPLIST_FILE' => "#{root}/watch/app/Info.plist", 'GENERATE_INFOPLIST_FILE' => 'NO',
    'SDKROOT' => 'watchos', 'SUPPORTED_PLATFORMS' => 'watchos watchsimulator', 'WATCHOS_DEPLOYMENT_TARGET' => '10.0', 'TARGETED_DEVICE_FAMILY' => '4', 'SKIP_INSTALL' => 'YES', 'SWIFT_VERSION' => '5.0',
    'SWIFT_OBJC_BRIDGING_HEADER' => "#{root}/watch/app/Bridge.h", 'HEADER_SEARCH_PATHS' => ["#{root}/watch/native", "#{root}/watch/native/quickjs"], 'GCC_PREPROCESSOR_DEFINITIONS' => ['$(inherited)', '_GNU_SOURCE=1', 'NDEBUG=1'],
    'GCC_OPTIMIZATION_LEVEL' => '3', 'CLANG_ENABLE_MODULES' => 'YES', 'ASSETCATALOG_COMPILER_APPICON_NAME' => 'AppIcon', 'CODE_SIGN_STYLE' => 'Automatic', 'CODE_SIGN_IDENTITY' => 'Apple Development', 'LD_RUNPATH_SEARCH_PATHS' => ['$(inherited)', '@executable_path/Frameworks'], 'ALWAYS_EMBED_SWIFT_STANDARD_LIBRARIES' => 'NO')
end
phone.add_dependency(watch)
embed = phone.new_copy_files_build_phase('Embed Watch Content'); embed.dst_subfolder_spec = '16'; embed.dst_path = '$(CONTENTS_FOLDER_PATH)/Watch'
embed.add_file_reference(watch.product_reference).settings = { 'ATTRIBUTES' => ['RemoveHeadersOnCopy'] }
if ENV['TAPS'] # only where it is tried out (watch/taps)
  taps = project.new_target(:ui_test_bundle, 'HikWatchTaps', :watchos, '10.0', nil, :swift); taps.source_build_phase.add_file_reference(group.new_file("#{root}/watch/taps/Taps.swift")); taps.add_dependency(watch)
  taps.build_configurations.each { |b| b.build_settings.merge!('PRODUCT_BUNDLE_IDENTIFIER' => 'com.majidkabir.hik.taps', 'PRODUCT_NAME' => 'HikWatchTaps', 'GENERATE_INFOPLIST_FILE' => 'YES', 'TEST_TARGET_NAME' => 'HikWatch', 'SDKROOT' => 'watchos', 'SUPPORTED_PLATFORMS' => 'watchos watchsimulator', 'WATCHOS_DEPLOYMENT_TARGET' => '10.0', 'TARGETED_DEVICE_FAMILY' => '4', 'SWIFT_VERSION' => '5.0', 'CODE_SIGN_STYLE' => 'Automatic') }
end
project.save
scheme = Xcodeproj::XCScheme.new; scheme.add_build_target(watch); scheme.set_launch_target(watch); scheme.add_test_target(taps) if taps; scheme.save_as(project.path, 'HikWatch', true)
puts 'HikWatch added'
