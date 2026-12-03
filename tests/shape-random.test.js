/* Random shape phrase: eligibility, selected deck, count, colour, and night contrast. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const scope={window:{}};vm.createContext(scope);vm.runInContext(read("js/shared/shape-random.js"),scope);
const api=scope.window.ALTE_SHAPE_RANDOM;
const circle={id:"circle",category:"shapes"},star={id:"star",category:"shapes"};
const state={deck:[circle,{id:"dog",category:"animals"},star],position:0,gameMode:"flashcards",displayMode:"pictureText",shapeNumberEnabled:true,shapeColourPhraseEnabled:true,shapeCount:1,shapeColours:{circle:"red",star:"blue"}};
const counts=[1,2,3,4,5],colours=[{id:"red"},{id:"blue"},{id:"green"}],colourName=card=>state.shapeColours[card.id];
assert.equal(api.canRandomise(state,circle),true);
for(const displayMode of ["pictureText","picture","text"]) {
 const sample={...state, displayMode, shapeColours:{...state.shapeColours}};
 assert.equal(api.canRandomise(sample,circle),true,displayMode);
 const values=[.99,.7,.99];
 assert.equal(api.randomise(sample,circle,counts,colours,card=>sample.shapeColours[card.id],()=>values.shift()),true);
 assert.equal(sample.position,2);
 assert.equal(sample.shapeCount,4);
 assert.equal(sample.shapeColours.star,"green");
 for(const key of ["shapeNumberEnabled","shapeColourPhraseEnabled"]) {
  sample[key]=false;
  assert.equal(api.canRandomise(sample,star),false);
  assert.equal(api.randomise(sample,star,counts,colours,colourName,()=>0),false);
  sample[key]=true;
 }
}
for(const [key,value] of [["gameMode","missing"],["shapeNumberEnabled",false],["shapeColourPhraseEnabled",false]]) {
 const original=state[key];state[key]=value;
 assert.equal(api.canRandomise(state,circle),false);
 assert.equal(api.randomise(state,circle,counts,colours,colourName,()=>0),false);
 state[key]=original;
}
assert.equal(api.canRandomise(state,null),false);
assert.equal(api.canRandomise(state,state.deck[1]),false);
const values=[.99,.7,.99];
assert.equal(api.randomise(state,circle,counts,colours,colourName,()=>values.shift()),true);
assert.equal(state.position,2);assert.equal(state.shapeCount,4);assert.equal(state.shapeColours.star,"green");assert.equal(state.shapeColours.circle,"red");
state.deck=[circle];state.position=0;state.shapeCount=1;
assert.equal(api.randomise(state,circle,counts,colours,colourName,()=>0),true);
assert.equal(state.position,0);assert.equal(state.shapeCount,2);
assert.equal(api.randomise(state,circle,[],colours,colourName,()=>0),false);
const core=read("js/classroom.js"),loader=read("js/unit-loader.js");
assert.match(core,/replaceChildren\(randomAll, \.\.\.numberButtons\)/);
assert.match(core,/randomAll\.hidden = !showTowers \|\| !window\.ALTE_SHAPE_RANDOM\.canRandomise/);
assert.ok(loader.indexOf('loadScript("js/shared/shape-random.js")')>=0&&loader.indexOf('loadScript("js/shared/shape-random.js")')<loader.indexOf('loadScript("js/classroom.js")'));
assert.match(read("css/classroom-shape-practice.css"),/\.shape-random-all\s*\{[^}]*margin-bottom: 16px;/s);
assert.match(read("css/classroom-lights.css"),/\.shape-practice-tower :is\(\.shape-number-choice,\.shape-random-all\)\s*\{[^}]*background: var\(--soft\);[^}]*color: var\(--ink\);/s);
console.log("Shape randomisation: settings, selected shapes, independent number and colour, and Lights Off checks passed.");
