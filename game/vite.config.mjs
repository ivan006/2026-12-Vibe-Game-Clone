import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { install } from './world-files.mjs'

const name = 'ripple-basin.html'
const source = () => readFileSync(resolve(import.meta.dirname, '..', name))
const basin = {
  name: 'ripple-basin',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url.split('?')[0] !== '/' + name) return next()
      res.setHeader('Content-Type', 'text/html; charset=utf-8')
      res.setHeader('Cache-Control', 'no-cache')
      res.end(source())
    })
  },
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: name, source: source() })
  }
}

export default {
  server:{watch:{ignored:['**/public/worlds/**']}},
  plugins:[basin,{name:'tea-world-files',configureServer:install,configurePreviewServer:install}]
}
