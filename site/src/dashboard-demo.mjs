// The fleet preview uses synthetic dispatches and a locally simulated Benchyard handoff.

export function dashboardDemoPage(lang) {
  const t = lang === "zh" ? {
    title: "自治舰队",
    lead: "Acahti 事项、巡检与 Playbook 并行执行。需要人工回复时，舰队会链接到相应的 Benchyard 会话。",
    fleet: "舰队",
    tabs: ["全部派发", "事项通道", "巡检与 Playbook 通道"],
    metrics: ["并行工作中", "待你处理", "事项通道", "巡检与 Playbook 通道"],
    ask: "两个仓库都有计费任务。该事项应该使用哪个仓库？",
    open: "前往 Benchyard-CN 处理 ↗",
    preview: "示例 Benchyard 会话",
    close: "关闭",
    dispatches: [
      ["I-104", "完善计费导出", "计费", "待你处理", "item"],
      ["I-105", "验证异步任务重试", "任务队列", "运行中", "item"],
      ["MO-37", "巡检 TLS 证书有效期", "边缘服务", "运行中", "ops"],
      ["PB-compute-audit", "检查空闲算力", "算力", "已归档", "ops"],
    ],
  } : {
    title: "Autonomous Fleet",
    lead: "Acahti items, patrols, and playbooks run in parallel. When an owl needs input, Fleet links to its Benchyard session.",
    fleet: "Fleet",
    tabs: ["All dispatches", "Item lane", "Patrol & playbook lane"],
    metrics: ["Working in parallel", "Action required", "Item lane", "Patrol & playbook lane"],
    ask: "Both repositories have a billing job. Which repository should this item use?",
    open: "Respond in Benchyard-CN ↗",
    preview: "Example Benchyard session",
    close: "Close",
    dispatches: [
      ["I-104", "Complete the billing export", "Billing", "Action required", "item"],
      ["I-105", "Verify background task retries", "Job queue", "Running", "item"],
      ["MO-37", "Check TLS certificate expiry", "Edge services", "Running", "ops"],
      ["PB-compute-audit", "Review idle compute", "Compute", "Archived", "ops"],
    ],
  };

  const metricValues = ["2", "1", "1 / 6", "1 / 4"];
  const laneIds = ["all", "item", "ops"];

  return `<section class="landing-hero" style="padding-bottom:1.5rem">
  <div class="landing-inner"><div class="landing-hero-copy">
    <h1>${t.title}</h1>
    <p class="lead">${t.lead}</p>
  </div></div>
</section>
<section class="landing-section" style="padding-top:1.5rem">
  <div class="landing-inner">
    <div class="demo-shell" id="mo-demo-root">
      <div class="dm-heading"><img src="/owl-perched.svg" width="24" height="24" alt=""> <strong>${t.fleet}</strong> <span class="dm-pill">1</span></div>
      <div class="dm-body">
        <section class="dm-attention">
          <strong>${t.metrics[1]}</strong>
          <p><code>I-104</code> · ${t.ask}</p>
          <button type="button" class="btn btn-primary" data-demo-open>${t.open}</button>
        </section>
        <div class="dm-metrics">${t.metrics.map((label, index) =>
          `<div class="dm-metric"><small>${label}</small><strong>${metricValues[index]}</strong></div>`
        ).join("")}</div>
        <div class="dm-filters">${t.tabs.map((label, index) =>
          `<button type="button" data-demo-lane="${laneIds[index]}" aria-pressed="${index === 0}">${label}</button>`
        ).join("")}</div>
        <ul class="dm-dispatches">${t.dispatches.map(([ref, title, target, status, lane], index) =>
          `<li data-demo-dispatch="${lane}"><div><strong>${title}</strong><small>${ref} · ${target}</small></div><span class="${index === 0 ? "dm-pill" : ""}">${status}</span></li>`
        ).join("")}</ul>
        <dialog class="dm-dialog" aria-labelledby="demo-session-title">
          <h2 id="demo-session-title">${t.preview}</h2>
          <p><code>I-104</code> · ${t.ask}</p>
          <form method="dialog"><button class="btn btn-primary">${t.close}</button></form>
        </dialog>
      </div>
    </div>
  </div>
</section>
<script>
  {
    const demo = document.getElementById("mo-demo-root");
    const filters = demo.querySelectorAll("[data-demo-lane]");
    const dispatches = demo.querySelectorAll("[data-demo-dispatch]");
    for (const filter of filters) {
      filter.addEventListener("click", () => {
        const lane = filter.dataset.demoLane;
        for (const button of filters) button.setAttribute("aria-pressed", String(button === filter));
        for (const row of dispatches) row.hidden = lane !== "all" && row.dataset.demoDispatch !== lane;
      });
    }
    demo.querySelector("[data-demo-open]").addEventListener("click", () => demo.querySelector("dialog").showModal());
  }
</script>`;
}
