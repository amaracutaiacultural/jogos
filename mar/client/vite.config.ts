export default { base: './', build: { assetsDir: 'build', chunkSizeWarningLimit: 2000 }, server: { proxy: { '/socket.io': { target: 'http://localhost:3000', ws: true } } } };
