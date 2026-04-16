module.exports = {
  packagerConfig: {
    asar: true,
    arch: 'arm64',
    ignore: [
      /^\/src$/,
      /^\/electron$/,
      /^\/specs$/,
      /^\/test$/,
      /^\/public$/,
      /^\/node_modules\/\.cache/,
      /tsconfig.*\.json$/,
      /angular\.json$/,
    ],
  },
  makers: [
    { name: '@electron-forge/maker-squirrel', config: {} },
    { name: '@electron-forge/maker-zip', platforms: ['darwin', 'win32'] },
    { name: '@electron-forge/maker-dmg', config: {} },
  ],
};
