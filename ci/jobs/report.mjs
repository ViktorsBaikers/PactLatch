// Runs named cases and leaves { names, failed } in $REPORT. The exit code is 1 when a case fails. Actions only.
import fs from 'node:fs';

export async function report(cases) {
  const failed = [];
  for (const [name, run] of Object.entries(cases)) {
    try {
      await run();
      console.log(`ok   ${name}`);
    } catch (error) {
      failed.push({ name, error: String(error.message).slice(0, 600) });
      console.log(`FAIL ${name}\n     ${String(error.message).slice(0, 600)}`);
    }
  }
  fs.writeFileSync(process.env.REPORT, JSON.stringify({ names: Object.keys(cases), failed }));
  process.exit(failed.length ? 1 : 0);
}
