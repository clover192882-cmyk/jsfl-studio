// Each render executes in a fresh, disposable worker.
self.onmessage = ({data}) => {
  const logs=[], keys=new Map([[0,[]]]);
  let current=0,total=1,fill={style:'solid',color:'#000000'},stroke={style:'solid',color:'#000000',thickness:1};
  const clone=value=>JSON.parse(JSON.stringify(value));
  function index(value){if(!Number.isInteger(value)||value<0||value>=600)throw Error('Frame indices must be integers from 0 to 599.');return value;}
  function active(at=current){let start=0;for(const key of keys.keys())if(key<=at&&key>start)start=key;return keys.get(start);}
  function budget(){let count=0;for(const shapes of keys.values())count+=shapes.length;if(count>100000)throw Error('An animation can contain at most 100,000 shapes across its keyframes.');}
  function keyframe(at=current,blank=false){index(at);if(blank)keys.set(at,[]);else if(!keys.has(at))keys.set(at,clone(active(at)));total=Math.max(total,at+1);doc.selection=[];budget();}
  const layer={name:'Layer 1',get frames(){return Array.from({length:total},(_,i)=>{let start=0;for(const key of keys.keys())if(key<=i&&key>start)start=key;const next=[...keys.keys()].filter(k=>k>start).sort((a,b)=>a-b)[0]??total;return {startFrame:start,duration:next-start,elements:keys.get(start)};});}};
  const timeline={
    layers:[layer],
    get currentFrame(){return current;},set currentFrame(value){index(value);if(value>=total)throw Error('Create a frame with insertFrames or insertBlankKeyframe before selecting it.');current=value;doc.selection=[];},
    get frameCount(){return total;},
    get currentLayer(){return 0;},set currentLayer(value){if(value!==0)throw Error('This preview supports one timeline layer.');},
    insertBlankKeyframe:at=>keyframe(at,true),insertKeyframe:at=>keyframe(at,false),
    insertFrames(count=1,allLayers=true,at=current){
      if(!Number.isInteger(count)||count<1||total+count>600)throw Error('An animation supports 1 to 600 frames.');index(at);if(at>=total)throw Error('The insertion frame must exist.');
      for(const key of [...keys.keys()].sort((a,b)=>b-a))if(key>at){keys.set(key+count,keys.get(key));keys.delete(key);}total+=count;doc.selection=[];
    }
  };
  function add(type,props){const shapes=active();if(shapes.length>=50000)throw Error('A frame can contain at most 50,000 shapes.');const shape={type,...props,fill:{...fill},stroke:{...stroke}};shapes.push(shape);doc.selection=[shape];return shape;}
  const doc={
    width:960,height:640,backgroundColor:'#f5efe3',frameRate:24,selection:[],
    getCustomFill:()=>({...fill}),setCustomFill:f=>{fill={...f}},getCustomStroke:()=>({...stroke}),setCustomStroke:s=>{stroke={...s}},
    addNewRectangle:(rect,roundness=0)=>add('rect',{...rect,roundness}),addNewOval:rect=>add('oval',{...rect}),addNewLine:(start,end)=>add('line',{start,end}),
    addNewText:rect=>add('text',{...rect,text:'',fontSize:24,color:fill.color,font:'sans-serif'}),
    setTextString:text=>doc.selection.filter(s=>s.type==='text').forEach(s=>s.text=String(text)),
    setElementTextAttr:(key,value)=>doc.selection.filter(s=>s.type==='text').forEach(s=>s[({size:'fontSize',face:'font',fillColor:'color'})[key]||key]=value),
    selectAll:()=>{doc.selection=[...active()]},selectNone:()=>{doc.selection=[]},
    deleteSelection:()=>{const shapes=active();for(const s of doc.selection){const i=shapes.indexOf(s);if(i>=0)shapes.splice(i,1)}doc.selection=[]},
    moveSelectionBy:({x,y})=>doc.selection.forEach(s=>{if(s.type==='line'){s.start={x:s.start.x+x,y:s.start.y+y};s.end={x:s.end.x+x,y:s.end.y+y}}else{s.left+=x;s.right+=x;s.top+=y;s.bottom+=y}}),
    getTimeline:()=>timeline
  };
  const fl={getDocumentDOM:()=>doc,createDocument:()=>doc,trace:(...args)=>logs.push(args.map(String).join(' ')),outputPanel:{clear:()=>{logs.length=0}}};
  try{
    new Function('fl','flash','alert',data.code)(fl,fl,message=>logs.push(String(message)));
    if(!Number.isInteger(doc.width)||!Number.isInteger(doc.height)||doc.width<1||doc.height<1||doc.width>8192||doc.height>8192)throw Error('Stage dimensions must be integers between 1 and 8192 pixels.');
    if(!Number.isFinite(doc.frameRate)||doc.frameRate<1||doc.frameRate>120)throw Error('Frame rate must be between 1 and 120 FPS.');
    budget();
    const positions=[...keys.keys()].sort((a,b)=>a-b);
    const keyframes=positions.map((at,i)=>({index:at,duration:(positions[i+1]??total)-at,shapes:keys.get(at)}));
    self.postMessage({ok:true,shapes:keyframes[0].shapes,logs,document:{width:doc.width,height:doc.height,backgroundColor:doc.backgroundColor,frameRate:doc.frameRate},timeline:{frameCount:total,keyframes}});
  }catch(error){self.postMessage({ok:false,error:error.message,logs});}
};
