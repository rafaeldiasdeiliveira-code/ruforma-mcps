# Host your own RuForma MCP Worker

The built-in server works without setup. For a separate server, deploy this folder in your own Cloudflare account. Keep the `ROOMS` and `PRESENCE` Durable Object bindings and migrations in `wrangler.toml`. The optional status configuration key is not needed for MCP.

## Deploy

Fork the [RuForma repository](https://github.com/imnotnathan99-dev/RuForma-Studio) including branch `app-build-1.0.13`. In Cloudflare Workers, import that branch of your fork, set the root directory to `mcp`, and use `npx wrangler deploy` as the deploy command. Choose a unique Worker name in the configuration if your account already uses `ruforma-mcp`.

Or use Node.js 22 or newer on a computer with Git.

```sh
git clone --depth 1 --branch app-build-1.0.13 https://github.com/imnotnathan99-dev/RuForma-Studio.git
cd RuForma-Studio/mcp
npm install
npx wrangler login
npm run deploy
```

## Connect

1. Open `https://YOUR-WORKER.workers.dev/health` and check for the RuForma MCP service name.
2. In RuForma, open **AI connections → My Cloudflare Worker**. Paste the Worker origin without `/health`. Select **Switch server**. This disconnects the previous server and clears its local approvals.
3. Tap **Copy link**, add it to your AI client as an MCP connector, and approve the request inside RuForma. The link grants access to your active session. Keep it private. Use **New link** to rotate it.
4. Ask the AI to call `get_scene` before editing. Use names such as `Car/Body/Hood` in build or edit steps for nested Roblox models. Keep the whole download within 20,000 evaluated source triangles.

Only the MCP connection changes. App updates and presence remain separate. Returning to the built-in server also creates a fresh link.
