# curso_mcp_conversor_moneda

Servidor MCP (`servidor-mcp-monedas`) para consultar el valor de una moneda y convertir cantidades entre monedas. Usa las tasas de `https://cdn.moneyconvert.net/api/latest.json`, que tienen **USD como moneda base**.

## Instalación y arranque

```bash
npm install
node main.js          # arranca el servidor por stdio
npm run inspector     # abre el MCP Inspector con mcp-inspector.json
```

En el inspector, elige `servidor-mcp-monedas` y pulsa **Connect**.

## Herramientas

### `valor_monedas`

Devuelve el valor de una moneda respecto a USD (1 USD = X unidades de la moneda indicada).

| Parámetro  | Tipo   | Descripción                                                  |
|------------|--------|--------------------------------------------------------------|
| `currency` | string | Código de la moneda (USD, EUR, GBP...). No distingue mayúsculas |

### `convertir_moneda`

Convierte una cantidad de una moneda de origen a otra de destino. El resultado se redondea a 2 decimales.

| Parámetro | Tipo   | Descripción                                          |
|-----------|--------|------------------------------------------------------|
| `amount`  | number | Cantidad a convertir; debe ser mayor que 0           |
| `from`    | string | Código de la moneda de origen. No distingue mayúsculas |
| `to`      | string | Código de la moneda de destino. No distingue mayúsculas |

## Ejemplos de uso

Las tasas cambian con el tiempo, así que los valores concretos son orientativos.

### Valor de una moneda

Petición: `valor_monedas` con `currency = EUR`

```
El valor actual de la moneda EUR es: 0.92464908
```

Con `currency = usd` (minúsculas) devuelve `El valor actual de la moneda USD es: 1`, porque USD es la base.

### Conversión

Petición: `convertir_moneda` con `amount = 100`, `from = USD`, `to = EUR`

```
100 USD equivalen a 92.46 EUR
```

También funciona en minúsculas (`from = usd`, `to = eur`).

### Errores

| Petición                                          | Respuesta                                                        |
|---------------------------------------------------|------------------------------------------------------------------|
| `valor_monedas` con `currency = XXX`              | `No se encontró el valor de la moneda XXX`                       |
| `convertir_moneda` con `from = XXX`               | `No se encontró el valor de la moneda XXX`                       |
| `convertir_moneda` con `amount = -5` o `0`        | `Debes indicar una cantidad mayor que 0`                         |
| `convertir_moneda` con `amount = abc`             | `La cantidad debe ser un número, por ejemplo 100 o 25.5`         |
| `convertir_moneda` sin `from`                     | `La moneda de origen debe ser un texto con su código, por ejemplo USD, EUR o GBP` |
| `valor_monedas` sin `currency`                    | `La moneda debe ser un texto con su código, por ejemplo USD, EUR o GBP` |

Si la API devolviera una moneda base distinta de USD, ambas herramientas fallan con `La API devolvió una moneda base inesperada (X); se esperaba USD`.

## Prueba manual

```bash
npm run probar
```

Ejecuta [probar.mjs](probar.mjs), que arranca el servidor, llama a ambas herramientas (casos correctos y de error) e imprime las respuestas. No hace aserciones: hay que revisar la salida a ojo, y usa la API real, así que necesita conexión.

## Probar desde la línea de comandos

El modo CLI del inspector permite llamar a las herramientas sin abrir el navegador:

```bash
npx @modelcontextprotocol/inspector --cli node main.js --method tools/call \
  --tool-name convertir_moneda --tool-arg amount=100 --tool-arg from=USD --tool-arg to=EUR

npx @modelcontextprotocol/inspector --cli node main.js --method tools/call \
  --tool-name valor_monedas --tool-arg currency=EUR
```
