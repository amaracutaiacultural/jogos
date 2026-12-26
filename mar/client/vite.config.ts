export default { base: './', build: { assetsDir: 'build', chunkSizeWarningLimit: 2000, cssCodeSplit: false,
    // nomes fixos: a tela do Salão (mar/index.html) carrega estes dois arquivos
    rolldownOptions: { output: { entryFileNames: 'build/mar.js', assetFileNames: (a: { names: string[] }) => a.names[0]?.endsWith('.css') ? 'build/mar.css' : 'build/[name]-[hash][extname]' } } }, server: { proxy: { '/socket.io': { target: 'http://localhost:3000', ws: true } } } };
