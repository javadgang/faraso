
const apps = [
  {
    id: "goftarnegar",
    name: "گفتارنگار",
    desc: "تبدیل صدا و فایل صوتی به متن، همراه با نگهداری و مدیریت نوشته‌ها.",
    cat: "tools",
    catName: "ابزار",
    icon: "🎙️",
    tone: "pink"
  },
  {
    id: "zekrshomar",
    name: "ذکرشمار",
    desc: "شمارنده‌ای ساده و دلنشین برای ثبت و دنبال‌کردن ذکرها.",
    cat: "tools",
    catName: "ابزار",
    icon: "📿",
    tone: "mint"
  },
  {
    id: "calculator",
    name: "ماشین‌حساب",
    desc: "ماشین‌حساب ساده و کاربردی برای محاسبات روزمره.",
    cat: "tools",
    catName: "ابزار",
    icon: "🧮",
    tone: "mint"
  },
  {
    id: "converter",
    name: "تبدیل‌گر فرمت",
    desc: "تبدیل فرمت فایل‌های صوتی، تصویری، ویدیویی و اسناد.",
    cat: "tools",
    catName: "ابزار",
    icon: "🔄",
    tone: "pink"
  },
  {
    id: "eitaa-fun",
    name: "Biti",
    desc: "ابزار زبان طنز ایتا؛ بازنویسی عبارت‌ها با لحنی خودمانی، بامزه و محترمانه.",
    cat: "fantasy",
    catName: "فانتزی",
    icon: "😄",
    tone: "amber"
  }
];

let category = "all";
let term = "";

const $ = s => document.querySelector(s);
const grid = $("#grid");
const modal = $("#modal");

function render() {
  const shown = apps.filter(a =>
    (category === "all" || a.cat === category) &&
    (a.name + " " + a.desc)
      .toLowerCase()
      .includes(term.toLowerCase())
  );

  $("#count").textContent =
    new Intl.NumberFormat("fa-IR").format(shown.length) + " برنامه";

  grid.innerHTML = shown.map(a => `
    <article class="card">
      <div class="cardtop">
        <div class="appicon ${a.tone}">${a.icon}</div>
        <span class="tag">${a.catName}</span>
      </div>

      <h3>${a.name}</h3>
      <p>${a.desc}</p>

      <div class="cardbottom">
        <span class="status">
          ${
            ["goftarnegar", "zekrshomar", "calculator", "converter"].includes(a.id)
              ? "آماده اجرا"
              : "در حال آماده‌سازی"
          }
        </span>

        <button class="open" data-id="${a.id}">
          مشاهده برنامه ←
        </button>
      </div>
    </article>
  `).join("");

  $("#empty").hidden = shown.length > 0;
  grid.hidden = !shown.length;
}

document.querySelectorAll("[data-cat]").forEach(b => {
  b.onclick = () => {
    category = b.dataset.cat;

    document.querySelectorAll("[data-cat]").forEach(x => {
      x.classList.toggle("chosen", x === b);
    });

    render();
  };
});

$("#search").oninput = e => {
  term = e.target.value.trim();
  render();
};

$("#reset").onclick = () => {
  $("#search").value = "";
  term = "";
  category = "all";
  document.querySelector('[data-cat="all"]').click();
};

grid.onclick = async e => {
  const b = e.target.closest("[data-id]");
  if (!b) return;

  const a = apps.find(x => x.id === b.dataset.id);
  if (!a) return;

  try {
    if (!window.faraso) {
      throw new Error(
        "سامانه ورود فراسو بارگذاری نشده است. صفحه را تازه‌سازی کن."
      );
    }

    const targets = {
      goftarnegar: "/faraso/apps/goftar/",
      calculator: "/faraso/apps/calculator/",
      converter: "/faraso/apps/converter/"
    };

    const target = targets[a.id] || null;

    if (target) {
      const u = new URL(location.href);
      u.searchParams.set("next", target);
      history.replaceState(
        null,
        "",
        u.pathname + u.search + u.hash
      );
    }

    await window.faraso.ready;

    if (!window.faraso.user) {
      await window.faraso.openAccount();
      return;
    }

    if (a.id === "goftarnegar") {
      window.location.assign("/faraso/apps/goftar/");
      return;
    }

    if (a.id === "zekrshomar") {
      window.location.assign("/faraso/apps/zekrshomar/");
      return;
    }

    if (a.id === "calculator") {
      window.location.assign("/faraso/apps/calculator/");
      return;
    }

    if (a.id === "converter") {
      window.location.assign("/faraso/apps/converter/");
      return;
    }

    $("#modalIcon").textContent = a.icon;
    $("#modalTitle").textContent = a.name;
    $("#modalDesc").textContent = a.desc;
    $("#modalCat").textContent = a.catName;

    modal.showModal();

  } catch (err) {
    const msg =
      err?.message || "اجرای برنامه با مشکل روبه‌رو شد.";

    const lm = $("#loginMessage");
    if (lm) lm.textContent = msg;

    try {
      await window.faraso?.openAccount();
    } catch {}

    if (!$("#accountModal")?.open) {
      alert(msg);
    }
  }
};

$("#close").onclick = $("#ok").onclick = () => {
  modal.close();
};

$("#account").onclick = () => window.faraso.openAccount();

$("#menu").onclick = () => {
  $("#nav").classList.toggle("open");
};

$("#year").textContent = new Date().getFullYear();

document.addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    $("#search").focus();
  }
});

render();
