import { execFileSync } from 'node:child_process';

execFileSync('node', ['scripts/qa/verify.mjs', '--world=0,1,2', ...process.argv.slice(2)], {
  stdio: 'inherit',
});
