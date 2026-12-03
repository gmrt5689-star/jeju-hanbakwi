// 웹 자료를 서버용 JSON(api/data)과 사진(api/static/photos)으로 내보냅니다. 패키지를 더 깔지 않으려고 환경 변수만 붙여 vitest 를 부릅니다.
import { spawnSync } from "node:child_process";

const r = spawnSync("npx", ["vitest", "run", "src/lib/contentExport.test.ts"], {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, CONTENT_EXPORT: "1" },
});
process.exit(r.status ?? 1);
