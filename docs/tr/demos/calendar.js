document.querySelectorAll(".instui-calendar").forEach((calendar) => {
  const previous = calendar.querySelector("[data-calendar-previous]");
  const next = calendar.querySelector("[data-calendar-next]");
  const heading = calendar.querySelector("#calendar-demo-month");
  const grid = calendar.querySelector(".grid");
  const locale = document.documentElement.lang || "en";
  const localeInfo = Intl.Locale ? new Intl.Locale(locale) : null;
  const weekInfo = localeInfo?.getWeekInfo?.() ?? localeInfo?.weekInfo;
  const firstDay = (weekInfo?.firstDay ?? 7) % 7;
  const monthFormat = new Intl.DateTimeFormat(locale, {
    calendar: "gregory",
    month: "long",
    year: "numeric",
  });
  const dateFormat = new Intl.DateTimeFormat(locale, { calendar: "gregory", dateStyle: "full" });
  const weekdayShort = new Intl.DateTimeFormat(locale, { weekday: "short" });
  const weekdayLong = new Intl.DateTimeFormat(locale, { weekday: "long" });
  const numbers = new Intl.NumberFormat(locale);
  const rtl = getComputedStyle(calendar).direction === "rtl";
  previous.classList.toggle("-icon-chevron-left", !rtl);
  previous.classList.toggle("-icon-chevron-right", rtl);
  next.classList.toggle("-icon-chevron-left", rtl);
  next.classList.toggle("-icon-chevron-right", !rtl);
  const isoDate = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  let view = new Date(2026, 2, 1);
  let selected = "2026-03-12";

  function render() {
    const year = view.getFullYear();
    const month = view.getMonth();
    const start = (new Date(year, month, 1).getDay() - firstDay + 7) % 7;
    const days = new Date(year, month + 1, 0).getDate();
    const count = Math.ceil((start + days) / 7) * 7;
    const today = isoDate(new Date());
    heading.textContent = monthFormat.format(view);
    grid.replaceChildren();

    const header = document.createElement("div");
    header.setAttribute("role", "row");
    header.style.display = "contents";
    for (let i = 0; i < 7; i++) {
      const date = new Date(2026, 2, 1 + ((firstDay + i) % 7));
      const weekday = document.createElement("span");
      weekday.className = "weekday";
      weekday.setAttribute("role", "columnheader");
      weekday.setAttribute("aria-label", weekdayLong.format(date));
      weekday.textContent = weekdayShort.format(date);
      header.append(weekday);
    }
    grid.append(header);

    for (let i = 0; i < count; i++) {
      if (i % 7 === 0) {
        const row = document.createElement("div");
        row.setAttribute("role", "row");
        row.style.display = "contents";
        grid.append(row);
      }
      const date = new Date(year, month, i - start + 1);
      const value = isoDate(date);
      const cell = document.createElement("div");
      cell.setAttribute("role", "cell");
      const day = document.createElement("button");
      day.type = "button";
      day.className = "day";
      day.classList.toggle("-outside-month", date.getMonth() !== month);
      day.classList.toggle("-today", value === today);
      day.classList.toggle("-selected", value === selected);
      day.dataset.date = value;
      day.setAttribute("aria-label", dateFormat.format(date));
      day.setAttribute("aria-pressed", String(value === selected));
      if (value === today) day.setAttribute("aria-current", "date");
      day.textContent = numbers.format(date.getDate());
      cell.append(day);
      grid.lastElementChild.append(cell);
    }
  }

  function shiftMonth(amount) {
    view = new Date(view.getFullYear(), view.getMonth() + amount, 1);
    render();
  }

  previous.addEventListener("click", () => shiftMonth(-1));
  next.addEventListener("click", () => shiftMonth(1));
  grid.addEventListener("click", (event) => {
    const day = event.target.closest("button[data-date]");
    if (!day || !grid.contains(day)) return;
    selected = day.dataset.date;
    grid.querySelectorAll("button[data-date]").forEach((button) => {
      const active = button === day;
      button.classList.toggle("-selected", active);
      button.setAttribute("aria-pressed", String(active));
    });
  });
  render();
  previous.disabled = false;
  next.disabled = false;
});
