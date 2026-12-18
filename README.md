# Account Management API

API REST en NestJS y TypeScript para abrir, consultar y cerrar el día de una cuenta bancaria, registrar abonos y cargos y comparar el saldo calculado con el saldo informado por el banco.

El proyecto sigue **Clean Architecture y DDD**: las reglas viven en el dominio (`AccountDay`, `Money`, `Movement`), los casos de uso coordinan y la infraestructura traduce HTTP y guarda en memoria.

- **Pantalla:** <a href="https://github.com/Bellota22/account-management-frontend" target="_blank" rel="noopener noreferrer">account-management-frontend</a>
- **Reglas del proyecto:** [AGENTS.md](./AGENTS.md)
- **Modelo de dominio:** [docs/domain.md](./docs/domain.md)
- **Notas de decisiones y supuestos:** [NOTA.md](./NOTA.md)

## Arquitectura

```mermaid
flowchart LR
  subgraph Infraestructura
    HTTP["Controladores HTTP + DTO"]
    REPO["InMemoryAccountDayRepository"]
    SWAGGER["Swagger /docs"]
  end
  subgraph Aplicacion["Aplicación"]
    UC["Casos de uso: OpenAccountDay, AddMovement, GetAccountDay, CloseAccountDay"]
    PORT["AccountDayRepository (puerto)"]
  end
  subgraph Dominio
    AGG["AccountDay (agregado)"]
    MONEY["Money (objeto de valor)"]
    MOV["Movement (entidad)"]
  end
  HTTP --> UC
  UC --> AGG
  AGG --> MONEY
  AGG --> MOV
  UC --> PORT
  REPO -. implementa .-> PORT
  SWAGGER -. documenta .-> HTTP
```

La infraestructura depende de la aplicación y la aplicación del dominio; el dominio no conoce HTTP ni el repositorio.

## Requisitos

- Node.js 20 o superior
- pnpm

No requiere Docker ni base de datos. La persistencia es en memoria y se pierde al reiniciar el proceso.

## Inicio rápido

```bash
pnpm install --frozen-lockfile
pnpm test:unit
pnpm lint
pnpm build
pnpm start
```

La API queda disponible en `http://localhost:3000`.

### Documentación OpenAPI

- Swagger UI: `http://localhost:3000/docs`
- OpenAPI JSON: `http://localhost:3000/docs-json`

### Otros comandos

```bash
pnpm format   # aplica Prettier a src y tests
```

## Endpoints

Todas las rutas están versionadas bajo `/v1`. El dinero se expresa en **centavos enteros** en la API: `100 centavos = S/ 1,00`.

| Método | Ruta | Descripción | Éxito |
|---|---|---|---|
| `POST` | `/v1/account-days` | Abre el día de una cuenta | `201` |
| `GET` | `/v1/account-days/:accountNumber/:date` | Consulta el día y sus movimientos | `200` |
| `POST` | `/v1/account-days/:accountNumber/:date/movements` | Agrega un abono (`CREDIT`) o cargo (`DEBIT`) | `201` |
| `POST` | `/v1/account-days/:accountNumber/:date/closings` | Cierra el día con el saldo informado por el banco | `201` |

Los errores de negocio responden `400` con:

```json
{
  "error": {
    "code": "DAY_NOT_FOUND",
    "message": "El día de la cuenta no existe.",
    "details": ["La cuenta 104020010 no tiene el día 2026-11-17."]
  }
}
```

Una solicitud con formato inválido responde `422`.

## Flujo de prueba

La API arranca sin días. Abrí el día con los datos del ejemplo:

```bash
curl -X POST http://localhost:3000/v1/account-days \
  -H 'Content-Type: application/json' \
  -d '{"accountNumber":"104020010","date":"2026-11-16","openingBalanceInCents":100000,"currency":"PEN"}'
```

Agregá un abono de S/ 250.00 (`25000` centavos) y un cargo de S/ 100.00 (`10000` centavos):

```bash
DAY=http://localhost:3000/v1/account-days/104020010/2026-11-16

curl -X POST "$DAY/movements" \
  -H 'Content-Type: application/json' \
  -d '{"kind":"CREDIT","amountInCents":25000,"currency":"PEN","description":"Cobranza"}'

curl -X POST "$DAY/movements" \
  -H 'Content-Type: application/json' \
  -d '{"kind":"DEBIT","amountInCents":10000,"currency":"PEN","description":"Proveedor"}'

curl "$DAY"
```

El saldo calculado es `115000` (S/ 1,150.00). Si el banco informa `114000`, el cierre responde `400` con `CLOSING_BALANCE_MISMATCH` y el día sigue `OPEN`. Si informa `115000`, responde `201` y el día queda `CLOSED`.

```bash
curl -X POST "$DAY/closings" \
  -H 'Content-Type: application/json' \
  -d '{"bankBalanceInCents":115000,"currency":"PEN"}'
```

Un día `CLOSED` rechaza nuevos movimientos y nuevos cierres con `DAY_CLOSED`. Para otra fecha, abrí un día nuevo con `POST /v1/account-days` usando esa fecha. La pantalla incluida en el repositorio frontend está fijada al día del enunciado (`104020010`, `2026-11-16`).

## Pruebas

Las pruebas están en `tests/unit` y usan Jest y Supertest:

- Dominio: `accountDay.aggregate.test.ts`, `money.value-object.test.ts`, `closeAccountDay.test.ts`
- Casos de uso: apertura, movimientos y cierre
- Controladores HTTP y documentación OpenAPI: `swagger.test.ts`

```bash
pnpm test:unit
```
