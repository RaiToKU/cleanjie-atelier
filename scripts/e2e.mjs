import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { createServer } from "vite";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "output", "e2e");
const REPORT = [];

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function launchBrowser() {
  const attempts = [];
  if (process.env.CHROME_PATH) attempts.push({ executablePath: process.env.CHROME_PATH });
  attempts.push({ channel: "chrome" });
  attempts.push({});
  let lastError = null;
  for (const options of attempts) {
    try {
      return await chromium.launch({
        headless: true,
        args: ["--use-gl=angle", "--use-angle=swiftshader"],
        ...options
      });
    } catch (error) {
      lastError = error;
    }
  }
  throw lastError || new Error("没有可用的 Chromium 浏览器");
}

async function step(name, fn) {
  const started = Date.now();
  try {
    const message = await fn();
    REPORT.push({
      name,
      status: "passed",
      message: message || "通过",
      durationMs: Date.now() - started
    });
    console.log("PASS " + name + (message ? " — " + message : ""));
  } catch (error) {
    REPORT.push({
      name,
      status: "failed",
      message: error && error.message ? error.message : String(error),
      file: "scripts/e2e.mjs",
      durationMs: Date.now() - started
    });
    console.error("FAIL " + name + " — " + (error && error.stack ? error.stack : error));
    throw error;
  }
}

async function openPage(browser, baseUrl, options) {
  const context = await browser.newContext(options);
  const page = await context.newPage();
  const errors = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push("console: " + message.text());
  });
  page.on("pageerror", (error) => errors.push("pageerror: " + String(error)));
  await page.goto(baseUrl + "/?fresh&manual=1", { waitUntil: "networkidle" });
  await page.waitForFunction(() => typeof window.render_game_to_text === "function", null, {
    timeout: 8000
  });
  await page.waitForTimeout(520);
  return { context, page, errors };
}

async function getState(page) {
  return page.evaluate(() => JSON.parse(window.render_game_to_text()));
}

async function getCanvasBox(page) {
  const box = await page.locator("#gameCanvas").boundingBox();
  assert(box, "找不到游戏画布");
  return box;
}

async function toClient(page, x, y) {
  const state = await getState(page);
  const box = await getCanvasBox(page);
  return {
    x: box.x + (x / state.view.w) * box.width,
    y: box.y + (y / state.view.h) * box.height
  };
}

async function advance(page, ms) {
  await page.evaluate((duration) => window.advanceTime(duration), ms);
  await page.waitForTimeout(12);
}

async function clickPoint(page, x, y) {
  const point = await toClient(page, x, y);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await page.mouse.up();
  await page.waitForTimeout(35);
  await advance(page, 32);
}

async function clickHit(page, id) {
  const state = await getState(page);
  const hit = state.hits.find((item) => item.id === id);
  if (!hit) {
    throw new Error("缺少可点击项 " + id + "；当前可用：" + state.hits.map((item) => item.id).join(", "));
  }
  await clickPoint(page, hit.cx, hit.cy);
  await page.waitForTimeout(25);
}

async function waitForState(page, predicate, label, timeout) {
  const started = Date.now();
  const limit = timeout || 4000;
  while (Date.now() - started < limit) {
    const state = await getState(page);
    if (predicate(state)) return state;
    await page.waitForTimeout(35);
  }
  const state = await getState(page);
  throw new Error("等待状态超时：" + label + "；当前 screen=" + state.screen + " modal=" + state.modal);
}

async function pressAt(page, x, y, duration) {
  const point = await toClient(page, x, y);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await advance(page, duration);
  await page.mouse.up();
  await page.waitForTimeout(25);
  await advance(page, 32);
}

async function pressUntilExtrusion(page, spotId) {
  const state = await getState(page);
  const spot = state.run && state.run.spots.find((item) => item.id === spotId);
  assert(spot && spot.state === "active", "无法开始挤出：" + spotId);
  const point = await toClient(page, spot.x, spot.y);
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  let extrusion = null;
  for (let index = 0; index < 24; index += 1) {
    await advance(page, 34);
    const current = await getState(page);
    const target = current.run && current.run.spots.find((item) => item.id === spotId);
    extrusion =
      current.run &&
      current.run.extrusions.find((item) => item.spotId === spotId && !item.finalized);
    if (target && target.state === "extruding" && extrusion) break;
  }
  await page.mouse.up();
  await page.waitForTimeout(20);
  assert(extrusion, "按住后没有进入连续挤出状态：" + spotId);
  const settled = await getState(page);
  assert(
    settled.run.coach && settled.run.coach.done === true,
    "开始挤压后手势引导应收起：" + JSON.stringify(settled.run.coach)
  );
  return settled;
}

async function advanceUntil(page, predicate, label, maxSteps) {
  const limit = maxSteps || 36;
  for (let index = 0; index < limit; index += 1) {
    const state = await getState(page);
    if (predicate(state)) return state;
    await advance(page, 50);
  }
  const state = await getState(page);
  assert(predicate(state), "挤出流程超时：" + label);
  return state;
}

async function pullUpAt(page, x, y) {
  const point = await toClient(page, x, y);
  const raised = await toClient(page, x, y - 70);
  const lift = point.y - raised.y;
  await page.mouse.move(point.x, point.y);
  await page.mouse.down();
  await advance(page, 48);
  await page.mouse.move(point.x, point.y - lift, { steps: 7 });
  await page.waitForTimeout(25);
  await advance(page, 48);
  await page.mouse.up();
  await page.waitForTimeout(25);
  await advance(page, 32);
}

