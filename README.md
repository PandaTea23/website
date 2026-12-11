# Chicago Eats Ledger

A modern React frontend with an AWS-ready Express backend using DynamoDB for shared persistence.

## Local development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start frontend + backend together:
   ```bash
   npm run dev
   ```
3. Open http://localhost:4174

## Production build

```bash
npm run build
```

## Start server

```bash
npm start
```

## AWS deployment notes

- `server/server.js` uses DynamoDB and environment variables:
  - `AWS_REGION`
  - `DYNAMODB_TABLE` (default: `ChicagoEatsLedgerSpots`)

- Create a DynamoDB table with `pk` as the partition key (string).
- Deploy the built `dist` folder with Node on AWS Elastic Beanstalk, ECS, or AWS App Runner.
- Ensure AWS credentials are available to the runtime environment.

## The site (Dec 2026 redesign)

One site: the Macau map home (`/`), the ledger (`/ledger`), essays (`/essays`), About (`/about`) and Plate Charts (`/plate-charts`, one scouting report per country at `/plate-charts/JPN`). The code is in `src/site`.

- **New Substack post:** `npm run sync:essays` pulls every post from gtea23.substack.com into `src/site/data/essays.json`. Commit and push to publish.
- **New Plate Charts data:** with the [plate-charts](https://github.com/PandaTea23/plate-charts) repo checked out next to this one (`npm install && npm run data` there), run `npm run sync:plate` to copy it into `public/plate`.
- **Editing restaurants:** the old ledger app still runs for owner edits at `/?owner=1` (same owner key as before). Shared crawl links (`/run/...`) keep working.

Map data © OpenStreetMap contributors. Flags from flag-icons.
