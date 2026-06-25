const { withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

module.exports = function withMediaPipeFix(config) {
  return withDangerousMod(config, [
    'android',
    async (config) => {
      // 1. Fix MediaPipeNativeModule.java
      const javaPath = path.join(config.modRequest.projectRoot, 'node_modules', '@raznak', 'react-native-mediapipe', 'android', 'src', 'main', 'java', 'com', 'tsmediapipe', 'MediaPipeNativeModule.java');
      if (fs.existsSync(javaPath)) {
        let content = fs.readFileSync(javaPath, 'utf8');
        // Replace everything from @ReactMethod for startRecording down to the end of stopRecording
        content = content.replace(/@ReactMethod\s+public void startRecording[\s\S]*?stopRecording\(\)[\s\S]*?\}/g, '// Broken recording methods removed');
        fs.writeFileSync(javaPath, content);
      }

      // 2. Fix CameraFragmentManager.kt
      const ktPath = path.join(config.modRequest.projectRoot, 'node_modules', '@raznak', 'react-native-mediapipe', 'android', 'src', 'main', 'java', 'com', 'tsmediapipe', 'CameraFragmentManager.kt');
      if (fs.existsSync(ktPath)) {
        let content = fs.readFileSync(ktPath, 'utf8');
        // Replace everything from fun startRecording down to the end of stopRecording
        content = content.replace(/fun startRecording[\s\S]*?stopRecording\(\)[\s\S]*?\}/g, '// Broken recording methods removed');
        fs.writeFileSync(ktPath, content);
      }
      return config;
    },
  ]);
};
