'use strict';
/* objeto comum do cliente. Cada módulo se pendura aqui. */
const APP={G:null,me:0,online:false,paused:false,cfg:{art:0,nivel:1,fant:true,map:'feira',size:'m',rodadas:3,tempo:180},
 input:{dir:-1,bomb:false,power:false,cat:false,brush:0,tint:0},wins:[],round:0,champ:-1,goal:3,
 mapArt:{},icons:{},bombArt:{},mapMusic:{},
 handlers:[],on(f){this.handlers.push(f);},
 emit(e){for(const f of this.handlers){try{f(e,this.G);}catch(err){console.error(err);}}},
 $:id=>document.getElementById(id)};
const $=APP.$;
