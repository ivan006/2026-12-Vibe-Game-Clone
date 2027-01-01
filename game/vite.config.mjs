import { install } from './world-files.mjs'

export default {
  server:{watch:{ignored:['**/public/worlds/**']}},
  plugins:[{name:'tea-world-files',configureServer:install,configurePreviewServer:install}]
}
