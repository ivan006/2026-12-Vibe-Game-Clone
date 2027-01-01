import {main} from '../01-run-world/client.mjs'
main(process.argv.slice(2)).then(console.log).catch(e=>{console.error(e.cause?.code||e.message);process.exitCode=1})



