const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');

const config = getDefaultConfig(__dirname);

// Bundle the on-device model (assets/model/agrivision_int8.onnx) when it
// is installed via scripts/install-model.mjs.
if (!config.resolver.assetExts.includes('onnx')) {
  config.resolver.assetExts.push('onnx');
}

module.exports = withNativeWind(config, { input: './global.css' });
