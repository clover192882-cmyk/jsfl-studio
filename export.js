import { frameCount, keyframes } from './animation.js';
// Recreate the supported scene using Adobe Animate's native drawing commands.
export function exportAnimate(scene) {
  if (!scene?.document || !Array.isArray(scene.shapes)) throw new Error('Render a script before exporting.');
  const q = value => JSON.stringify(value).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  const d=scene.document;
  const lines=['// Created by JSFL Studio. Run with Commands > Run Command in Adobe Animate.', '// Opens a new document and creates editable shapes and animation keyframes. Save the result as an FLA.', '(function () {', 'var doc = fl.createDocument();', 'if (!doc) { throw new Error("Could not create an Animate document."); }', `doc.width = ${q(d.width)};`, `doc.height = ${q(d.height)};`, `doc.backgroundColor = ${q(d.backgroundColor)};`, `doc.frameRate = ${q(d.frameRate)};`];
  const count=frameCount(scene);
  lines.push('var timeline = doc.getTimeline();');
  if(count>1)lines.push(`timeline.insertFrames(${count-1}, true, 0);`);
  for(const key of keyframes(scene)){
    if(key.index>0)lines.push(`timeline.insertBlankKeyframe(${key.index});`);
    lines.push(`timeline.currentFrame = ${key.index};`);
    for(const s of key.shapes) {
    lines.push('doc.selectNone();','var fill = doc.getCustomFill("toolbar");');
    lines.push(`fill.style = ${q(['none','noFill'].includes(s.fill.style)?'noFill':'solid')};`);
    if(s.fill.color) lines.push(`fill.color = ${q(s.fill.color)};`);
    lines.push('doc.setCustomFill(fill);','var stroke = doc.getCustomStroke("toolbar");',`stroke.style = ${q(['none','noStroke'].includes(s.stroke.style)?'noStroke':'solid')};`);
    if(s.stroke.color)lines.push(`stroke.color = ${q(s.stroke.color)};`);
    lines.push(`stroke.thickness = ${q(s.stroke.thickness || 1)};`,'doc.setCustomStroke(stroke);');
    const bounds={left:s.left,top:s.top,right:s.right,bottom:s.bottom};
    if(s.type==='rect')lines.push(`doc.addNewRectangle(${q(bounds)}, ${q(s.roundness||0)});`);
    else if(s.type==='oval')lines.push(`doc.addNewOval(${q(bounds)});`);
    else if(s.type==='line')lines.push(`doc.addNewLine(${q(s.start)}, ${q(s.end)});`);
    else if(s.type==='text')lines.push(`doc.addNewText(${q(bounds)});`,`doc.setTextString(${q(s.text)});`,`doc.setElementTextAttr("size", ${q(s.fontSize)});`,`doc.setElementTextAttr("face", ${q(s.font==='sans-serif'?'Arial':s.font)});`,`doc.setElementTextAttr("fillColor", ${q(s.color)});`);
  }
  }
  lines.push('timeline.currentFrame = 0;','doc.selectNone();','fl.trace("JSFL Studio: artwork created. Save this document as an FLA.");','})();','');
  return lines.join('\n');
}
