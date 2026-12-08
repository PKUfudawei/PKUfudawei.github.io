import {test,expect} from '@playwright/test';

test('Chinese default, translated name, and language persistence',async({page})=>{
 await page.goto('/');
 await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
 await expect(page.locator('h1')).toHaveText(/付大为/);
 await expect(page.locator('h1 .i18n-en')).toBeHidden();
 await expect(page).toHaveTitle('付大为');
 await expect(page.getByRole('button',{name:'中文',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.site-footer > span:last-child .i18n-zh')).toHaveText('更好的，还在前方');
 await page.getByRole('button',{name:'English',exact:true}).click();
 await expect(page.locator('h1 .i18n-en')).toBeVisible();
 await expect(page).toHaveTitle('Dawei Fu');
 await expect(page.getByRole('button',{name:'English',exact:true})).toHaveAttribute('aria-pressed','true');
 await expect(page.getByRole('button',{name:'中文',exact:true})).toHaveAttribute('aria-pressed','false');
 await expect(page.locator('.site-footer > span:last-child .i18n-en')).toHaveText('Better yet to come');
 await page.getByRole('link',{name:'Blog',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('lang','en');
 await expect(page.getByText('No posts yet.',{exact:true})).toBeVisible();
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','en');
 await page.getByRole('button',{name:'中文',exact:true}).click();
 await expect(page.getByText('暂无文章。',{exact:true})).toBeVisible();
 await page.reload();await expect(page.locator('html')).toHaveAttribute('lang','zh-CN');
});

test('language switches dynamic controls without losing leaderboard state',async({page})=>{
 await page.goto('/llm-evaluation/');
 const panel=page.locator('#panel-artificial_analysis');
 await panel.locator('.company-filter').check();
 await panel.locator('.next').click();
 await panel.locator('summary').click();
 await page.getByRole('button',{name:'English',exact:true}).click();
 await expect(panel.locator('.company-filter')).toBeChecked();
 await expect(panel.locator('.page-status')).toHaveText(/^2 \/ /);
 await expect(panel.locator('.row-count')).toContainText('Showing');
 await expect(panel.getByText('Data details',{exact:true})).toBeVisible();
 await expect(panel.getByText('Sync attempted every 6 hours',{exact:true})).toBeVisible();
 await expect(panel.locator('.page-size option[value=all]')).toHaveText('All');
 await page.getByRole('tab',{name:'Arena',exact:true}).click();
 await expect(page.locator('#panel-arena .refresh-warning .i18n-en')).toBeVisible();
 await page.getByRole('button',{name:'中文',exact:true}).click();
 await expect(page.locator('#panel-arena')).toBeVisible();
 await expect(page.locator('#panel-arena .row-count')).toContainText('显示');
});

test('English UI has no untranslated Chinese and fits mobile',async({page})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/');await page.getByRole('button',{name:'English',exact:true}).click();
 for(const path of ['/','/blog/','/ai-conference-due/','/llm-evaluation/','/404.html']){
  await page.goto(path);await expect(page.locator('html')).toHaveAttribute('lang','en');
  // The language selector intentionally retains the target language's name.
  const text=await page.locator('main').innerText();expect(text).not.toMatch(/[\u3400-\u9fff]/);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.goto('/ai-conference-due/');
 await expect(page.locator('[data-deadline]').first()).toContainText(/Closed|Due in/);
});

test('storage unavailable still allows switching languages',async({page})=>{
 await page.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new Error('Storage disabled');}});});
 await page.goto('/');await page.getByRole('button',{name:'English',exact:true}).click();
 await expect(page.locator('html')).toHaveAttribute('lang','en');
});
