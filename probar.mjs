// Prueba manual: arranca main.js por stdio, llama a las herramientas y muestra
// las respuestas. No hace aserciones (no es un test automatizado) y usa la API real.
// Uso: npm run probar
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const transport = new StdioClientTransport({ command: "node", args: ["main.js"] });
const client = new Client({ name: "probar", version: "1.0.0" });
await client.connect(transport);

console.log("Herramientas:", (await client.listTools()).tools.map((t) => t.name).join(", "));

const llamadas = [
    ["valor_monedas", { currency: "eur" }],
    ["valor_monedas", { currency: "XXX" }],
    ["valor_monedas", { currency: "" }],
    ["convertir_moneda", { amount: 100, from: "usd", to: "eur" }],
    ["convertir_moneda", { amount: 50, from: "EUR", to: "GBP" }],
    ["convertir_moneda", { amount: -5, from: "EUR", to: "GBP" }],
    ["convertir_moneda", { amount: 10, from: "EUR", to: "ZZZ" }],
];

for (const [name, args] of llamadas) {
    let salida;
    try {
        const r = await client.callTool({ name, arguments: args });
        salida = `${r.isError ? "ERROR" : "OK"}: ${r.content[0].text}`;
    } catch (e) {
        salida = `ERROR: ${e.message}`;
    }
    console.log(`\n${name} ${JSON.stringify(args)}\n  ${salida}`);
}

await client.close();
