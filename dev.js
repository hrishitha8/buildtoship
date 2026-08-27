import { spawn } from 'child_process';

console.log('🌾 Starting AI Agriculture Advisory Platform...');

const isWin = process.platform === 'win32';
const npmCmd = isWin ? 'npm.cmd' : 'npm';

const serverProc = spawn(npmCmd, ['run', 'dev:server'], { stdio: 'inherit', shell: true });
const clientProc = spawn(npmCmd, ['run', 'dev:client'], { stdio: 'inherit', shell: true });

serverProc.on('error', (err) => console.error('Server process error:', err));
clientProc.on('error', (err) => console.error('Client process error:', err));

process.on('SIGINT', () => {
  serverProc.kill();
  clientProc.kill();
  process.exit(0);
});
