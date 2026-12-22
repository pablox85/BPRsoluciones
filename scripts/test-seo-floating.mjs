import { chromium } from "playwright";
import assert from "node:assert/strict";
// Run against a preview build using Playwright Chromium; APIs are intercepted.
const browser = await chromium.launch({headless:true});
const base = process.env.TEST_BASE_URL ?? "http://127.0.0.1:3000";
try {
  for (const width of [320,390,430,768,1440]) {
    const page = await browser.newPage({viewport:{width,height:width<500?700:900},isMobile:width<500,hasTouch:width<500});
    const requests = {scan:0,contact:0};
    let fail = false;
    const response = {host:"example.com", title:"Ejemplo de diseño web", description:"Una descripción de ejemplo para las pruebas de la herramienta de diagnóstico SEO.", noindex:false};
    await page.route("**/api/diagnostico-seo", async route => {
      requests.scan++;
      assert.equal(route.request().postDataJSON().email,"qa@example.com");
      await route.fulfill({status:fail?422:200,json:fail?{error:"Error de prueba"}:response});
    });
    await page.route("**/api/contact", async route => {
      requests.contact++;
      assert.deepEqual(route.request().postDataJSON().diagnosis,response);
      assert.equal(route.request().postDataJSON().email,"qa@example.com");
      await route.fulfill({status:200,json:{ok:true}});
    });
    await page.goto(base+"/servicios");
    const launch = page.getByRole("button",{name:"Diagnóstico SEO", exact:true});
    await launch.waitFor();
    const wa = page.locator("[data-floating-whatsapp]");
    await wa.waitFor();
    const initial = await launch.boundingBox();
    const whatsapp = await wa.boundingBox();
    assert(initial.x + initial.width < whatsapp.x);
    assert.equal(await launch.evaluate(el => getComputedStyle(el).backgroundColor), "rgb(213, 255, 56)");
    const start = { x: initial.x + initial.width / 2, y: initial.y + initial.height / 2 };
    if (width < 500) {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Input.dispatchTouchEvent", {type:"touchStart",touchPoints:[start]});
      for (let i = 1; i <= 12; i++) await cdp.send("Input.dispatchTouchEvent", {type:"touchMove",touchPoints:[{x:start.x+(width-30-start.x)*i/12,y:start.y+(210-start.y)*i/12}]});
      await cdp.send("Input.dispatchTouchEvent", {type:"touchEnd",touchPoints:[]});
      await cdp.detach();
    } else {
      await page.mouse.move(start.x,start.y);
      await page.mouse.down();
      await page.mouse.move(width-30,210,{steps:12});
      await page.mouse.up();
    }
    const snappedRight = () => {const box=document.querySelector("[data-floating-seo]").getBoundingClientRect();return Math.abs(innerWidth-box.right-16)<2&&box.top<280;};
    await page.waitForFunction(snappedRight);
    assert(!(await page.locator("#floating-seo-dialog").isVisible()));
    await page.reload();
    await launch.waitFor();
    await page.waitForFunction(snappedRight);
    if(width<500) await launch.tap(); else await launch.click();
    const dialog=page.locator("#floating-seo-dialog");
    await dialog.waitFor({state:"visible"});
    const bounds=await dialog.boundingBox();
    assert(bounds.x>=0 && bounds.x+bounds.width<=width+1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    await dialog.getByRole("button",{name:"Diagnosticar",exact:true}).click();
    assert.equal(requests.scan,0);
    await page.locator("#floating-seo-url").fill("example.com");
    await page.locator("#floating-seo-email").fill("qa@example.com");
    if(width===320) {
      fail=true;
      await dialog.getByRole("button",{name:"Diagnosticar",exact:true}).click();
      await dialog.getByRole("alert").filter({hasText:"Error de prueba"}).waitFor();
      assert(page.url().endsWith("/servicios"));
      assert.equal(requests.contact,0);
      fail=false;
    }
    await dialog.getByRole("button",{name:"Diagnosticar",exact:true}).click();
    await page.waitForURL("**/#resultado-diagnostico-seo");
    const h=page.locator("#resultado-diagnostico-seo");
    await h.waitFor({state:"visible"});
    await page.waitForFunction(()=>{const el=document.querySelector("#resultado-diagnostico-seo");return el && el.getBoundingClientRect().top>=0 && el.getBoundingClientRect().top<innerHeight;});
    assert(await page.getByRole("button",{name:"Informe finalizado"}).isDisabled());
    assert.equal(await launch.count(),0);
    assert.equal(requests.scan,width===320?2:1);
    await page.waitForFunction(()=>document.querySelector("#diagnostic-email")?.value==="qa@example.com");
    assert.equal(requests.contact,1);
    assert(!page.url().includes("qa%40")&&!page.url().includes("example.com"));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
    await page.locator("#diagnostic-url").fill("other.example");
    assert(await page.getByRole("button",{name:"Revisar mi web"}).isEnabled());
    console.log(width, "OK", requests);
    await page.close();
  }
} finally { await browser.close(); }
