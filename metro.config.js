const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro-config");

const config = getDefaultConfig(__dirname);

// Add markdown support
config.resolver.sourceExts.push("md");
config.resolver.sourceExts.push("mdx");

module.exports = withNativeWind(config, { input: "./global.css" });
