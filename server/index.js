import { createApp } from './app.js';
import { loadServerEnv } from './config/env.js';

const env = loadServerEnv();
const app = createApp({ env });
const transport = env.gmailWebhook.configured
  ? 'gmail-https-bridge'
  : env.smtp.configured
    ? 'gmail-smtp'
    : 'none';

app.listen(env.port, env.host, () => {
  console.log(
    `[portfolio-api] Contact API listening on http://${env.host}:${env.port} (transport: ${transport})`
  );
});
