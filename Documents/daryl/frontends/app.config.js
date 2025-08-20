// app.config.js (pure JS)
require("dotenv").config();

module.exports = ({ config }) => ({
  name: "FitQuest",
  slug: "fitquest",
  scheme: "fitquest",
  version: "1.0.0",
  orientation: "portrait",
  icon: "./assets/images/icon.png",
  userInterfaceStyle: "light",
  splash: {
    image: "./assets/splash.png",
    resizeMode: "contain",
    backgroundColor: "#ffffff",
  },
  updates: { fallbackToCacheTimeout: 0 },
  assetBundlePatterns: ["**/*"],

  ios: {
    supportsTablet: false,
    bundleIdentifier: "com.fitquest.app",
    // If you also use Google Maps on iOS, add your iOS key in Info.plist via a plugin or use expo-maps.
  },

  android: {
    package: "com.fitquest.app",
    permissions: [
      "android.permission.CAMERA",
      "android.permission.RECORD_AUDIO",
      // If your map needs location, uncomment:
      "android.permission.ACCESS_FINE_LOCATION",
       "android.permission.ACCESS_COARSE_LOCATION",
    ],
    adaptiveIcon: {
      foregroundImage: "./assets/adaptive-icon.png",
      backgroundColor: "#ffffff",
    },
    minSdkVersion: 24,
    targetSdkVersion: 34,

    // ✅ Writes <meta-data android:name="com.google.android.geo.API_KEY" .../> to AndroidManifest.xml
    config: {
      googleMaps: {
        apiKey: process.env.GOOGLE_MAPS_API_KEY,
      },
    },
  },

  web: {
    bundler: "metro",
    favicon: "./assets/favicon.png",
  },

  plugins: [
    // (Don't add vision-camera here; it doesn't have a config plugin)
    [
      "expo-build-properties",
      {
        android: {
          "kotlinVersion": "2.0.21",
          compileSdkVersion: 34,
          targetSdkVersion: 34,
          minSdkVersion: 24,
        },
      },
    ],
    "expo-router",
  ],

  extra: {
    apiBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
  },

  experiments: {
    typedRoutes: true,
  },
});