async function warmAllSpots(page) {
  let state = await getState(page);
  assert(state.run && state.run.phase === 0, "热敷阶段未开始");
  for (const spot of state.run.spots.filter((item) => item.state === "active")) {
    await pressAt(page, spot.x, spot.y, 1300);
  }
  state = await getState(page);
  assert(
    state.run.softened >= Math.ceil(state.run.total * 0.62),
    "热敷后已软化数量不足：" + state.run.softened + "/" + state.run.total
  );
  return state;
}

async function clearAllSpots(page, options) {
  const config = options || {};
  const facts = {
    usedMask: false,
    pulledMilia: 0,
    pulledHair: 0,
    wipedSebum: 0,
    suctioned: 0,
    needleOpened: 0
  };
  let state = await getState(page);
  const needOpen = state.run.spots.filter(
    (item) =>
      (item.type === "whitehead" || item.type === "pimple") &&
      item.state === "active" &&
      !item.opened
  );
  if (needOpen.length) {
    await clickHit(page, "tool-needle");
    for (const spot of needOpen) {
      await pressAt(page, spot.x, spot.y, 80);
      facts.needleOpened += 1;
    }
  }

  if (config.useMask !== false) {
    state = await getState(page);
    const maskable = state.run.spots.filter(
      (item) =>
        item.state === "active" &&
        (item.type === "blackhead" || item.type === "deep" || item.type === "glitter")
    );
    if (maskable.length) {
      const before = state.run.cleared;
      await clickHit(page, "tool-mask");
      const target = maskable[0];
      await pressAt(page, target.x, target.y, 1450);
      state = await getState(page);
      assert(
        state.run.cleared > before || state.run.cleanDone,
        "导出膜揉开后没有带走角栓"
      );
      facts.usedMask = true;
    }
  }

  if (config.useSuction) {
    state = await getState(page);
    const suctionTargets = state.run.spots.filter(
      (item) =>
        item.state === "active" &&
        ["blackhead", "glitter", "sebum"].includes(item.type)
    );
    if (suctionTargets.length) {
      await clickHit(page, "tool-suction");
      for (const spot of suctionTargets.slice(0, config.suctionCount || 2)) {
        await pressAt(page, spot.x, spot.y, 1600);
        const after = await getState(page);
        const updated = after.run && after.run.spots.find((item) => item.id === spot.id);
        if (updated && updated.state === "removed") facts.suctioned += 1;
      }
    }
  }

  for (let round = 0; round < 8; round += 1) {
    state = await getState(page);
    const active = state.run.spots.filter((item) => item.state === "active");
    if (!active.length) break;
    for (const spot of active) {
      if ((spot.type === "whitehead" || spot.type === "pimple") && !spot.opened) continue;
      if (spot.type === "milia" || spot.type === "hair") {
        await clickHit(page, "tool-tweezers");
        await pullUpAt(page, spot.x, spot.y);
        await advanceUntil(
          page,
          (value) =>
            value.run &&
            value.run.spots.find((item) => item.id === spot.id).state === "removed",
          "镊子拉出 " + spot.type
        );
        const afterPull = await getState(page);
        const updated = afterPull.run && afterPull.run.spots.find((item) => item.id === spot.id);
        if (updated && updated.state === "removed") {
          if (spot.type === "milia") facts.pulledMilia += 1;
          else facts.pulledHair += 1;
        }
      } else if (spot.type === "sebum") {
        await clickHit(page, "tool-wipe");
        await pressAt(page, spot.x, spot.y, 90);
        const afterWipe = await getState(page);
        const updated = afterWipe.run && afterWipe.run.spots.find((item) => item.id === spot.id);
        if (updated && updated.state === "removed") facts.wipedSebum += 1;
      } else {
        await clickHit(page, "tool-extractor");
        await pressAt(page, spot.x, spot.y, 1450);
      }
    }
  }

  state = await getState(page);
  assert(state.run.cleanDone, "仍有未清理的角栓：" + JSON.stringify(
    state.run.spots.filter((item) => item.state === "active")
  ));
  return facts;
}

async function sweepCareArea(page) {
  const state = await getState(page);
  const w = state.view.w;
  const h = state.view.h;
  const xs = [20, 76, 132, 190, 250, 310, 370, w - 18];
  const ys = [160, 215, 270, 325, 380, 435, 490, 545, 600, h - 190].filter(
    (value) => value > 135 && value < h - 162
  );
  let first = true;
  let forward = true;
  for (const y of ys) {
    const row = forward ? xs : xs.slice().reverse();
    forward = !forward;
    for (const x of row) {
      const point = await toClient(page, x, y);
      if (first) {
        await page.mouse.move(point.x, point.y);
        await page.mouse.down();
        first = false;
      } else {
        await page.mouse.move(point.x, point.y, { steps: 2 });
      }
      await advance(page, 34);
    }
  }
  await page.mouse.up();
  await advance(page, 40);
}

