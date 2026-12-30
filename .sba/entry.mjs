import { build } from '../scripts/build.mjs';
import { adapters } from './adapter.mjs';

if (process.env.SBA_EXECUTE !== '1' || !process.env.SBA_SDK?.startsWith('file:')) {
  throw new Error('SPRINGBOK_EXECUTOR_REQUIRED');
}
const { runApplication } = await import(process.env.SBA_SDK);
await runApplication(adapters(build));
