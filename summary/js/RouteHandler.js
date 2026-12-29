class RouteHandler {
  constructor() {
    this.hash = window.location.hash.slice(1);

    // ROUTES
    this.route = {
      TUTORIAL: "show_tutorial",
      UPDATE: "updated_extension",
    };

    // Release note update
    this.updatedExtension = document.querySelector(".updated_extension");
    this.updatedExtensionButton = this.updatedExtension.querySelector(
      "#updated_extension_ok_button",
    );

    // Tutorial
    this.tutorial = {
      active: false,
      class: null,
    };

    this.updatedExtensionButton.onclick = this.closeReleaseNotes.bind(this);

    window.addEventListener("hashchange", this.updateRoute.bind(this));
  }

  async closeReleaseNotes() {
    // Hide the release notes
    this.updatedExtension.disable();

    this.removeRouteParam(this.route.UPDATE);

    // Remove from storage
    await Storage.delete("pending_whats_new");
  }

  closeTutorial() {
    this.removeRouteParam(this.route.TUTORIAL);
  }

  removeRouteParam(route) {
    const params = new URLSearchParams(window.location.hash.slice(1));
    params.delete(route);

    const hash = params.toString();
    window.location.hash = hash;
  }

  updateRoute() {
    this.hash = window.location.hash.slice(1);

    // Match all options
    const pairs = [...this.hash.matchAll(/([^=&]+)=([^=&]+)/g)].map(([_, key, value]) => ({
      key,
      value,
    }));

    // If no hash passed
    if (pairs == null) return;

    pairs.forEach((item) => {
      if (item.value == "false") return;

      switch (item.key) {
        case this.route.TUTORIAL:
          this.tutorial.active = true;
          this.tutorial.class = new Tutorial(this.closeTutorial.bind(this));
          break;
        case this.route.UPDATE:
          this.updatedExtension.enable();

          // Remove visual if got here by the notification
          browser.browserAction.setBadgeText({ text: "" });
        default:
          break;
      }
    });
  }
}
