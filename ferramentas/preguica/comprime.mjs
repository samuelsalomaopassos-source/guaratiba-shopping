// Recomprime o guaratibinha.glb sem mexer no desenho: mesma malha, ossos, animações, nomes e textura.
// meshopt no nível alto (com filtros), posições e UV em 11 bits, normais em 8. Na v=131: de 2,2 para 1,5 MB no fio.
// Não simplificar a malha: a textura deste modelo tem emendas demais e o rosto estraga (testado de 12 a 63 mil triângulos,
// em dez/2026; o sorriso some e aparecem manchas nas bochechas).
// Precisa de uma pasta com
//   npm i @gltf-transform/core@4.5.1 @gltf-transform/extensions@4.5.1 @gltf-transform/functions@4.5.1 meshoptimizer@1.2.0
// Uso: node comprime.mjs <pasta com node_modules> <entrada.glb> <saída.glb>
import path from "node:path";
import { createRequire } from "node:module";
const [mods, entrada, saida] = process.argv.slice(2);
const req = createRequire(path.join(path.resolve(mods), "x.js"));
const { NodeIO } = req("@gltf-transform/core");
const { ALL_EXTENSIONS } = req("@gltf-transform/extensions");
const { dequantize, weld, meshopt } = req("@gltf-transform/functions");
const { MeshoptEncoder, MeshoptDecoder } = req("meshoptimizer");
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ "meshopt.decoder": MeshoptDecoder, "meshopt.encoder": MeshoptEncoder });
const doc = await io.read(entrada);
await doc.transform(dequantize(), weld(), meshopt({ encoder: MeshoptEncoder, level: "high", quantizePosition: 11, quantizeTexcoord: 11 }));
await io.write(saida, doc);
console.log("gerado:", saida);
