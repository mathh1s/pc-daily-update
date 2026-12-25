# pc-daily-update

Tracks what two gaming PCs cost, part by part. A Go server reads the prices from Alternate once a day, keeps the history and serves the site with a 3D preview of both PCs.

Live at [pc.mathiiis.de](https://pc.mathiiis.de).

## Run

```sh
cp .env.example .env
docker compose up -d --build
```

Set `PORT` in `.env` first.

| Variable | Default | |
| --- | --- | --- |
| `PORT` | none, required | Port on the host |
| `UPDATE_AT` | `06:17` | Time of the daily price check |
| `TZ` | `Europe/Berlin` | Time zone for that check and the dates |

In Portainer, add a stack from this repository and set the variables there. Then point a proxy host at `PORT`.

The history lives in the `prices` volume. If a price can't be read, the last one stays.

## Change parts

Edit `internal/catalog/catalog.json` and rebuild. `url` has to be an Alternate product page. A new part needs a new `id`, because the history belongs to the `id`. Each PC lists its parts by `id` under `builds`.

For a graphics card, `card` holds the size and fan count the 3D preview uses. The other parts are modeled in `web/src/preview/models`.

## Develop

```sh
go run .
cd web && npm install && npm run dev
```

The dev server passes `/api` on to port 8080. Set `API_URL` to use another server.
