import { createApp } from './app.js';
import { loadServerEnv } from './config/env.js';

const env = loadServerEnv();
const app = createApp({ env });

app.listen(env.port, env.host, () => {
  console.log(
    `[portfolio-api] Contact API listening on http://${env.host}:${env.port} (SMTP configured: ${env.smtp.configured})`
  );
});
