
## 🚀 Quick start

**Prerequisites:** [Docker](https://docs.docker.com/get-docker/) + Docker Compose. That's it — MySQL, Redis, and Node all run in containers.

```bash
# 1. clone
git clone <your-repo-url> wallet-system
cd wallet-system

# 2. start everything (API + worker + wallet-service + MySQL + Redis)
docker compose up --build

#    ...or include the web dashboard too:
docker compose --profile frontend up --build
```

That's it. Once it's up:

| What | URL |
|------|-----|
| **API** (REST) | http://localhost:3000 |
| **Swagger docs** (try every endpoint in the browser) | http://localhost:3000/swagger |
| **Web dashboard** (only with `--profile frontend`) | http://localhost:3001 |
| **Health check** | http://localhost:3000/health |

**Try it in 10 seconds** (in a second terminal):

```bash
# create two wallets
curl -X POST localhost:3000/wallet -H "Content-Type: application/json" -d "{\"userId\":\"alice\"}"
curl -X POST localhost:3000/wallet -H "Content-Type: application/json" -d "{\"userId\":\"bob\"}"

# give alice some money (no deposit endpoint — seed it directly, see note below)
docker compose exec mysql mysql -uwallet -pwallet_pass wallet -e "UPDATE wallets SET balance=100 WHERE userId='alice';"

# transfer alice -> bob, then check the result
curl -X POST localhost:3000/transfer -H "Content-Type: application/json" -d "{\"fromUserId\":\"alice\",\"toUserId\":\"bob\",\"amount\":25}"
curl localhost:3000/wallet/bob
```

**Stop it:** `docker compose down` (add `-v` to also wipe the database).

> 💡 **Funding a wallet:** wallets start at `0.00` and there is intentionally no deposit
> endpoint (out of scope). To see a *successful* transfer, seed a balance with the
> `UPDATE wallets …` command above, then transfer from that user. Transfers from an
> unfunded wallet still work — they just settle as `failed` with `INSUFFICIENT_FUNDS`.

Prefer running without Docker, or want the full design rationale? See
[§10 Running it](#10-running-it) and the sections below.

---