import {run} from '../01-world/trace.mjs'
run(process.argv.slice(2)).catch(e=>{console.error(e.message);process.exitCode=1})
