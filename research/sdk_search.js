const ZAI=require('z-ai-web-dev-sdk').default;
(async()=>{
  const q=process.argv[2];
  const zai=await ZAI.create();
  const r=await zai.functions.invoke('web_search',{query:q,num:10});
  console.log(JSON.stringify(r,null,1).slice(0,4000));
})().catch(e=>{console.error('ERR',e.message);process.exit(1)});
