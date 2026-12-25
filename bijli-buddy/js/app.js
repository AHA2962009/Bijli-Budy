
// ==========================================
// BIJLI BUDDY - MAIN APP.JS
// Shared layout, navigation, theme, API & cache
// ==========================================

// GOOGLE APPS SCRIPT API
const API_URL =
  "https://script.google.com/macros/s/AKfycbxXUGfzQQrZHxQb5C1NXSx4nbDs0BOK31VCRLzwZP39fwFvPEf-gZ63O_8wSxMDybF-/exec";

// ==========================================
// LOCAL STORAGE
// ==========================================

const store = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
      return fallback;
    }
  },

  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {}
  }
};

const $ = id => document.getElementById(id);

// ==========================================
// TOAST MESSAGE
// ==========================================

let toastTimer;

function toast(message) {
  const element = $("toast");
  if (!element) return;

  element.textContent = message;

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    element.textContent = "";
  }, 3000);
}

// ==========================================
// BRAND
// ==========================================

const brand =
  '<div class="brand"><img src="assets/images/logo.png" alt="">Bijli Buddy</div>';

// ==========================================
// NAVIGATION
// ==========================================

const NAV = [
  ["Dashboard", "index.html"],
  ["Schedule", "schedule.html"],
  ["Bill calculator", "calculator.html"],
  ["Appliances", "appliances.html"],
  ["Analytics", "analytics.html"],
  ["Saving tips", "savings.html"],
  ["AI chat", 4],
  ["Bill scanner", 4],
  ["Reports", "reports.html"],
  ["Admin", 4],
  ["Settings", "settings.html"]
];

const here =
  location.pathname.split("/").pop() || "index.html";

const sidebar = $("sidebar");

if (sidebar) {
  sidebar.innerHTML =
    brand +
    NAV.map(([name, to]) =>
      typeof to === "number"
        ? `<span class="soon">${name}<small>Phase ${to}</small></span>`
        : `<a href="${to}"${
            to === here ? ' aria-current="page"' : ""
          }>${name}</a>`
    ).join("");
}

// ==========================================
// CONFIGURATION
// ==========================================

const cachedData = store.get("cache", {});

if (typeof CONFIG !== "undefined") {
  CONFIG.API_URL = CONFIG.API_URL || API_URL;

  CONFIG.TARIFF = store.get(
    "tariff",
    cachedData.tariff ?? CONFIG.TARIFF
  );

  const calc = store.get("calc", {});

  CONFIG.DAYS = calc.days ?? CONFIG.DAYS;
  CONFIG.CHARGES = calc.charges ?? 0;
}

// ==========================================
// GOOGLE SHEETS API CONNECTION
// ==========================================

window.BIJLI_BUDDY_DATA = cachedData;

async function loadPublicData() {
  try {
    console.log("Bijli Buddy: Connecting to Google Sheets...");

    const response = await fetch(API_URL, {
      method: "GET",
      cache: "no-store"
    });

    if (!response.ok) {
      throw new Error("API HTTP Error: " + response.status);
    }

    const result = await response.json();

    if (!result.ok) {
      throw new Error("API returned an unsuccessful response");
    }

    const data = result.data || {};

    // Save complete database response
    window.BIJLI_BUDDY_DATA = data;

    // Update local cache
    store.set("cache", data);

    // Update electricity tariff
    if (
      typeof CONFIG !== "undefined" &&
      data.tariff !== undefined
    ) {
      CONFIG.TARIFF = data.tariff;
    }

    console.log("BIJLI BUDDY API CONNECTED SUCCESSFULLY");
    console.log("Areas:", data.areas || []);
    console.log("Schedules:", data.schedules || []);
    console.log("Appliances:", data.presets || []);
    console.log("Tariff:", data.tariff);
    console.log("Reports:", data.reports || []);

    toast("Google Sheets connected successfully!");

    // Notify other app components
    window.dispatchEvent(
      new CustomEvent("bijliBuddyDataLoaded", {
        detail: data
      })
    );

    return data;

  } catch (error) {
    console.error("BIJLI BUDDY API ERROR:", error);

    // Use previously saved data if API is unavailable
    window.BIJLI_BUDDY_DATA = store.get("cache", {});

    toast("API unavailable. Using saved data.");

    return window.BIJLI_BUDDY_DATA;
  }
}

// ==========================================
// NAVBAR
// ==========================================

const navbar = $("navbar");

if (navbar) {
  navbar.innerHTML =
    '<button class="btn" id="menu" aria-expanded="false">Menu</button>' +
    brand +
    '<button class="btn" id="theme">Change theme</button>';
}

// ==========================================
// MOBILE MENU
// ==========================================

if ($("menu")) {
  $("menu").onclick = () => {
    const opened = $("sidebar").classList.toggle("open");

    $("menu").setAttribute(
      "aria-expanded",
      String(opened)
    );
  };
}

// Tapping outside menu closes it on phones

const main = document.querySelector("main");

if (main) {
  main.onclick = () => {
    if ($("sidebar")) {
      $("sidebar").classList.remove("open");
    }
  };
}

// ==========================================
// THEME SETTINGS
// ==========================================

document.documentElement.dataset.theme =
  store.get("theme", "light");

if ($("theme")) {
  $("theme").onclick = () => {
    const next =
      document.documentElement.dataset.theme === "dark"
        ? "light"
        : "dark";

    document.documentElement.dataset.theme = next;

    store.set("theme", next);
  };
}

// ==========================================
// AI BUTTON
// ==========================================

if ($("ai")) {
  $("ai").onclick = () => {
    toast("Bijli Buddy AI arrives in Phase 4.");
  };
}

// ==========================================
// INTERNET STATUS
// ==========================================

window.addEventListener("offline", () => {
  toast("You are offline. Saved data still works.");
});

window.addEventListener("online", () => {
  toast("Internet connected. Refreshing data...");
  loadPublicData();
});

// ==========================================
// APPLICATION STARTUP
// ==========================================

window.addEventListener("load", async () => {

  // Hide loading screen
  if ($("loader")) {
    $("loader").classList.add("done");
  }

  // Load Google Sheets data
  await loadPublicData();

});

