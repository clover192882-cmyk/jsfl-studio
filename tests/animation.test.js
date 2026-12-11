import {test} from 'node:test';
import assert from 'node:assert/strict';
import {frameShapes,frameCount,validateScene} from '../animation.js';
const scene={document:{frameRate:24},shapes:[],timeline:{frameCount:5,keyframes:[{index:0,duration:3,shapes:[{left:1}]},{index:3,duration:2,shapes:[{left:2}]}]}};
test('frame queries resolve held keyframes and bounds',()=>{validateScene(scene);assert.equal(frameCount(scene),5);assert.equal(frameShapes(scene,2)[0].left,1);assert.equal(frameShapes(scene,3)[0].left,2);for(const frame of [-1,5,1.5])assert.throws(()=>frameShapes(scene,frame),/Frame/)});
test('malformed timeline reports are rejected',()=>{for(const timeline of [{frameCount:3601,keyframes:[]},{frameCount:5,keyframes:[{index:1,duration:4,shapes:[]}]},{frameCount:5,keyframes:[{index:0,duration:1,shapes:[]}]}])assert.throws(()=>validateScene({...scene,timeline}),/timeline|keyframe/i)});
