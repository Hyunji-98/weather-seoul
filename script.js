/* =========================================================
   Weather UI — WeatherAPI.com 연동 (Apple Weather UI)
   - Endpoint: https://api.weatherapi.com/v1/forecast.json
   - lang=ko, 무료 플랜은 3일까지 응답
   - API 실패 시 데모용 mock 데이터로 폴백하여 UI는 항상 보이도록 함
   ========================================================= */

(function () {
  "use strict";

  // -------- DOM --------
  const $trigger      = document.getElementById("location-trigger");
  const $menu         = document.getElementById("location-menu");
  const $list         = document.getElementById("location-list");
  const $district     = document.getElementById("location-district");
  const $heroLoc      = document.getElementById("hero-location");
  const $heroTemp     = document.getElementById("hero-temp");
  const $heroCond     = document.getElementById("hero-condition");
  const $heroHL       = document.getElementById("hero-highlow");
  const $forecastList = document.getElementById("forecast-list");
  const $heroLocWrap  = document.querySelector(".hero");

  const STORAGE_KEY = "weather:lastDistrict";

  const state = {
    district: loadStoredDistrict() || DEFAULT_DISTRICT,
    menuOpen: false,
    focusedItem: -1
  };

  function loadStoredDistrict() {
    try {
      const v = localStorage.getItem(STORAGE_KEY);
      if (v && SEOUL_DISTRICTS.some((d) => d.name === v)) return v;
    } catch (_) {}
    return null;
  }

  function saveDistrict(name) {
    try { localStorage.setItem(STORAGE_KEY, name); } catch (_) {}
  }

  // =========================================================
  // 아이콘
  // =========================================================
  const ICONS = {
    sun: `
      <svg class="icon-sun" viewBox="0 0 56 56" width="100%" height="100%" fill="currentColor" aria-hidden="true">
        <circle cx="28" cy="28" r="10"/>
        <g stroke="currentColor" stroke-width="3" stroke-linecap="round">
          <line x1="28" y1="6"  x2="28" y2="12"/>
          <line x1="28" y1="44" x2="28" y2="50"/>
          <line x1="6"  y1="28" x2="12" y2="28"/>
          <line x1="44" y1="28" x2="50" y2="28"/>
          <line x1="12" y1="12" x2="16" y2="16"/>
          <line x1="40" y1="40" x2="44" y2="44"/>
          <line x1="44" y1="12" x2="40" y2="16"/>
          <line x1="16" y1="40" x2="12" y2="44"/>
        </g>
      </svg>`,
    cloudSun: `
      <svg class="icon-cloud-sun" viewBox="0 0 56 56" width="100%" height="100%" aria-hidden="true">
        <circle cx="20" cy="20" r="6" fill="currentColor"/>
        <g stroke="currentColor" stroke-width="2" stroke-linecap="round" fill="none">
          <line x1="20" y1="8"  x2="20" y2="11"/>
          <line x1="20" y1="29" x2="20" y2="32"/>
          <line x1="8"  y1="20" x2="11" y2="20"/>
          <line x1="29" y1="20" x2="32" y2="20"/>
          <line x1="11" y1="11" x2="13" y2="13"/>
          <line x1="27" y1="27" x2="29" y2="29"/>
          <line x1="29" y1="11" x2="27" y2="13"/>
          <line x1="13" y1="27" x2="11" y2="29"/>
        </g>
        <path d="M18 40 a8 8 0 0 1 8 -8 a10 10 0 0 1 19 3 a6 6 0 0 1 -1 12 H21 a7 7 0 0 1 -3 -7 z"
              fill="#D8D8DD"/>
      </svg>`,
    cloud: `
      <svg class="icon-cloud" viewBox="0 0 56 56" width="100%" height="100%" fill="currentColor" aria-hidden="true">
        <path d="M14 38 a10 10 0 0 1 10 -10 a13 13 0 0 1 24 4 a8 8 0 0 1 -2 16 H18 a9 9 0 0 1 -4 -10 z"/>
      </svg>`,
    rain: `
      <svg class="icon-rain" viewBox="0 0 56 56" width="100%" height="100%" aria-hidden="true">
        <path d="M14 30 a10 10 0 0 1 10 -10 a13 13 0 0 1 24 4 a8 8 0 0 1 -2 16 H18 a9 9 0 0 1 -4 -10 z"
              fill="#D8D8DD"/>
        <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
          <line x1="20" y1="44" x2="17" y2="50"/>
          <line x1="28" y1="44" x2="25" y2="50"/>
          <line x1="36" y1="44" x2="33" y2="50"/>
        </g>
      </svg>`,
    snow: `
      <svg class="icon-snow" viewBox="0 0 56 56" width="100%" height="100%" aria-hidden="true">
        <path d="M14 30 a10 10 0 0 1 10 -10 a13 13 0 0 1 24 4 a8 8 0 0 1 -2 16 H18 a9 9 0 0 1 -4 -10 z"
              fill="#D8D8DD"/>
        <g fill="currentColor">
          <circle cx="20" cy="46" r="2"/>
          <circle cx="28" cy="48" r="2"/>
          <circle cx="36" cy="46" r="2"/>
        </g>
      </svg>`,
    bolt: `
      <svg class="icon-bolt" viewBox="0 0 56 56" width="100%" height="100%" aria-hidden="true">
        <path d="M14 28 a10 10 0 0 1 10 -10 a13 13 0 0 1 24 4 a8 8 0 0 1 -2 16 H18 a9 9 0 0 1 -4 -10 z"
              fill="#D8D8DD"/>
        <path d="M28 38 L24 48 L30 48 L26 56 L36 44 L30 44 L34 38 Z" fill="currentColor"/>
      </svg>`
  };

  function iconForCode(code) {
    if (code === 1000) return ICONS.sun;
    if (code === 1003) return ICONS.cloudSun;
    if ([1006, 1009, 1030, 1135, 1147].includes(code)) return ICONS.cloud;
    if ([1087, 1273, 1276, 1279, 1282].includes(code)) return ICONS.bolt;
    if ([1066, 1069, 1072, 1114, 1117,
         1204, 1207, 1210, 1213, 1216, 1219, 1222, 1225,
         1237, 1249, 1252, 1255, 1258, 1261, 1264].includes(code)) return ICONS.snow;
    return ICONS.rain;
  }

  // =========================================================
  // 유틸
  // =========================================================
  function getWeekday(date, todayOffset) {
    if (todayOffset === 0) return "오늘";
    if (todayOffset === 1) return "내일";
    const names = ["일", "월", "화", "수", "목", "금", "토"];
    return names[date.getDay()] + "요일";
  }

  function parseLocalDate(yyyymmdd) {
    const [y, m, d] = yyyymmdd.split("-").map(Number);
    return new Date(y, m - 1, d);
  }

  function dayOffsetFromToday(date) {
    const a = new Date(); a.setHours(0, 0, 0, 0);
    const b = new Date(date); b.setHours(0, 0, 0, 0);
    return Math.round((b - a) / 86400000);
  }

  // =========================================================
  // API
  // =========================================================
  async function fetchForecast(district) {
    if (!WEATHER_API_KEY) throw new Error("API 키가 설정되지 않았습니다.");

    const params = new URLSearchParams({
      key: WEATHER_API_KEY,
      q: `${district.lat},${district.lon}`,
      days: "5",
      lang: "ko",
      aqi: "no",
      alerts: "no"
    });
    const url = `https://api.weatherapi.com/v1/forecast.json?${params.toString()}`;

    const res = await fetch(url);
    if (!res.ok) {
      let msg = "날씨 데이터를 불러오지 못했습니다.";
      try {
        const errBody = await res.json();
        if (errBody?.error?.message) msg = errBody.error.message;
      } catch (_) {}
      throw new Error(msg);
    }
    return normalize(await res.json());
  }

  function normalize(data) {
    const days = (data.forecast?.forecastday || []).map((d) => {
      const date = parseLocalDate(d.date);
      return {
        date,
        weekday: getWeekday(date, dayOffsetFromToday(date)),
        condition: d.day.condition.text,
        code: d.day.condition.code,
        tempMax: Math.round(d.day.maxtemp_c),
        tempMin: Math.round(d.day.mintemp_c),
        precipitation: +(d.day.totalprecip_mm || 0).toFixed(1),
        rainChance: d.day.daily_chance_of_rain ?? 0
      };
    });

    return {
      location: data.location?.name || "",
      current: data.current ? {
        temp: Math.round(data.current.temp_c),
        condition: data.current.condition.text,
        code: data.current.condition.code
      } : null,
      days
    };
  }

  // =========================================================
  // Mock 폴백 (API 실패 시 디자인을 보여주기 위한 데모 데이터)
  // =========================================================
  function buildMock(districtName) {
    const conditions = [
      { text: "맑음",       code: 1000 },
      { text: "구름 조금",  code: 1003 },
      { text: "흐림",       code: 1006 },
      { text: "비",         code: 1183 },
      { text: "천둥번개",   code: 1087 }
    ];
    let seed = 0;
    for (const ch of districtName) seed += ch.charCodeAt(0);
    const rnd = (i, mod) => Math.abs((seed * 9301 + i * 49297) % 233280) % mod;

    const today = new Date();
    const days = [];
    for (let i = 0; i < 5; i++) {
      const date = new Date(today); date.setDate(today.getDate() + i);
      const c = conditions[rnd(i + 1, conditions.length)];
      const tMax = 18 + rnd(i + 2, 14);
      const tMin = tMax - 6 - rnd(i + 3, 5);
      const rainy = ["비", "천둥번개"].includes(c.text);
      days.push({
        date,
        weekday: getWeekday(date, i),
        condition: c.text,
        code: c.code,
        tempMax: tMax,
        tempMin: tMin,
        precipitation: rainy ? +((rnd(i + 4, 200) + 10) / 10).toFixed(1) : 0,
        rainChance: rainy ? 30 + rnd(i + 5, 60) : rnd(i + 6, 20)
      });
    }
    return {
      location: districtName,
      current: {
        temp: days[0].tempMax - 2,
        condition: days[0].condition,
        code: days[0].code
      },
      days
    };
  }

  // =========================================================
  // 렌더
  // =========================================================
  function renderLocationList() {
    $list.innerHTML = "";
    for (const d of SEOUL_DISTRICTS) {
      const li = document.createElement("li");
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "location-menu__item";
      btn.setAttribute("role", "option");
      btn.dataset.name = d.name;
      if (d.name === state.district) {
        btn.classList.add("is-selected");
        btn.setAttribute("aria-selected", "true");
      }
      btn.innerHTML = `
        <span>${d.name}</span>
        <svg class="location-menu__check" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 8.5 L6.5 12 L13 4.5" stroke="currentColor" stroke-width="2"
                stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </svg>`;
      btn.addEventListener("click", () => selectDistrict(d.name));
      li.appendChild(btn);
      $list.appendChild(li);
    }
  }

  function renderHero(weather) {
    $district.textContent = state.district;
    $heroLoc.textContent = `서울시 ${state.district}`;

    const today = weather.days[0];
    const tempNow = weather.current ? weather.current.temp : today.tempMax;
    const condNow = weather.current ? weather.current.condition : today.condition;

    $heroTemp.innerHTML =
      `<span class="hero__temp-num">${tempNow}</span><span class="hero__deg">°</span>`;
    $heroCond.textContent = condNow;
    $heroHL.innerHTML = `최고 ${today.tempMax}°&nbsp;&nbsp;·&nbsp;&nbsp;최저 ${today.tempMin}°`;
  }

  function renderForecast(days) {
    $forecastList.innerHTML = "";

    if (!days || days.length === 0) {
      const li = document.createElement("li");
      li.className = "error-card";
      li.innerHTML = `<span class="error-card__title">예보 데이터 없음</span>잠시 후 다시 시도해주세요.`;
      $forecastList.appendChild(li);
      return;
    }

    // 5일 전체 온도 범위 (바 정렬 기준)
    const overallMin = Math.min(...days.map((d) => d.tempMin));
    const overallMax = Math.max(...days.map((d) => d.tempMax));
    const range = Math.max(1, overallMax - overallMin);

    for (const day of days) {
      const leftPct  = ((day.tempMin - overallMin) / range) * 100;
      const rightPct = ((overallMax - day.tempMax) / range) * 100;

      const li = document.createElement("li");
      li.className = "forecast-row";

      li.innerHTML = `
        <div class="forecast-row__day">
          <span class="forecast-row__day-name">${day.weekday}</span>
          ${day.rainChance > 20
            ? `<span class="forecast-row__rain">
                 <svg viewBox="0 0 12 12" width="10" height="10" fill="currentColor" aria-hidden="true">
                   <path d="M6 1 C 4 4, 2.5 5.5, 2.5 7.5 a 3.5 3.5 0 0 0 7 0 C 9.5 5.5, 8 4, 6 1 z"/>
                 </svg>${day.rainChance}%
               </span>`
            : ""}
        </div>
        <div class="forecast-row__icon">${iconForCode(day.code)}</div>
        <div class="forecast-row__temp-low">${day.tempMin}°</div>
        <div class="temp-bar">
          <div class="temp-bar__fill" style="--left:${leftPct}%; --right:${rightPct}%"></div>
        </div>
        <div class="forecast-row__temp-high">${day.tempMax}°</div>
      `;

      $forecastList.appendChild(li);
    }
  }

  function renderLoading() {
    $forecastList.innerHTML = "";
    for (let i = 0; i < 5; i++) {
      const li = document.createElement("li");
      li.className = "forecast-row is-skeleton";
      li.innerHTML = `<div></div><div></div><div></div><div></div><div></div>`;
      $forecastList.appendChild(li);
    }
  }

  function renderError(message) {
    $forecastList.innerHTML = "";
    const li = document.createElement("li");
    li.className = "error-card";
    li.innerHTML = `
      <span class="error-card__title">날씨 정보를 가져올 수 없습니다</span>
      ${message || "잠시 후 다시 시도해주세요."}
    `;
    $forecastList.appendChild(li);
  }

  // =========================================================
  // 인터랙션
  // =========================================================
  function openMenu() {
    state.menuOpen = true;
    $menu.hidden = false;
    requestAnimationFrame(() => {
      $trigger.setAttribute("aria-expanded", "true");
      // 현재 선택된 항목으로 포커스 이동
      const selectedIdx = SEOUL_DISTRICTS.findIndex((d) => d.name === state.district);
      focusItemByIndex(selectedIdx >= 0 ? selectedIdx : 0);
    });
  }
  function closeMenu() {
    state.menuOpen = false;
    $trigger.setAttribute("aria-expanded", "false");
    $menu.hidden = true;
  }
  function toggleMenu() { state.menuOpen ? closeMenu() : openMenu(); }

  async function loadForecast() {
    const district = SEOUL_DISTRICTS.find((d) => d.name === state.district);
    if (!district) { renderError("좌표를 찾을 수 없습니다."); return; }

    renderLoading();
    setDemoBadge(false);

    let weather;
    let demo = false;
    try {
      weather = await fetchForecast(district);
    } catch (err) {
      console.warn("[WeatherAPI 실패 — 데모 데이터로 폴백]", err);
      weather = buildMock(district.name);
      demo = true;
    }

    renderHero(weather);
    renderForecast(weather.days);
    setDemoBadge(demo);
  }

  function setDemoBadge(show) {
    const existing = document.getElementById("demo-badge");
    if (existing) existing.remove();
    if (!show) return;
    const badge = document.createElement("span");
    badge.id = "demo-badge";
    badge.className = "demo-badge";
    badge.textContent = "데모 데이터";
    $heroLocWrap.appendChild(badge);
  }

  async function selectDistrict(name) {
    closeMenu();
    if (state.district === name) return;
    state.district = name;
    saveDistrict(name);
    renderLocationList();
    await loadForecast();
  }

  function focusItemByIndex(idx) {
    const items = $list.querySelectorAll(".location-menu__item");
    if (items.length === 0) return;
    const safe = (idx + items.length) % items.length;
    state.focusedItem = safe;
    items[safe].focus();
  }

  function bindGlobalEvents() {
    document.addEventListener("click", (e) => {
      if (!state.menuOpen) return;
      if ($menu.contains(e.target) || $trigger.contains(e.target)) return;
      closeMenu();
    });

    document.addEventListener("keydown", (e) => {
      if (!state.menuOpen) return;

      if (e.key === "Escape") {
        e.preventDefault();
        closeMenu();
        $trigger.focus();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        focusItemByIndex(state.focusedItem + 1);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        focusItemByIndex(state.focusedItem - 1);
      } else if (e.key === "Home") {
        e.preventDefault();
        focusItemByIndex(0);
      } else if (e.key === "End") {
        e.preventDefault();
        focusItemByIndex($list.children.length - 1);
      } else if (e.key === "Tab") {
        closeMenu();
      }
    });
  }

  // =========================================================
  // 초기화
  // =========================================================
  async function init() {
    renderLocationList();
    $trigger.addEventListener("click", toggleMenu);
    bindGlobalEvents();
    await loadForecast();
  }

  init();
})();
