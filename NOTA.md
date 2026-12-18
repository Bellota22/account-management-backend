# Decisiones y supuestos

Conservé el repositorio en memoria. `save` guarda una copia por cuenta y fecha: cambiar un día leído no modifica lo almacenado hasta guardar. Los datos se pierden al reiniciar. La API usa centavos enteros: **100 centavos = S/ 1,00**; la pantalla recibe soles y convierte. Asumí que el banco puede informar cero o un saldo negativo.

Elegí `POST /v1/account-days/:accountNumber/:date/closings` con `bankBalanceInCents` y `currency`: se crea el cierre del día. Responde `201` sin cuerpo, como movimientos; el `GET` del día muestra `CLOSED`. `AccountDay` compara el saldo informado con el calculado. Si difieren, indica cuánto falta o sobra sin cambiar el estado.

En la pantalla, TanStack Query gestiona la consulta y el envío. La lista solo presenta movimientos confirmados. El formulario conserva lo escrito si la API rechaza la operación; tras el éxito se consulta el día nuevamente. La conversión de soles a centavos no depende de React. La documentación OpenAPI está en `GET /docs` y `GET /docs-json`. No agregué Docker, base de datos, autenticación ni otro gestor de estado.

## Preguntas abiertas

- ¿El saldo informado por el banco puede ser cero o negativo? Lo admití como entero.
- ¿Basta validar el formato `YYYY-MM-DD` o debe rechazarse una fecha de calendario inexistente? Hoy se valida el formato.

Usé IA para analizar el proyecto, implementar código y pruebas, y verificar el flujo completo con la API local y el navegador.
