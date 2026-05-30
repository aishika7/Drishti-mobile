module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./'],
          alias: {
            '@drishti/types': './types/index.ts',
          },
        },
      ],
      // React Native Reanimated — must be last
      'react-native-reanimated/plugin',
    ],
  };
};
