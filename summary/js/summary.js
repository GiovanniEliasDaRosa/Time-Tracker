// MARK: Summary
// let today = getDateInfo(new Date());
let today = null;
let tracking_time_local = null;
let tracked_time_history_local = null;

let update_filters_timeout = null;
let filter_open = null;

let font_size = parseFloat(window.getComputedStyle(document.documentElement).fontSize);

let template_timer_item_date = document.querySelector("#template_timer_item_date");
let template_timer_invalid = document.querySelector("#template_timer_invalid");
let template_timer_no_data = document.querySelector("#template_timer_no_data");
let template_timer_filter = document.querySelector("#template_timer_filter");

let updated_extension = document.querySelector(".updated_extension");
let updated_extension_ok_button = document.querySelector("#updated_extension_ok_button");

const timers = {
  day: new DailyManager(document.querySelector(".timer[data-type='day']")),
  week: new WeeklyManager(document.querySelector(".timer[data-type='week']")),
  month: new MonthlyManager(document.querySelector(".timer[data-type='month']")),
};

const link_dates = new LinkDates();

// Filter
window.onresize = () => {
  clearTimeout(update_filters_timeout);
  font_size = parseFloat(window.getComputedStyle(document.documentElement).fontSize);

  updateFiltersPositions();
  link_dates.updateInfoPosition();

  update_filters_timeout = setTimeout(() => {
    updateFiltersPositions();
    link_dates.updateInfoPosition();
  }, 100);
};

function updateFiltersPositions() {
  timers.day.updateFilterPosition();
  timers.week.updateFilterPosition();
  timers.month.updateFilterPosition();
}

window.onclick = (e) => {
  let target = e.target;

  // Clicked outside the filter
  if (
    target.closest(".timer_item_filter") != null ||
    target.closest(".timer_item_button_filter") != null
  ) {
    if (filter_open != null && filter_open != target.closest(".timer").dataset.type) {
      timers[filter_open].closeFilter();
    }

    filter_open = target.closest(".timer").dataset.type;
  } else {
    if (filter_open == null) return;

    timers[filter_open].closeFilter();
  }
};

// Tutorial
let hash = window.location.hash.slice(1);

let tutorial = {
  active: false,
  class: null,
};

// Main startup
async function main() {
  let response = await MessageManager.send({
    type: "get",
    options: ["today_date", "tracking_time", "tracked_time_history"],
  });

  tracking_time_local = response.trackingTime;
  tracked_time_history_local = response.trackedTimeHistory;
  today = response.todayDate;

  for (const key in timers) {
    if (!Object.hasOwn(timers, key)) continue;

    let timer = timers[key];
    timer.startup();
    timer.dateInput.value = today.isoDate;
    timer.valid();
  }

  link_dates.startup();

  // Tutorial handling
  const pairs = [...hash.matchAll(/([^=&]+)=([^=&]+)/g)].map(([_, key, value]) => ({
    key,
    value,
  }));

  // If no hash passed
  if (pairs == null) return;

  pairs.forEach((item) => {
    if (item.value == "false") return;

    switch (item.key) {
      case "show_tutorial":
        tutorial.active = true;
        tutorial.class = new Tutorial();
        break;
      case "updated_extension":
        updated_extension.enable();

        // Remove visual if got here by the notification
        browser.browserAction.setBadgeText({ text: "" });
      default:
        break;
    }
  });
}

main();

document.querySelector("#configurations_button").onclick = (e) => {
  handleExtensionTab("options/options.html", e);
};

updated_extension_ok_button.onclick = async () => {
  // Hide the release notes
  updated_extension.disable();

  window.location.hash = "";

  // Remove from storage
  await Storage.delete("pending_whats_new");
};
