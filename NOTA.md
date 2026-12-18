# Decisiones y supuestos

Conservé el repositorio en memoria. `save` guarda una copia por cuenta y fecha: cambiar un día leído no modifica lo almacenado hasta guardar. Los datos se pierden al reiniciar. Asumí que el banco puede informar cero o un saldo negativo, en centavos enteros y en la moneda de la cuenta.

Elegí `POST /v1/account-days/:accountNumber/:date/closings` con `bankBalanceInCents` y `currency`: se crea el cierre del día. Responde `201` sin cuerpo, como movimientos; el `GET` del día muestra `CLOSED`. `AccountDay` compara el saldo informado con el calculado. Si difieren, indica cuánto falta o sobra sin cambiar el estado.

En la pantalla, TanStack Query gestiona la consulta y el envío. La lista solo presenta movimientos confirmados. El formulario conserva lo escrito si la API rechaza la operación; tras el éxito se consulta el día nuevamente. La conversión de soles a centavos no depende de React. Para una pantalla no agregué otro gestor de estado, carga diferida de rutas ni infraestructura externa.

La documentación OpenAPI está disponible en `GET /docs` (Swagger UI) y `GET /docs-json` con los endpoints, modelos, ejemplos y errores.

Como extensión posterior al alcance original, agregué un Dockerfile por proyecto y `docker-compose.yml` en la raíz. `docker compose up --build` expone la API en `3000` y la pantalla en `5173`, con el proxy de Vite apuntando a `backend:3000`. La persistencia sigue en memoria y sin volúmenes.

Usé IA para analizar el proyecto, implementar código y pruebas, y verificar el flujo completo con la API local y el navegador.
