export const capabilities={
  apiVersion:2,
  agentWorkflow:['capabilities','read','write --revision N','status','audit','png --frame N','export'],
  preferredAnimation:'Draw each asset once, convert it to a symbol, place one instance on each tween layer, and use sparse endpoint keys with classic motion tweens. Preserve native structure on export.',
  limits:{frames:600,fps:[1,120],layers:32,symbols:256,symbolDepth:16,storedObjects:100000},
  document:['getTimeline','getCustomFill','setCustomFill','getCustomStroke','setCustomStroke','addNewRectangle','addNewOval','addNewPrimitiveRectangle','addNewPrimitiveOval','addNewLine','addNewText','setTextString','setElementTextAttr','selectAll','selectNone','deleteSelection','moveSelectionBy','convertToSymbol','addItem','scaleSelection','rotateSelection','setElementProperty','getSelectionRect'],
  timeline:['currentFrame','currentLayer','frameCount','layers','addNewLayer','findLayerIndex','insertFrames','insertKeyframe','insertBlankKeyframe','createMotionTween'],
  frame:['startFrame','duration','elements','tweenType','tweenEasing','motionTweenRotate','motionTweenRotateTimes','motionTweenScale'],
  library:['items','itemExists','findItemIndex','selectItem','addItemToDocument'],
  instance:['x','y','scaleX','scaleY','rotation','colorAlphaPercent','name','libraryItem'],
  tween:{type:'classic motion',oneSymbolPerLayer:true,easing:[-100,100],properties:['x','y','scaleX','scaleY','rotation','colorAlphaPercent'],rotation:['auto','none','clockwise','counter-clockwise']},
  nativeExport:{librarySymbols:true,multipleLayers:true,classicMotionTweens:true,sparseKeyframes:true,expandsTweenFrames:false,isolatedDrawingPrimitives:true,explicitFillStrokeSuppression:true,explicitStrokeShapeFill:true,reusesCompatibleInstanceKeys:true,exportAudit:true},
  unsupported:['shape tweens','modern motion-object XML','custom ease curves','nested symbol timelines','ActionScript','mask/guide/folder layers','FLA parsing','bitmap imports','arbitrary paths','gradients']
};