async function finishCare(page, onStep) {
  for (let index = 0; index < 3; index += 1) {
    let state = await getState(page);
    assert(
      state.run && state.run.careIntro && state.run.careIntro.step === index,
      "修护第 " + (index + 1) + " 步缺少入场材质铺展动效"
    );
    assert(
      state.run.coach && state.run.coach.key === "care-" + index,
      "修护第 " + (index + 1) + " 步缺少手势引导：" + JSON.stringify(state.run.coach)
    );
    if (index > 0) {
      assert(
        state.run.coach.active,
        "修护第 " + (index + 1) + " 步手势引导未激活：" + JSON.stringify(state.run.coach)
      );
    }
    const center = await toClient(page, state.view.w * 0.5, state.view.h * 0.43);
    await page.mouse.move(center.x, center.y);
    await page.mouse.down();
    await advance(page, 90);
    const pressed = await getState(page);
    assert(pressed.run.trailCount > 0, "修护拖动没有留下材质拖痕");
    assert(pressed.run.particleCount > 0, "修护拖动没有产生水珠或乳霜粒子");
    assert(pressed.run.coach.done === true, "开始修护后手势引导应收起");
    await page.mouse.up();
    await advance(page, 32);
    await sweepCareArea(page);
    state = await getState(page);
    if (state.screen === "result") return;
    assert(
      state.run && state.run.phase === 2 && state.run.careStep === index,
      "修护步骤顺序异常"
    );
    assert(
      state.run.care.coverage >= state.run.care.target,
      "修护覆盖率不足：" + state.run.care.coverage + "/" + state.run.care.target
    );
    if (onStep) await onStep(index, state);
    await clickHit(page, "care-next");
    if (index < 2) {
      state = await waitForState(
        page,
        (value) =>
          value.screen === "play" &&
          value.run &&
          value.run.phase === 2 &&
          value.run.careStep === index + 1,
        "进入下一步修护"
      );
    }
  }
}

async function playCase(page, options) {
  const config = options || {};
  await warmAllSpots(page);
  await clickHit(page, "phase-warm-next");
  await waitForState(
    page,
    (state) => state.run && state.run.phase === 1 && state.run.tool === "extractor",
    "进入净肤阶段"
  );
  const toolIds = (await getState(page)).hits.map((item) => item.id);
  for (const required of ["tool-extractor", "tool-needle", "tool-tweezers", "tool-mask", "tool-suction", "tool-wipe"]) {
    assert(toolIds.includes(required), "净肤工具栏缺少 " + required);
  }
  if (config.beforeClean) await config.beforeClean();
  const facts = await clearAllSpots(page, { useMask: config.useMask !== false });
  await waitForState(page, (state) => state.run && state.run.cleanDone, "净肤完成");
  if (config.afterClean) await config.afterClean();
  await clickHit(page, "phase-to-care");
  await waitForState(
    page,
    (state) => state.run && state.run.phase === 2 && state.run.careStep === 0,
    "进入修护阶段"
  );
  if (config.beforeCareSweep) await config.beforeCareSweep();
  await finishCare(page, config.onCareStep);
  const resultState = await waitForState(page, (state) => state.screen === "result", "结算页");
  return { state: resultState, facts };
}

async function enterFreshFirstCase(page) {
  let state = await getState(page);
  assert(state.screen === "home", "初始页不是首页");
  await clickHit(page, "home-start");
  state = await waitForState(page, (value) => value.modal === "pick", "打开选客面板");
  await clickHit(page, "pick-start");
  state = await waitForState(page, (value) => value.screen === "play", "开始首局");
  assert(state.modal === "tutorial", "首次预约没有弹出教学");
  await clickHit(page, "tutorial-next");
  await clickHit(page, "tutorial-next");
  await clickHit(page, "tutorial-close");
  state = await waitForState(page, (value) => value.modal === null && value.run && value.run.phase === 0, "关闭教学");
  assert(
    state.run.coach && state.run.coach.key === "warm" && state.run.coach.active,
    "关闭教学后未出现热敷手势引导：" + JSON.stringify(state.run.coach)
  );
  return state;
}

