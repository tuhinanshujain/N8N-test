# Travnet API Service (NestJS)

## Prerequisites
- Node.js 18+
- Postgres database

## Environment
Create a `.env` in `apps/api-service` (or set env vars in your shell):

```
DATABASE_URL=postgresql://user:password@localhost:5432/travnet
KEYCLOAK_ISSUER=https://keycloak.example.com/realms/travnet
KEYCLOAK_CLIENT_ID=travnet-admin
# Optional overrides
KEYCLOAK_AUDIENCE=travnet-admin
KEYCLOAK_JWKS_URI=https://keycloak.example.com/realms/travnet/protocol/openid-connect/certs
CORS_ORIGINS=http://localhost:5173
PORT=4500
API_PREFIX=v1
```

## Install
From repo root:

```
pnpm install
```

## Prisma
```
cd apps/api-service
pnpm prisma:generate
pnpm prisma:migrate
```

## Run
```
cd apps/api-service
pnpm dev
```

<<<<<<< HEAD
Swagger is available at `http://localhost:4503/docs`.
=======
Swagger is available at `http://localhost:4501/docs`.
>>>>>>> f481ba66e1cd74d530c7338e05bec844049681bc
