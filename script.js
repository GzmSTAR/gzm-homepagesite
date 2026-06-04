const year = document.querySelector("#year");
const toggle = document.querySelector(".theme-toggle");
const progress = document.querySelector(".scroll-progress");
const canvas = document.querySelector(".network-canvas");
const cursorLight = document.querySelector(".cursor-light");
const navLinks = [...document.querySelectorAll(".nav a")];
const sections = navLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

year.textContent = new Date().getFullYear();

const savedTheme = localStorage.getItem("theme");
if (savedTheme === "dark") {
  document.body.classList.add("dark");
}

toggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  localStorage.setItem("theme", document.body.classList.contains("dark") ? "dark" : "light");
});

const researchTopics = {
  hci: {
    index: "01",
    title: "人机交互与用户体验",
    body: "关注复杂信息如何通过清晰的界面、交互流程和反馈机制被用户理解与使用。",
    list: ["可用性测试", "任务流程分析", "界面原型评估"],
  },
  vis: {
    index: "02",
    title: "数据可视化与信息表达",
    body: "探索图表、仪表盘和叙事化可视化在学习、研究和决策场景中的应用。",
    list: ["信息层级", "图表叙事", "交互式仪表盘"],
  },
  ai: {
    index: "03",
    title: "AI 辅助创作与学习工具",
    body: "研究 AI 工具如何支持写作、知识组织、任务规划和创意生产。",
    list: ["提示词工作流", "知识组织", "学习反馈机制"],
  },
};

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    const topic = researchTopics[tab.dataset.topic];
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("is-active"));
    tab.classList.add("is-active");
    document.querySelector("#detail-index").textContent = topic.index;
    document.querySelector("#detail-title").textContent = topic.title;
    document.querySelector("#detail-body").textContent = topic.body;
    document.querySelector("#detail-list").innerHTML = topic.list
      .map((item) => `<li>${item}</li>`)
      .join("");
  });
});

document.querySelectorAll(".publication-head").forEach((button) => {
  button.addEventListener("click", () => {
    const item = button.closest(".publication");
    item.classList.toggle("is-open");
    button.querySelector(".pub-toggle").textContent = item.classList.contains("is-open") ? "-" : "+";
  });
});

document.querySelectorAll(".chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((item) => item.classList.remove("is-active"));
    chip.classList.add("is-active");
    document.querySelectorAll(".project-card").forEach((card) => {
      card.querySelector(".project-summary").textContent = card.dataset[chip.dataset.view];
    });
  });
});

document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("pointermove", (event) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateX(${y * -4}deg) rotateY(${x * 5}deg) translateY(-2px)`;
  });
  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.16 }
);

document.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));

function updateScrollState() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (window.scrollY / max) * 100 : 0}%`;

  let activeId = "";
  sections.forEach((section) => {
    if (section.getBoundingClientRect().top <= 120) {
      activeId = section.id;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("is-active", link.getAttribute("href") === `#${activeId}`);
  });
}

updateScrollState();
window.addEventListener("scroll", updateScrollState, { passive: true });
window.addEventListener("resize", updateScrollState);

if (cursorLight) {
  window.addEventListener(
    "pointermove",
    (event) => {
      cursorLight.style.left = `${event.clientX}px`;
      cursorLight.style.top = `${event.clientY}px`;
    },
    { passive: true }
  );
}

if (canvas) {
  const context = canvas.getContext("2d");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let points = [];
  let width = 0;
  let height = 0;

  function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const count = Math.min(72, Math.max(34, Math.floor(width / 18)));
    points = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.18,
      vy: (Math.random() - 0.5) * 0.18,
    }));
  }

  function drawNetwork() {
    context.clearRect(0, 0, width, height);
    context.strokeStyle = getComputedStyle(document.body).getPropertyValue("--accent").trim();
    context.fillStyle = context.strokeStyle;

    points.forEach((point, index) => {
      if (!prefersReducedMotion.matches) {
        point.x += point.vx;
        point.y += point.vy;
      }
      if (point.x < 0 || point.x > width) point.vx *= -1;
      if (point.y < 0 || point.y > height) point.vy *= -1;

      context.globalAlpha = 0.22;
      context.beginPath();
      context.arc(point.x, point.y, 1.7, 0, Math.PI * 2);
      context.fill();

      for (let nextIndex = index + 1; nextIndex < points.length; nextIndex += 1) {
        const next = points[nextIndex];
        const distance = Math.hypot(point.x - next.x, point.y - next.y);
        if (distance < 132) {
          context.globalAlpha = (1 - distance / 132) * 0.16;
          context.beginPath();
          context.moveTo(point.x, point.y);
          context.lineTo(next.x, next.y);
          context.stroke();
        }
      }
    });

    requestAnimationFrame(drawNetwork);
  }

  resizeCanvas();
  drawNetwork();
  window.addEventListener("resize", resizeCanvas);
}
