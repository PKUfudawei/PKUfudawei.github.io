import { test, expect } from '@playwright/test';
for (const width of [390, 1440]) {
 test(`pages fit at ${width}px`, async ({page}) => {
  await page.setViewportSize({width,height:900});
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  for(const path of ['/', '/blog/', '/ai-conference-due/', '/llm-evaluation/', '/404.html']){
   await page.goto(path);await expect(page.locator('h1')).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
 });
}
test('leaderboard tabs, company filter, and pagination',async({page})=>{
 await page.goto('/llm-evaluation/');
 const panel=page.locator('.board-panel').first();
 await expect(panel.locator('tbody tr:visible')).toHaveCount(10);
 await panel.locator('.next').click();await expect(panel.locator('.page-status')).toHaveText(/^2 \/ /);
 await panel.locator('.company-filter').check();await panel.locator('.page-size').selectOption('all');
 const companies=await panel.locator('tbody tr:visible').evaluateAll(rows=>rows.map(row=>(row as HTMLElement).dataset.company?.trim().toLowerCase()));
 expect(companies.length).toBeGreaterThan(0);expect(new Set(companies).size).toBe(companies.length);expect(companies.every(Boolean)).toBe(true);
 await page.getByRole('tab',{name:'Arena',exact:true}).click();await expect(page.locator('#panel-arena')).toBeVisible();
 await page.getByRole('tab',{name:'Arena',exact:true}).press('ArrowRight');await expect(page.locator('#panel-livebench')).toBeVisible();
});
test('theme persists',async({page})=>{await page.goto('/');const before=await page.locator('html').getAttribute('data-theme');await page.getByRole('button',{name:'Switch color theme'}).click();const after=await page.locator('html').getAttribute('data-theme');expect(after).not.toBe(before);await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme',after!);});
test('static content is readable without JavaScript',async({browser})=>{const context=await browser.newContext({javaScriptEnabled:false});const page=await context.newPage();await page.goto('/llm-evaluation/');for(const id of ['artificial_analysis','arena','livebench'])await expect(page.locator(`#panel-${id}`)).toBeVisible();expect(await page.locator('tbody tr').count()).toBeGreaterThan(30);await page.goto('/ai-conference-due/');await expect(page.locator('.conference-card')).toHaveCount(9);await context.close();});
