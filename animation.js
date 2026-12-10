export function frameCount(scene){return scene?.timeline?.frameCount??1;}
export function keyframes(scene){return scene?.timeline?.keyframes??[{index:0,duration:1,shapes:scene.shapes}];}
export function frameShapes(scene,frame=0){
  if(!Number.isInteger(frame)||frame<0||frame>=frameCount(scene))throw Error(`Frame must be an integer from 0 to ${frameCount(scene)-1}.`);
  const frames=keyframes(scene);let result=frames[0].shapes;
  for(const key of frames){if(key.index>frame)break;result=key.shapes;}return result;
}
export function validateScene(scene){
  const count=frameCount(scene),frames=keyframes(scene);let previous=-1,total=0;
  if(!Number.isInteger(count)||count<1||count>600||!Array.isArray(frames)||frames.length<1||frames[0].index!==0)throw Error('Invalid timeline. Expected 1–600 frames starting at keyframe 0.');
  for(let i=0;i<frames.length;i++){
    const key=frames[i];if(!Number.isInteger(key.index)||key.index<=previous||key.index>=count||!Array.isArray(key.shapes)||key.shapes.length>50000||key.duration!==(frames[i+1]?.index??count)-key.index)throw Error('Invalid keyframe order, duration, or shape count.');
    total+=key.shapes.length;previous=key.index;
  }
  if(total>100000)throw Error('An animation supports at most 100,000 shapes across its keyframes.');
  if(!scene.document||!Number.isFinite(scene.document.frameRate)||scene.document.frameRate<1||scene.document.frameRate>120)throw Error('Frame rate must be between 1 and 120 FPS.');
}
