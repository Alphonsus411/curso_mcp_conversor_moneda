import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// Crear el servidor
const server = new McpServer({
    name: "servidor-mcp-monedas",
    version: "1.0.0", 
});

// Crear una herramienta para sacar el valor de una moneda
server.registerTool("valor_monedas",
    {
        title: "Conseguir el valor de una moneda",
        description: "Devuelve el valor actual de una moneda respecto al dólar estadounidense (USD), que es la moneda base (1 USD = X unidades de la moneda indicada). La moneda se indica con su código (USD, EUR, GBP...), sin distinguir mayúsculas; por ejemplo, para EUR devuelve cuántos euros equivalen a 1 USD. Falla si la moneda no existe en la API",
        inputSchema: {
            currency: z.string({ error: "La moneda debe ser un texto con su código, por ejemplo USD, EUR o GBP" })
                .min(1,"Debes indicar la moneda, por ejemplo USD, EUR, GBP, etc.")
                .describe("Código de la moneda cuyo valor se quiere consultar, por ejemplo USD, EUR o GBP (no distingue mayúsculas)"),
        }
    }, 
    async({ currency }) => {
        const url = "https://cdn.moneyconvert.net/api/latest.json";
        const response = await fetch(url);

        if(!response.ok){
            throw new Error("Error al acceder a la API de conversión de monedas");
        } 

        const data = await response.json();

        // Las tasas deben venir con USD como moneda base
        if(data.base !== "USD"){
            throw new Error(`La API devolvió una moneda base inesperada (${data.base}); se esperaba USD`);
        }

        const value =data.rates[currency.toUpperCase()];
                    // data.rates.EUR, data.rates.GBP, data.rates.USD, etc.       
        if(value === undefined){
            throw new Error(`No se encontró el valor de la moneda ${currency}`);
        }

        return {
            content: [
                {
                    type: "text",
                    text: `El valor actual de la moneda ${currency.toUpperCase()} es: ${value}`
                }
            ]
        }
    }
 )

// Crear una herramienta para convertir una cifra de una moneda a otra
server.registerTool("convertir_moneda",
    {
        title: "Convertir una cifra de una moneda a otra",
        description: "Convierte una cantidad de una moneda de origen a una moneda de destino usando las tasas actuales (base USD). Las monedas se indican con su código (USD, EUR, GBP...), sin distinguir mayúsculas, y el resultado se redondea a 2 decimales",
        inputSchema: {
            amount: z.number({ error: "La cantidad debe ser un número, por ejemplo 100 o 25.5" })
                .positive("Debes indicar una cantidad mayor que 0")
                .describe("Cantidad a convertir, expresada en la moneda de origen; debe ser mayor que 0"),
            from: z.string({ error: "La moneda de origen debe ser un texto con su código, por ejemplo USD, EUR o GBP" })
                .min(1,"Debes indicar la moneda de origen, por ejemplo USD, EUR, GBP, etc.")
                .describe("Código de la moneda de origen, por ejemplo USD, EUR o GBP (no distingue mayúsculas)"),
            to: z.string({ error: "La moneda de destino debe ser un texto con su código, por ejemplo USD, EUR o GBP" })
                .min(1,"Debes indicar la moneda de destino, por ejemplo USD, EUR, GBP, etc.")
                .describe("Código de la moneda de destino, por ejemplo USD, EUR o GBP (no distingue mayúsculas)"),
        }
    },
    async({ amount, from, to }) => {
        const url = "https://cdn.moneyconvert.net/api/latest.json";
        const response = await fetch(url);

        if(!response.ok){
            throw new Error("Error al acceder a la API de conversión de monedas");
        }

        const data = await response.json();

        // Las tasas deben venir con USD como moneda base
        if(data.base !== "USD"){
            throw new Error(`La API devolvió una moneda base inesperada (${data.base}); se esperaba USD`);
        }

        const fromValue =data.rates[from.toUpperCase()];
        const toValue = data.rates[to.toUpperCase()];
                    // data.rates.EUR, data.rates.GBP, data.rates.USD, etc.
        if(fromValue === undefined){
            throw new Error(`No se encontró el valor de la moneda ${from}`);
        }

        if(toValue === undefined){
            throw new Error(`No se encontró el valor de la moneda ${to}`);
        }

        // Evita dividir entre 0 si la API devolviera un valor nulo para la moneda de origen
        if(fromValue === 0){
            throw new Error(`La moneda ${from} tiene un valor de 0 y no se puede usar como origen`);
        }

        // Se pasa la cantidad a la moneda base y de ahí a la moneda de destino
        const result = (amount / fromValue) * toValue;

        return {
            content: [
                {
                    type: "text",
                    text: `${amount} ${from.toUpperCase()} equivalen a ${result.toFixed(2)} ${to.toUpperCase()}`
                }
            ]
        }
    }
 )

// Conexión del MCP a la IA
const transport = new StdioServerTransport();
await server.connect(transport);


