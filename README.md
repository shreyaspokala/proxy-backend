# Proxy Backend

Backend server for shreyasislocked web proxy. Provides Bare Server and Wisp protocol support.

## Deploy to Koyeb (Recommended - Free, No Sleep)

1. Push this to a GitHub repo: `shreyaspokala/proxy-backend`
2. Go to [koyeb.com](https://www.koyeb.com) and sign up
3. Create a new Web Service, connect your GitHub repo
4. Set the build command: `npm install`
5. Set the run command: `npm start`
6. Set the port to `8080`
7. Deploy!
8. Copy the deployed URL and paste it in the Settings page of your site

## Deploy to Render (Alternative - Free, Sleeps After 15min)

1. Push this to a GitHub repo
2. Go to [render.com](https://render.com) and sign up
3. Create a new Web Service, connect your GitHub repo
4. It will auto-detect Node.js
5. Deploy and copy the URL

## Local Development

```bash
npm install
npm start
```

Server runs on port 8080 by default (or `PORT` env var).

## Endpoints

- `GET /` - Health check
- `/bare/` - Bare Server v2 (for Ultraviolet)
- `/wisp/` - Wisp protocol (for Scramjet/Epoxy)
- `/proxy?url=<encoded-url>` - Simple proxy passthrough
