const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const b = await chromium.launch({
    executablePath: "/usr/bin/chromium",
    args: ["--no-sandbox", "--enable-unsafe-swiftshader"],
  });
  try {
    let p = await b.newPage({ viewport: { width: 1440, height: 900 } }),
      fail = [];
    p.on("pageerror", (e) => {
      fail.push(e);
      console.error(e);
    });
    p.on("console", (m) => {
      if (m.type() == "error") console.log(m.text().slice(0, 140));
    });
    await p.goto(process.argv[2] || "http://localhost:5210");
    await p.waitForSelector("#stage canvas", { timeout: 12000 });
    await p.waitForTimeout(1900);
    await p.screenshot({ path: "preview.png" });
    await p.waitForFunction(
      () => document.querySelector("#part").textContent == "Esophagus",
      null,
      { timeout: 60000 },
    );
    await p.click("#motion");
    await p.waitForSelector("#focus canvas");
    assert.equal(await p.innerText("#focus strong"), "Esophagus");
    await p.locator("#seek").evaluate((el) => {
      el.value = 400;
      el.dispatchEvent(new Event("input"));
    });
    await p.click("#enlarge");
    await p.waitForSelector("main.expanded");
    await p.keyboard.press("Escape");
    await p.waitForSelector("main:not(.expanded)");
    const before = await p.innerText("#part");
    assert.equal(await p.locator("#layers button").count(), 2);
    await p.click("#outside");
    assert.equal(await p.innerText("#part"), before);
    await p.waitForTimeout(400);
    await p.screenshot({ path: "skin.png" });
    await p.click("#inside");
    await p.setViewportSize({ width: 450, height: 820 });
    for (let mode of ["home", "wearables", "anatomy"]) {
      await p.click('nav a[href="#' + mode + '"]');
      await p.waitForFunction(
        (mode) =>
          document.querySelector("#list").children.length ===
          { home: 20, wearables: 3, anatomy: 88 }[mode],
        mode,
      );
      let result = await p.evaluate(async (mode) => {
        let total = 0,
          names = Array.from(
            document.querySelector("#list").children,
            (b) => b.textContent,
          );
        for (let i = 0; i < names.length; i++) {
          document.querySelector("#list").children[i].click();
          if (document.querySelector("h1").textContent != names[i])
            throw Error(names[i]);
          if (mode == "anatomy") {
            await new Promise(requestAnimationFrame);
            if (
              document.querySelectorAll(".points p").length != 4 ||
              !document.querySelector(".tag")
            )
              throw Error(names[i]);
            total++;
            continue;
          }
          let stages = Array.from(document.querySelector("#bars").children);
          for (let el of stages) {
            el.click();
            if (!document.querySelector(".hot")) throw Error(names[i]);
            total++;
            await new Promise(requestAnimationFrame);
            if (
              mode === "home" &&
              (!document.querySelector("#focus canvas") ||
                !document.querySelector("#focus strong").textContent)
            )
              throw Error("Missing close-up " + names[i]);
            const title = document.querySelector("h3").textContent;
            document.querySelector("#outside").click();
            await new Promise(requestAnimationFrame);
            if (document.querySelector("h3").textContent !== title)
              throw Error("View changed the stage");
            document.querySelector("#inside").click();
            if (mode === "wearables") {
              if (!document.querySelector("#instrument canvas"))
                throw Error("Device not rendered");
              await document.querySelector("#product img").decode();
            }
          }
        }
        return [names.length, total];
      }, mode);
      console.log(mode, result);
    }
    await p.click("#sources");
    await p.click("#close");
    await p.click("nav a:first-child");
    await p.waitForSelector("#bars");
    await p.setViewportSize({ width: 390, height: 844 });
    await p.waitForTimeout(500);
    await p.screenshot({ path: "mobile.png" });
    await p.getByRole("button", { name: "Masturbation", exact: true }).click();
    await p.click("#bars button:nth-child(5)");
    await p.waitForTimeout(500);
    await p.screenshot({ path: "pelvic.png" });
    assert(!fail.length);
  } finally {
    await b.close();
  }
})();
