import "./style.css";
import { initRacingGame } from "./game.js";
import { initBackground3D } from "./bg3d.js";

const drinks = [
  {
    id: 1,
    name: "愛文芒果氣泡飲",
    price: 85,
    category: "seasonal",
    categoryLabel: "夏季限定",
    emoji: "🥭",
    shortDesc: "新鮮愛文芒果果泥搭配綿密氣泡水",
    ingredients: "台南愛文芒果、現打氣泡水、天然蔗糖",
    recommend: "微糖 / 少冰（最能喝出芒果甜香）",
  },
  {
    id: 2,
    name: "仲夏百香鳳梨冰茶",
    price: 80,
    category: "seasonal",
    categoryLabel: "夏季限定",
    emoji: "🍍",
    shortDesc: "台灣金鑽鳳梨與百香果的酸甜雙重奏",
    ingredients: "金鑽鳳梨果醬、新鮮百香果、茉莉綠茶",
    recommend: "半糖 / 少冰（酸甜爽口超解渴）",
  },
  {
    id: 3,
    name: "鮮榨檸檬氣泡水",
    price: 60,
    category: "classic",
    categoryLabel: "經典熱銷",
    emoji: "🍋",
    shortDesc: "屏東九如檸檬現榨，清爽解膩首選",
    ingredients: "屏東九如檸檬、現打氣泡水",
    recommend: "微糖 / 正常冰（沁涼感滿分）",
  },
  {
    id: 4,
    name: "雙倍草莓氣泡飲",
    price: 85,
    category: "classic",
    categoryLabel: "經典熱銷",
    emoji: "🍓",
    shortDesc: "手工草莓果醬與新鮮果肉，甜美氣泡感",
    ingredients: "大湖草莓果泥、新鮮草莓丁、氣泡水",
    recommend: "半糖 / 少冰（少女心必點）",
  },
  {
    id: 5,
    name: "紅柚翡翠綠茶",
    price: 75,
    category: "classic",
    categoryLabel: "經典熱銷",
    emoji: "🍊",
    shortDesc: "新鮮紅葡萄柚搭配清香茉莉綠茶",
    ingredients: "新鮮紅葡萄柚果粒、茉莉翡翠綠茶",
    recommend: "微糖 / 少冰（果香與茶韻平衡）",
  },
  {
    id: 6,
    name: "芭樂檸檬青茶",
    price: 70,
    category: "classic",
    categoryLabel: "經典熱銷",
    emoji: "🍈",
    shortDesc: "高雄燕巢芭樂與檸檬的經典台式果茶",
    ingredients: "燕巢芭樂汁、九如檸檬汁、台灣四季春青茶",
    recommend: "微糖 / 去冰（濃郁滑順）",
  },
  {
    id: 7,
    name: "蜜桃烏龍氣泡",
    price: 75,
    category: "classic",
    categoryLabel: "經典熱銷",
    emoji: "🍑",
    shortDesc: "高山烏龍茶韻融合水蜜桃果香",
    ingredients: "水蜜桃果露、高山烏龍茶、氣泡水",
    recommend: "微糖 / 少冰（香氣迷人）",
  },
  {
    id: 8,
    name: "綜合熱帶水果茶",
    price: 90,
    category: "classic",
    categoryLabel: "經典熱銷",
    emoji: "🍹",
    shortDesc: "集結芒果、鳳梨、百香果與蘋果的招牌大滿足",
    ingredients: "芒果、鳳梨、百香果、蘋果切片、錫蘭紅茶",
    recommend: "半糖 / 少冰（料多味美首選）",
  },
];

const seasonalGrid = document.getElementById("seasonalGrid");
const menuGrid = document.getElementById("menuGrid");
const filterButtons = document.querySelectorAll(".filter-btn");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");

// Modal 元素
const modal = document.getElementById("drinkModal");
const modalClose = document.getElementById("modalClose");
const modalBadge = document.getElementById("modalBadge");
const modalEmoji = document.getElementById("modalEmoji");
const modalTitle = document.getElementById("modalTitle");
const modalPrice = document.getElementById("modalPrice");
const modalDesc = document.getElementById("modalDesc");
const modalIngredients = document.getElementById("modalIngredients");
const modalRecommend = document.getElementById("modalRecommend");

function createDrinkCard(drink) {
  const card = document.createElement("article");
  card.className = "drink-card";
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.setAttribute("aria-label", `查看 ${drink.name} 詳細介紹`);

  const badgeClass = drink.category === "seasonal" ? "badge-seasonal" : "badge-classic";

  card.innerHTML = `
    <div class="drink-card-top">
      <span class="card-emoji" aria-hidden="true">${drink.emoji}</span>
      <span class="badge-tag ${badgeClass}">${drink.categoryLabel}</span>
    </div>
    <h3>${drink.name}</h3>
    <p>${drink.shortDesc}</p>
    <div class="drink-card-bottom">
      <span class="price">NT$${drink.price}</span>
      <span class="more-hint">點我看詳情 →</span>
    </div>
  `;

  card.addEventListener("click", () => openModal(drink));
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openModal(drink);
    }
  });

  return card;
}

function renderSeasonal() {
  seasonalGrid.innerHTML = "";
  drinks
    .filter((d) => d.category === "seasonal")
    .forEach((drink) => seasonalGrid.appendChild(createDrinkCard(drink)));
}

function renderMenu(filter = "all") {
  menuGrid.innerHTML = "";
  const filtered =
    filter === "all" ? drinks : drinks.filter((d) => d.category === filter);
  filtered.forEach((drink) => menuGrid.appendChild(createDrinkCard(drink)));
}

function openModal(drink) {
  const badgeClass = drink.category === "seasonal" ? "badge-seasonal" : "badge-classic";
  modalBadge.innerHTML = `<span class="badge-tag ${badgeClass}">${drink.categoryLabel}</span>`;
  modalEmoji.textContent = drink.emoji;
  modalTitle.textContent = drink.name;
  modalPrice.textContent = `NT$${drink.price}`;
  modalDesc.textContent = drink.shortDesc;
  modalIngredients.textContent = drink.ingredients;
  modalRecommend.textContent = drink.recommend;

  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

// 篩選按鈕事件
filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-selected", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-selected", "true");
    renderMenu(btn.dataset.filter);
  });
});

// 手機版漢堡選單
menuToggle.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// 關閉 Modal 事件
modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (e) => {
  if (e.target === modal) closeModal();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("open")) {
    closeModal();
  }
});

// 初始化渲染
initBackground3D();
renderSeasonal();
renderMenu("all");
initRacingGame();
