import {LEVELS} from './levels.js?v=extreme';
import {solveHint} from './hints.js?v=screen1';
self.onmessage=({data})=>{
 const {request,snapshot,definition}=data;
 try{LEVELS[snapshot.level]=definition;self.postMessage({request,...solveHint(snapshot)});}
 catch{self.postMessage({request,status:'unknown',reason:'calculation-error'});}
};