async function run() {
  const server = await createServer({
    root: ROOT,
    logLevel: "error",
    server: { host: "127.0.0.1", port: 5173, strictPort: false }
  });
  await server.listen();
  const address = server.httpServer.address();
  const baseUrl = "http://127.0.0.1:" + address.port;
  let browser = null;

  try {
    browser = await launchBrowser();
    const desktop = await openPage(browser, baseUrl, {
      viewport: { width: 1440, height: 1000 },
      deviceScaleFactor: 1
    });
    const page = desktop.page;

    await step("桌面首页与原创视觉", async () => {
      const state = await getState(page);
      assert(state.screen === "home", "首页未加载");
      assert(state.view.w >= 400 && state.view.h >= 760, "手机画框尺寸异常");
      assert(desktop.errors.length === 0, "首页出现运行错误：" + desktop.errors.join(" | "));
      await page.evaluate(() => window.advanceTime(32));
      await page.waitForTimeout(80);
      await page.screenshot({ path: path.join(OUT, "01-desktop-home.png"), fullPage: true });
      return "全屏皮肤封面与竖屏画框 " + state.view.w + "×" + state.view.h;
    });

    let firstResult = null;
    let firstFacts = null;
    await step("首局教学、三阶段与完整结算", async () => {
      const initial = await enterFreshFirstCase(page);
      assert(initial.run.caseId === "nose-dew", "首局不是预约 01");
      const firstSpot = initial.run.spots[0];
      const hover = await toClient(page, firstSpot.x, firstSpot.y);
      await page.mouse.move(hover.x, hover.y);
      await advance(page, 32);
      await page.screenshot({ path: path.join(OUT, "02-desktop-warm-towel.png") });

      const outcome = await playCase(page, {
        useMask: false,
        beforeClean: async () => {
          const state = await getState(page);
          assert(
            state.run.coach &&
              state.run.coach.key === "clean-extractor" &&
              state.run.coach.active,
            "进入净肤后未显示工具手势引导：" + JSON.stringify(state.run.coach)
          );
          const target = await toClient(page, state.run.spots[0].x, state.run.spots[0].y);
          await page.mouse.move(target.x, target.y);
          await advance(page, 32);
          await page.screenshot({ path: path.join(OUT, "03-desktop-tools.png") });
        },
        beforeCareSweep: async () => {
          const state = await getState(page);
          assert(
            state.run.coach &&
              state.run.coach.key === "care-0" &&
              state.run.coach.active,
            "进入冷敷后未显示手势引导：" + JSON.stringify(state.run.coach)
          );
          assert(
            state.run.careIntro && state.run.careIntro.step === 0,
            "进入冷敷后未播放入场材质动效"
          );
          const point = await toClient(page, state.view.w * 0.5, state.view.h * 0.43);
          await page.mouse.move(point.x, point.y);
          await advance(page, 32);
          await page.screenshot({ path: path.join(OUT, "14-desktop-care-coach.png") });
          await page.mouse.down();
          await advance(page, 120);
          const pressed = await getState(page);
          assert(pressed.run.trailCount > 0, "冷敷拖过以后没有湿膜拖痕");
          assert(pressed.run.particleCount > 0, "冷敷拖过以后没有冷凝水珠粒子");
          await page.mouse.up();
          await page.screenshot({ path: path.join(OUT, "04-desktop-care.png") });
        },
        onCareStep: async (index) => {
          const tag = ["cold", "toner", "cream"][index];
          await page.screenshot({
            path: path.join(OUT, "15-care-" + (index + 1) + "-" + tag + ".png")
          });
        }
      });
      firstResult = outcome.state.result;
      firstFacts = outcome.facts;
      const state = outcome.state;
      assert(firstResult.title === "预约完成", "首局结算标题异常");
      assert(firstResult.firstClear === true, "首局未记作首次完成");
      assert(firstResult.cleared === 6, "首局清理数量异常");
      assert(Boolean(firstResult.specimenId), "结算未写入图鉴 ID");
      assert(state.profile.completedCases === 1, "完成预约计数未更新");
      assert(state.profile.albumCount === 1, "图鉴未收录");
      assert(state.profile.totalSpots === 6, "清除总数未更新");
      assert(state.profile.coins > 180, "首局奖励未到账");
      assert(state.profile.tutorialSeen === true, "教学完成状态未保存");
      assert(desktop.errors.length === 0, "首局运行错误：" + desktop.errors.join(" | "));
      await page.screenshot({ path: path.join(OUT, "05-desktop-result.png") });
      return (
        "清理 " +
        firstResult.cleared +
        " 颗，评价 " +
        firstResult.rating +
        "，图鉴 " +
        (firstResult.specimenNew ? "新增" : "重复") +
        "，净肤币 " +
        state.profile.coins
      );
    });

    await step("自动存档、预约解锁与暂停弹层", async () => {
      await clickHit(page, "result-home");
      await waitForState(page, (state) => state.screen === "home", "结算返回首页");
      await clickHit(page, "nav-cases");
      await waitForState(page, (state) => state.screen === "cases", "预约簿");
      const cases = await getState(page);
      assert(cases.hits.some((item) => item.id === "case-nose-strawberry"), "第二份预约入口缺失");
      await clickHit(page, "case-nose-dew");
      let state = await waitForState(
        page,
        (value) => value.screen === "play" && value.run && value.run.caseId === "nose-dew",
        "重玩首局"
      );
      assert(state.modal === null, "重玩首局时新手教学重复弹出");
      await clickHit(page, "play-back");
      await waitForState(page, (value) => value.modal === "pause", "重玩首局暂停");
      await clickHit(page, "pause-exit");
      await waitForState(page, (value) => value.screen === "home", "退出重玩首局");
      await clickHit(page, "nav-cases");
      await waitForState(page, (value) => value.screen === "cases", "再次打开预约簿");
      await clickHit(page, "case-nose-strawberry");
      state = await waitForState(
        page,
        (value) => value.screen === "play" && value.run && value.run.caseId === "nose-strawberry",
        "进入第二份预约"
      );
      assert(state.modal === null, "已完成教学后仍重复弹教学");
      await clickHit(page, "play-back");
      state = await waitForState(page, (value) => value.modal === "pause", "暂停弹层");
      assert(state.hits.some((item) => item.id === "pause-restart"), "暂停弹层缺少重开按钮");
      await clickHit(page, "pause-continue");
      await waitForState(page, (value) => value.modal === null && value.screen === "play", "继续护理");
      await clickHit(page, "play-back");
      await waitForState(page, (value) => value.modal === "pause", "再次暂停");
      await clickHit(page, "pause-exit");
      state = await waitForState(page, (value) => value.screen === "home", "暂停返回首页");
      assert(state.profile.completedCases === 1, "退出本局不应丢失已完成记录");
      return "预约 02 已解锁，教学不重复弹出，暂停/继续/返回均可用，存档保持";
    });

    await step("导出膜贴膜后切换工具仍可切回并揉开", async () => {
      await clickHit(page, "home-zen");
      await waitForState(page, (value) => value.modal === "zen", "自由护理选择弹层");
      await clickHit(page, "zen-start");
      let state = await waitForState(
        page,
        (value) => value.screen === "play" && value.run && value.run.mode === "zen",
        "开始导出膜回归局"
      );
      await warmAllSpots(page);
      await clickHit(page, "phase-warm-next");
      state = await waitForState(
        page,
        (value) => value.run && value.run.phase === 1,
        "进入净肤阶段"
      );
      const target = state.run.spots.find(
        (spot) =>
          spot.state === "active" &&
          ["blackhead", "deep", "glitter"].includes(spot.type)
      );
      assert(target, "找不到可贴膜的角栓");
      await clickHit(page, "tool-mask");
      await pressAt(page, target.x, target.y, 180);
      state = await getState(page);
      assert(state.run.mask, "导出膜没有贴上");
      assert(state.run.maskCooldown > 0, "导出膜未进入冷却");
      await clickHit(page, "tool-extractor");
      state = await getState(page);
      assert(state.run.tool === "extractor", "未能切换到挤压器");
      assert(state.run.mask, "切换工具不应销毁已贴好的导出膜");
      await clickHit(page, "tool-mask");
      state = await getState(page);
      assert(state.run.tool === "mask", "冷却期内已有导出膜时应允许切回，实际工具为 " + state.run.tool);
      const before = state.run.cleared;
      await pressAt(page, target.x, target.y, 1500);
      state = await getState(page);
      assert(
        state.run.cleared > before || state.run.cleanDone,
        "切回导出膜后揉开没有带走角栓"
      );
      await clickHit(page, "play-back");
      await waitForState(page, (value) => value.modal === "pause", "回归局暂停");
      await clickHit(page, "pause-exit");
      await waitForState(page, (value) => value.screen === "home", "退出回归局");
      assert(desktop.errors.length === 0, "导出膜回归出现运行错误：" + desktop.errors.join(" | "));
      return "贴膜后切到挤压器，冷却期内切回导出膜并成功揉开";
    });

    await step("每日微距与自由护理（镊子、导出膜、深层角栓）", async () => {
      await clickHit(page, "home-daily");
      let state = await waitForState(
        page,
        (value) => value.screen === "play" && value.run && value.run.mode === "daily",
        "开始每日微距"
      );
      const dailyOutcome = await playCase(page, { useMask: false });
      assert(dailyOutcome.state.result.title === "今日微距完成", "每日微距结算标题异常");
      assert(dailyOutcome.state.result.dailyFirst === true, "每日首次奖励未触发");
      const dailyCoins = dailyOutcome.state.result.coins;
      await clickHit(page, "result-home");
      await waitForState(page, (value) => value.screen === "home", "每日微距返回首页");

      await clickHit(page, "home-zen");
      state = await waitForState(page, (value) => value.modal === "zen", "自由护理选择弹层");
      await clickHit(page, "zen-scene-cheek");
      await clickHit(page, "zen-start");
      state = await waitForState(
        page,
        (value) =>
          value.screen === "play" &&
          value.run &&
          value.run.mode === "zen" &&
          value.run.scene === "cheek",
        "开始脸颊自由护理"
      );
      const types = new Set(state.run.spots.map((item) => item.type));
      assert(types.has("milia") && types.has("deep") && types.has("glitter"), "自由护理未覆盖进阶角栓类型");
      const zenOutcome = await playCase(page, { useMask: true });
      assert(zenOutcome.state.result.title === "自由护理完成", "自由护理结算标题异常");
      assert(zenOutcome.facts.usedMask, "导出膜未实际使用");
      assert(zenOutcome.facts.pulledMilia >= 1, "镊子未实际取出米粒粒");
      assert(desktop.errors.length === 0, "每日/自由模式运行错误：" + desktop.errors.join(" | "));
      await page.screenshot({ path: path.join(OUT, "06-desktop-zen-result.png") });
      await clickHit(page, "result-home");
      await waitForState(page, (value) => value.screen === "home", "自由护理返回首页");
      return (
        "每日微距奖励 " +
        dailyCoins +
        " 币；自由护理完成导出膜 " +
        (zenOutcome.facts.usedMask ? "✓" : "×") +
        "、镊子取出 " +
        zenOutcome.facts.pulledMilia +
        " 颗、深层角栓 " +
        (types.has("deep") ? "✓" : "×")
      );
    });

    await step("选客面板、数量切换与全类型工具", async () => {
      await clickHit(page, "home-start");
      let state = await waitForState(page, (value) => value.modal === "pick", "打开选客面板");
      assert(state.hits.some((item) => item.id === "pick-tab-amount"), "选客面板缺少数量页签");
      await clickHit(page, "pick-tab-amount");
      await clickHit(page, "pick-amount-many");
      state = await getState(page);
      assert(state.homeAmount === "many", "数量选择未生效");
      await clickHit(page, "pick-tab-guest");
      await clickHit(page, "pick-back");
      await waitForState(page, (value) => value.modal === null, "关闭选客面板");

      await clickHit(page, "home-zen");
      await waitForState(page, (value) => value.modal === "zen", "打开自由护理");
      await clickHit(page, "zen-scene-forehead");
      await clickHit(page, "zen-start");
      state = await waitForState(
        page,
        (value) => value.screen === "play" && value.run && value.run.scene === "forehead",
        "开始额头自由护理"
      );
      assert(state.run.spots.some((item) => item.type === "pimple"), "额头局缺少红肿痘");
      assert(state.run.spots.some((item) => item.type === "hair"), "额头局缺少杂毛");
      assert(state.run.spots.some((item) => item.type === "sebum"), "额头局缺少油脂粒");

      await warmAllSpots(page);
      await clickHit(page, "phase-warm-next");
      state = await waitForState(
        page,
        (value) => value.run && value.run.phase === 1,
        "进入额头净肤"
      );
      const suctionTarget = state.run.spots.find(
        (item) => item.state === "active" && ["blackhead", "glitter"].includes(item.type)
      );
      assert(suctionTarget, "找不到可吸出的角栓");
      await clickHit(page, "tool-suction");
      await pressAt(page, suctionTarget.x, suctionTarget.y, 1700);
      state = await getState(page);
      const suctioned = state.run.spots.find((item) => item.id === suctionTarget.id);
      assert(suctioned.state === "removed", "吸管按住 1.7 秒未能吸出角栓");

      const sebumTarget = state.run.spots.find(
        (item) => item.type === "sebum" && item.state === "active"
      );
      assert(sebumTarget, "找不到油脂粒");
      await clickHit(page, "tool-wipe");
      await pressAt(page, sebumTarget.x, sebumTarget.y, 90);
      state = await getState(page);
      const wiped = state.run.spots.find((item) => item.id === sebumTarget.id);
      assert(wiped.state === "removed" && wiped.removedSource === "wipe", "湿巾未擦掉油脂粒");

      const pimple = state.run.spots.find(
        (item) => item.type === "pimple" && item.state === "active"
      );
      assert(pimple, "找不到红肿痘");
      await clickHit(page, "tool-needle");
      await pressAt(page, pimple.x, pimple.y, 80);
      state = await getState(page);
      assert(state.run.spots.find((item) => item.id === pimple.id).opened, "微针未能给红肿痘开口");
      await clickHit(page, "tool-extractor");
      await pressAt(page, pimple.x, pimple.y, 1600);
      state = await getState(page);
      assert(state.run.spots.find((item) => item.id === pimple.id).state === "removed", "红肿痘开口后未被挤出");

      const hair = state.run.spots.find((item) => item.type === "hair" && item.state === "active");
      assert(hair, "找不到杂毛");
      await clickHit(page, "tool-tweezers");
      await pullUpAt(page, hair.x, hair.y);
      await advanceUntil(
        page,
        (value) => value.run.spots.find((item) => item.id === hair.id).state === "removed",
        "镊子拉出杂毛"
      );
      state = await getState(page);
      const pulledHair = state.run.spots.find((item) => item.id === hair.id);
      assert(pulledHair.state === "removed" && pulledHair.removedByStrand, "镊子未能以长条拉出杂毛");

      await clickHit(page, "play-back");
      await waitForState(page, (value) => value.modal === "pause", "暂停额头局");
      await clickHit(page, "pause-exit");
      await waitForState(page, (value) => value.screen === "home", "退出额头局");
      assert(desktop.errors.length === 0, "全类型工具运行错误：" + desktop.errors.join(" | "));
      return "选客面板与数量切换正常；吸管、湿巾、微针+挤压红痘、镊子拔杂毛均可用";
    });

    await step("护肤间升级换肤、图鉴详情与手账设置", async () => {
      await clickHit(page, "nav-shop");
      let state = await waitForState(page, (value) => value.screen === "shop", "护肤间");
      const coinsBefore = state.profile.coins;
      await clickHit(page, "upgrade-warmth");
      state = await getState(page);
      assert(state.profile.coins === coinsBefore - 80, "热毛巾升级扣费异常");
      const shopBox = await getCanvasBox(page);
      await page.mouse.move(shopBox.x + shopBox.width / 2, shopBox.y + shopBox.height / 2);
      await page.mouse.wheel(0, 900);
      await advance(page, 40);
      await clickHit(page, "theme-sage");
      state = await getState(page);
      assert(state.profile.theme === "sage", "主题切换未生效");
      assert(state.profile.coins === coinsBefore - 80 - 140, "主题解锁扣费异常");
      await page.screenshot({ path: path.join(OUT, "07-desktop-sage-theme.png") });

      await clickHit(page, "nav-album");
      await waitForState(page, (value) => value.screen === "album", "图鉴");
      await clickHit(page, "specimen-sesame");
      state = await waitForState(page, (value) => value.modal === "specimen", "图鉴详情");
      await clickHit(page, "specimen-close");
      await waitForState(page, (value) => value.modal === null && value.screen === "album", "关闭图鉴详情");

      await clickHit(page, "nav-journal");
      await waitForState(page, (value) => value.screen === "journal", "手账");
      const box = await getCanvasBox(page);
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      await page.mouse.wheel(0, 1600);
      await advance(page, 40);
      state = await getState(page);
      assert(state.scrollY > 0, "手账列表无法滚动");
      const settingIds = state.hits.map((item) => item.id);
      assert(settingIds.includes("setting-sound"), "滚动后缺少声音设置：" + settingIds.join(", "));
      await clickHit(page, "setting-sound");
      state = await getState(page);
      assert(state.profile.sound === false, "声音开关未关闭");
      await clickHit(page, "setting-sound");
      state = await getState(page);
      assert(state.profile.sound === true, "声音开关未恢复");
      await clickHit(page, "setting-about");
      await waitForState(page, (value) => value.modal === "about", "关于弹层");
      await clickHit(page, "about-close");
      await waitForState(page, (value) => value.modal === null, "关闭关于");
      await clickHit(page, "setting-reset");
      await waitForState(page, (value) => value.modal === "confirmReset", "重置确认弹层");
      await clickHit(page, "reset-cancel");
      state = await waitForState(page, (value) => value.modal === null, "取消重置");
      assert(state.profile.completedCases >= 1, "取消重置不应清空进度");
      await clickHit(page, "setting-reset");
      await waitForState(page, (value) => value.modal === "confirmReset", "再次打开重置");
      await clickHit(page, "reset-confirm");
      state = await getState(page);
      assert(state.profile.completedCases === 0, "重置后预约进度未清空");
      assert(state.profile.albumCount === 0, "重置后图鉴未清空");
      assert(state.profile.theme === "ivory", "重置后主题未恢复");
      assert(state.profile.tutorialSeen === false, "重置后新手教学状态未恢复");
      return "升级、换肤、图鉴详情、滚动设置、关于与重置确认全部通过";
    });

    await step("连续 3D 挤出：黑头、红肿痘与深层角栓分阶段完成", async () => {
      let state = await getState(page);
      if (state.screen !== "home") {
        await clickHit(page, "nav-home");
        await waitForState(page, (value) => value.screen === "home", "回到首页");
      }
      await clickHit(page, "home-zen");
      await waitForState(page, (value) => value.modal === "zen", "打开自由护理");
      await clickHit(page, "zen-scene-nose");
      await clickHit(page, "zen-start");
      state = await waitForState(
        page,
        (value) =>
          value.screen === "play" &&
          value.run &&
          value.run.mode === "zen" &&
          value.run.scene === "nose",
        "开始鼻翼连续挤出回归局"
      );
      await warmAllSpots(page);
      await clickHit(page, "phase-warm-next");
      state = await waitForState(
        page,
        (value) => value.run && value.run.phase === 1 && value.run.tool === "extractor",
        "进入净肤阶段"
      );
      assert(
        state.run.coach &&
          state.run.coach.key === "clean-extractor" &&
          state.run.coach.active,
        "净肤开始未出现手势引导：" + JSON.stringify(state.run.coach)
      );

      const blackhead = state.run.spots.find(
        (item) => item.type === "blackhead" && item.state === "active"
      );
      assert(blackhead, "鼻翼局缺少黑头");
      const blackheadCleared = state.run.cleared;
      state = await pressUntilExtrusion(page, blackhead.id);
      let live = state.run.extrusions.find(
        (item) => item.spotId === blackhead.id && !item.finalized
      );
      let spot = state.run.spots.find((item) => item.id === blackhead.id);
      assert(live && spot.state === "extruding", "黑头没有进入 extruding 状态");
      assert(live.progress < 1, "黑头在检测时已经完成，无法验证逐段生长");
      const blackheadProgress = live.progress;
      await advance(page, 180);
      state = await getState(page);
      live = state.run.extrusions.find(
        (item) => item.spotId === blackhead.id && !item.finalized
      );
      spot = state.run.spots.find((item) => item.id === blackhead.id);
      assert(spot.state === "extruding", "黑头中段提前结束");
      assert(live && live.progress > blackheadProgress && live.progress < 1, "黑头挤出长度没有连续增长");
      assert(state.run.particleCount > 0, "黑头挤出中段没有飞溅颗粒");
      await page.screenshot({ path: path.join(OUT, "11-strand-blackhead.png") });
      state = await advanceUntil(
        page,
        (value) => value.run.spots.find((item) => item.id === blackhead.id).state === "removed",
        "黑头完成挤出"
      );
      spot = state.run.spots.find((item) => item.id === blackhead.id);
      assert(spot.removedByStrand === true, "黑头移除未标记为长条带出");
      assert(state.run.cleared === blackheadCleared + 1, "黑头未完成后就改变了清理计数");

      let pimple = state.run.spots.find(
        (item) => item.type === "pimple" && item.state === "active"
      );
      assert(pimple, "鼻翼局缺少红肿痘");
      await clickHit(page, "tool-needle");
      await pressAt(page, pimple.x, pimple.y, 80);
      state = await getState(page);
      assert(state.run.spots.find((item) => item.id === pimple.id).opened, "红肿痘微针开口失败");
      await clickHit(page, "tool-extractor");
      state = await pressUntilExtrusion(page, pimple.id);
      live = state.run.extrusions.find(
        (item) => item.spotId === pimple.id && !item.finalized
      );
      assert(live && live.texture === "pimple", "红肿痘没有使用专属长条纹理");
      const pimpleProgress = live.progress;
      await advance(page, 180);
      state = await getState(page);
      live = state.run.extrusions.find(
        (item) => item.spotId === pimple.id && !item.finalized
      );
      assert(live && live.progress > pimpleProgress && live.progress < 1, "红肿痘挤出没有连续增长");
      assert(state.run.particleCount > 0, "红肿痘挤出中段没有飞溅颗粒");
      await page.screenshot({ path: path.join(OUT, "12-strand-pimple.png") });
      state = await advanceUntil(
        page,
        (value) => value.run.spots.find((item) => item.id === pimple.id).state === "removed",
        "红肿痘完成挤出"
      );
      spot = state.run.spots.find((item) => item.id === pimple.id);
      assert(spot.removedByStrand === true, "红肿痘移除未标记为长条带出");

      let deep = state.run.spots.find(
        (item) => item.type === "deep" && item.state === "active" && item.layers === 2
      );
      assert(deep, "鼻翼局缺少双层深层角栓");
      const deepCleared = state.run.cleared;
      state = await pressUntilExtrusion(page, deep.id);
      live = state.run.extrusions.find(
        (item) => item.spotId === deep.id && !item.finalized
      );
      assert(live && live.layerPass && live.texture === "deep-outer", "深层角栓外层没有独立挤出");
      state = await advanceUntil(
        page,
        (value) => {
          const target = value.run.spots.find((item) => item.id === deep.id);
          return target.state === "active" && target.layers === 1;
        },
        "深层角栓外层完成"
      );
      assert(state.run.cleared === deepCleared, "深层角栓外层不应提前计入清理数量");
      state = await pressUntilExtrusion(page, deep.id);
      live = state.run.extrusions.find(
        (item) => item.spotId === deep.id && !item.finalized
      );
      assert(live && !live.layerPass && live.texture === "deep", "深层角栓内层没有开始第二段挤出");
      await advance(page, 220);
      await page.screenshot({ path: path.join(OUT, "13-strand-deep-two-layer.png") });
      state = await advanceUntil(
        page,
        (value) => value.run.spots.find((item) => item.id === deep.id).state === "removed",
        "深层角栓内层完成"
      );
      spot = state.run.spots.find((item) => item.id === deep.id);
      assert(spot.removedByStrand === true, "深层角栓移除未标记为长条带出");
      assert(state.run.cleared === deepCleared + 1, "深层角栓双层完成后的计数异常");
      await clickHit(page, "play-back");
      await waitForState(page, (value) => value.modal === "pause", "暂停挤出回归局");
      await clickHit(page, "pause-exit");
      await waitForState(page, (value) => value.screen === "home", "退出挤出回归局");
      assert(desktop.errors.length === 0, "连续挤出回归出现运行错误：" + desktop.errors.join(" | "));
      return "黑头/红肿痘逐段生长并在结束后移除；深层角栓分外层与内层两段，外层不计清理数";
    });

    await desktop.context.close();

    await step("移动端 390×844：全屏触控与完整首局", async () => {
      const mobile = await openPage(browser, baseUrl, {
        viewport: { width: 390, height: 844 },
        deviceScaleFactor: 2,
        isMobile: true,
        hasTouch: true
      });
      const mobilePage = mobile.page;
      const home = await getState(mobilePage);
      const box = await getCanvasBox(mobilePage);
      assert(Math.abs(box.width - 390) < 1.5 && Math.abs(box.height - 844) < 1.5, "移动端画布未全屏");
      const shellClean = await mobilePage.evaluate(() => {
        const app = document.getElementById("app");
        const children = Array.from(app.children).map((el) => el.id || el.tagName);
        return (
          children.length === 1 &&
          children[0] === "gameCanvas" &&
          !document.querySelector(".topbar, .left-rail, .info-rail")
        );
      });
      assert(shellClean, "页面仍残留展示型外壳");
      await mobilePage.screenshot({ path: path.join(OUT, "08-mobile-home.png") });
      await enterFreshFirstCase(mobilePage);
      const outcome = await playCase(mobilePage, { useMask: false });
      assert(outcome.state.result.title === "预约完成", "移动端首局未完成");
      assert(mobile.errors.length === 0, "移动端运行错误：" + mobile.errors.join(" | "));
      await mobilePage.screenshot({ path: path.join(OUT, "09-mobile-result.png") });

      await mobilePage.setViewportSize({ width: 375, height: 667 });
      await mobilePage.waitForTimeout(220);
      await advance(mobilePage, 32);
      const compact = await getState(mobilePage);
      const compactBox = await getCanvasBox(mobilePage);
      assert(compact.view.w === 375 && compact.view.h === 667, "小屏重排未更新画布尺寸");
      assert(Math.abs(compactBox.width - 375) < 1.5 && Math.abs(compactBox.height - 667) < 1.5, "小屏画布尺寸异常");
      await clickHit(mobilePage, "result-home");
      await waitForState(mobilePage, (value) => value.screen === "home", "小屏返回首页");
      await mobilePage.screenshot({ path: path.join(OUT, "10-compact-home.png") });
      assert(mobile.errors.length === 0, "小屏重排运行错误：" + mobile.errors.join(" | "));
      await mobile.context.close();
      return "390×844 首局全流程通过，375×667 小屏重排无报错";
    });
  } finally {
    if (browser) await browser.close();
    await server.close();
    const clean = REPORT.map((item) => ({
      name: item.name,
      status: item.status,
      message: item.message,
      ...(item.file ? { file: item.file } : {})
    }));
    fs.writeFileSync(path.join(OUT, "report.json"), JSON.stringify(clean, null, 2));
    fs.writeFileSync(
      path.join(OUT, "details.json"),
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          passed: REPORT.filter((item) => item.status === "passed").length,
          failed: REPORT.filter((item) => item.status === "failed").length,
          tests: REPORT
        },
        null,
        2
      )
    );
  }
}

run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
