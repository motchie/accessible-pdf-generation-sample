import { chromium } from "playwright";
const b = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE });
for (const [n,w,h] of [["chart",640,300],["logo",120,120]]) {
  const p = await b.newPage({ viewport:{width:w,height:h}, deviceScaleFactor:2 });
  await p.goto("file://"+process.cwd()+`/assets/${n}.html`);
  await p.screenshot({ path:`assets/${n}.png`, clip:{x:0,y:0,width:w,height:h} });
}
await b.close();
