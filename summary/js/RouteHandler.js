class RouteHandler {
  constructor() {
    this.hash = window.location.hash.slice(1);

    // ROUTES
    this.route = {
      TUTORIAL: "show_tutorial",
      UPDATE: "updated_extension",
    };

    // Tutorial
    this.tutorial = {
      active: false,
      class: null,
    };

    // Release notes
    this.releaseNotes = {
      active: false,
      class: null,
    };

    window.addEventListener("hashchange", this.updateRoute.bind(this));
  }

  closeReleaseNotes() {
    this.removeRouteParam(this.route.UPDATE);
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
          this.releaseNotes.active = true;
          this.releaseNotes.class = new ReleaseNotes(this.closeReleaseNotes.bind(this));
          break;
        default:
          break;
      }
    });
  }
}
