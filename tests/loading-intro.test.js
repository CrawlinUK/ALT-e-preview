/* Independent LD-unit / TL-unit timing, with virtual time and no HTML rendering. */
"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8"),scope={window:{}};
vm.createContext(scope);vm.runInContext(read("js/loading-intro.js"),scope);
const api=scope.window.ALTE_LOADING_INTRO;
assert.equal(api.formatTitle({bookId:"book1",unitNumber:1,unitTitle:"Hello!"}),"Unit 1 Hello!");
assert.equal(api.formatTitle({bookId:"categories",unitNumber:"",unitTitle:"Jobs"}),"Jobs");
function node(){const classes=new Set();return {classes,classList:{add:k=>classes.add(k)},remove(){this.removed=true}};}
function titleNode(){
 return {children:[],replaceChildren(){this.children=[]},append(...nodes){this.children.push(...nodes)},get textContent(){return this.children.map(n=>typeof n==="string"?n:n.textContent).join("")}};
}
const hello={bookId:"book1",unitNumber:1,unitTitle:"Hello!"};
const longTitle={bookId:"book1",unitNumber:5,unitTitle:"What do you like?"};
const jobs={bookId:"categories",unitNumber:"",unitTitle:"Jobs"};
function harness(){
 let now=0,nextId=1;const tasks=new Map(),screen=node(),overlay=node(),title=titleNode(),introTitle=titleNode(),label={};
 overlay.hidden=true;
 const document={getElementById:id=>({loadingScreen:screen,loadingTitle:title,titleOverlay:overlay,introTitle,loadingLabel:label})[id],createElement:()=>({})};
 const intro=api.create({document,setTimer(fn,ms){const id=nextId++;tasks.set(id,{fn,time:now+ms});return id},clearTimer:id=>tasks.delete(id)});
 function advance(ms){const end=now+ms;while(true){const pending=[...tasks].filter(([,t])=>t.time<=end).sort((a,b)=>a[1].time-b[1].time)[0];if(!pending)break;now=pending[1].time;tasks.delete(pending[0]);pending[1].fn()}now=end;}
 return {intro,screen,overlay,title,introTitle,label,advance};
}
let h=harness();
h.intro.showTitle(hello);
assert.equal(h.title.textContent,h.introTitle.textContent);
assert.equal(h.overlay.hidden,false);
h.advance(500);h.intro.ready();
assert.equal(h.screen.removed,true,"fast load immediately reveals classroom");
assert.equal(h.overlay.removed,undefined);
h.advance(999);assert.equal(h.overlay.classes.has("title-fading"),false);
h.advance(1);assert.equal(h.overlay.classes.has("title-fading"),true);
h.advance(499);assert.equal(h.overlay.removed,undefined);
h.advance(1);assert.equal(h.overlay.removed,true);
h=harness();h.intro.showTitle(jobs);h.advance(1500);
assert.equal(h.overlay.classes.has("title-fading"),true);
assert.equal(h.screen.removed,undefined,"slow load keeps loading screen visible");
h.advance(500);assert.equal(h.overlay.removed,true);assert.equal(h.title.textContent,"Jobs");
h.advance(3000);h.intro.ready();assert.equal(h.screen.removed,true);
h=harness();h.intro.showTitle(hello);h.advance(1750);h.intro.ready();
assert.equal(h.screen.removed,true);assert.equal(h.overlay.classes.has("title-fading"),true);
h.advance(250);assert.equal(h.overlay.removed,true);
h=harness();h.intro.showTitle(hello);h.advance(200);h.intro.error();h.advance(5000);h.intro.ready();
assert.equal(h.label.textContent,"Could not load");assert.equal(h.overlay.removed,true);assert.equal(h.screen.removed,undefined);
h=harness();h.intro.showTitle(longTitle);
for(const title of [h.title,h.introTitle]){
 assert.equal(title.textContent,"Unit 5 What do you like?");
 assert.equal(title.children[0].textContent,"Unit 5");
 assert.equal(title.children[0].className,"unit-intro-number");
 assert.equal(title.children[2].textContent,"What do you like?");
 assert.equal(title.children[2].className,"unit-intro-phrase");
}
h=harness();h.intro.showTitle(jobs);
assert.equal(h.title.children.length,1);
assert.equal(h.title.children[0].textContent,"Jobs");
const html=read("unit.html");
assert.match(html,/\.unit-intro-number\s*\{[^}]*display: inline-block;[^}]*white-space: nowrap;/s);
assert.match(html,/\.unit-intro-phrase\s*\{[^}]*display: inline-block;[^}]*max-width: 100%;/s);
assert.match(html,/transition: opacity \.5s ease/);assert.match(html,/#titleOverlay\s*\{[^}]*pointer-events: none;[^}]*transition: opacity \.5s ease/s);
assert.match(html,/id="loadingTitle" class="unit-intro-title"/);assert.match(html,/id="introTitle" class="unit-intro-title"/);
assert.match(read("css/classroom-corner-controls.css"),/--header-height: 0px/);
assert.match(html,/\.unit-intro-title\s*\{[^}]*background: rgba\(255, 255, 255, \.75\)/s,"shared translucent title band");
assert.match(html,/#loadingScreen \+ #titleOverlay \.unit-intro-title \{ visibility: hidden; \}/,"avoid doubled band opacity during loading");
assert.match(html,/html\[data-theme="dark"\] \.unit-intro-title\s*\{[^}]*background: rgba\(34, 40, 49, \.82\)/s,"Lights Off band uses matching palette");
console.log("LD-unit and TL-unit: independent load, hold, fade and error checks passed.");
