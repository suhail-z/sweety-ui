const { PHASE_DEVELOPMENT_SERVER } = require('next/constants');

module.exports = (phase) => ({
  distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next',
  typescript: {
    ignoreBuildErrors: process.env.SWEETY_DOCKER_BUILD === '1',
  },
});
