import { NodeIO } from "@gltf-transform/core";
import { prune, dedup } from "@gltf-transform/functions";
const io = new NodeIO();
const D = "/tmp/fbx/out/";
const main = await io.read(D + "preguica-mixamo.glb");
const root = main.getRoot();
for (const a of root.listAnimations()) a.dispose();
const porNome = new Map(root.listNodes().map(n => [n.getName(), n]));
const clipes = { andar: "Start_Walking", acenar: "Waving", parado: "Idle_1", bocejo: "Yawn", olhar: "Looking_Around", reverencia: "Quick_Formal_Bow", reagir: "Reacting", pose: "Male_Standing_Pose", deitar: "Laying",
  danca1: "Hip_Hop_Dancing", danca2: "Swing_Dancing", danca3: "Moonwalk",
  gesto1: "happy_hand_gesture", gesto2: "head_nod_yes", gesto3: "acknowledging", gesto4: "being_cocky", gesto6: "relieved_sigh" };
for (const [nome, arq] of Object.entries(clipes)) {
  const doc = await io.read(D + arq + ".glb");
  const src = doc.getRoot().listAnimations().sort((a, b) => b.listChannels().length - a.listChannels().length)[0];
  const anim = main.createAnimation(nome);
  for (const ch of src.listChannels()) {
    const alvo = porNome.get(ch.getTargetNode().getName()); if (!alvo) continue;
    const path = ch.getTargetPath();
    if (path === "scale") continue;
    const s = ch.getSampler();
    const inp = main.createAccessor().setType("SCALAR").setArray(s.getInput().getArray().slice());
    const out = main.createAccessor().setType(s.getOutput().getType()).setArray(s.getOutput().getArray().slice());
    const ns = main.createAnimationSampler().setInput(inp).setOutput(out).setInterpolation(s.getInterpolation());
    anim.addSampler(ns).addChannel(main.createAnimationChannel().setTargetNode(alvo).setTargetPath(path).setSampler(ns));
  }
  console.log(nome, anim.listChannels().length, src.listChannels()[0]?.getSampler().getInput().getMax([])[0]);
}
await main.transform(prune(), dedup());
await io.write("/tmp/fbx/junto.glb", main);
