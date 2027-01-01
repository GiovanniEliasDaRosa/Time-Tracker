class ReleaseNotes {
  constructor(close_release_notes) {
    this.element = document.querySelector("#updated_extension");

    this.closeReleaseNotesRoute = close_release_notes;

    this.version = this.element.querySelector(".updated_extension_version");
    this.content = this.element.querySelector(".updated_extension_content_title");
    this.body = this.element.querySelector(".updated_extension_content_body");

    this.closeButton = this.element.querySelector("#updated_extension_ok_button");

    this.closeButton.onclick = this.close.bind(this);

    this.show();
  }

  async show() {
    const version = browser.runtime.getVersion();

    const update = whatsNew[version];
    if (!update) return;

    // If no title is defined, in which case just don't show anything
    if (!update.title) return;

    this.element.enable();

    this.version.innerText = version;
    this.content.innerText = update.title ?? "";
    this.body.innerText = update.message ?? "";

    // Remove visual if got here by the notification
    browser.browserAction.setBadgeText({ text: "" });
  }

  async close() {
    // Hide the release notes
    this.element.disable();

    // Remove from storage
    await Storage.delete("pending_whats_new");

    // Update route
    this.closeReleaseNotesRoute();
  }
}
