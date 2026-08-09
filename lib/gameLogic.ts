export const sampleQuestions=<T,>(items:T[],count:number)=>[...items].sort(()=>Math.random()-.5).slice(0,count);
export const updateSpeed=(speed:number,correct:boolean)=>Math.max(1,Math.min(5,speed+(correct?1:-1)));
export const runnerFinished=(answered:number)=>answered>=10;
export const mysteryFinished=(errors:number)=>errors>=5;
export const timelineRound=(score:number,lives:number,correct:boolean)=>({score:score+(correct?5:0),lives:lives-(correct?0:1)});
export const timelineFinished=(round:number,lives:number)=>round>=10||lives<=0;
