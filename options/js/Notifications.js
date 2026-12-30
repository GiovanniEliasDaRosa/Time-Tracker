class Notifications {
  constructor() {
    this.enabled = false;
    this.timeBetween = 0;
    this.showTopThree = false;
    this.notifyUpdates = true;

    this.waitSaveTimeout = "";
    this.waitUpdateTimeouts = {
      main: undefined,
      nested: undefined,
    };

    this.element = document.querySelector(".section_options.notifications");
    this.notificationsWrapper = this.element.querySelector(".notifications_wrapper");

    this.moreOptionsElement = this.element.querySelector(".notifications_more_options");
    this.optionsElements = {
      toggleEnableCheckbox: this.element.querySelector("#notifications_enable_time_spent"),
      timeBetweenInput: this.element.querySelector("#notifications_content_frequency"),
      showTopThreeCheckbox: this.element.querySelector("#notifications_content_checkbox"),
    };

    this.updateNotifications = this.element.querySelector("#notifications_enable_time_update");
  }

  setup() {
    this.optionsElements.toggleEnableCheckbox.oninput = () => {
      this.enabled = this.optionsElements.toggleEnableCheckbox.checked;
      this.handleUpdate();
      this.waitToSave();
    };

    this.updateNotifications.oninput = () => {
      this.notifyUpdates = this.updateNotifications.checked;
      this.waitToSave();
    };

    this.optionsElements.timeBetweenInput.onbeforeinput = (e) => {
      Validator.number(this.optionsElements.timeBetweenInput, e, {
        min: 1,
        max: 1440,
      });
    };

    this.optionsElements.timeBetweenInput.oninput = (e) => {
      this.handleInputUpdate(e);
    };

    this.optionsElements.showTopThreeCheckbox.oninput = () => {
      this.showTopThree = this.optionsElements.showTopThreeCheckbox.checked;
      this.waitToSave();
    };

    return this;
  }

  updateValue(options_passed = {}) {
    let options = {
      animate: options_passed.animate ?? false,
    };

    if (configurations == null) {
      console.error("No config setup");
      return;
    }

    let notifications = configurations.notifications;

    this.enabled = notifications.enabled ?? false;
    this.timeBetween = notifications.timeBetween ?? 0;
    this.showTopThree = notifications.showTopThree ?? false;
    this.notifyUpdates = notifications.notifyUpdates ?? true;

    this.optionsElements.toggleEnableCheckbox.checked = this.enabled;
    this.optionsElements.timeBetweenInput.value = this.timeBetween;
    this.optionsElements.showTopThreeCheckbox.checked = this.showTopThree;

    this.updateNotifications.checked = this.notifyUpdates;

    Validator.validate(this.optionsElements.timeBetweenInput, 1, 1440);

    this.handleUpdate(options.animate);
  }

  handleInputUpdate(e) {
    let valid_value = Validator.number(this.optionsElements.timeBetweenInput, e, {
      min: 1,
      max: 1440,
    });

    // If has the result value has changed and needs to be saved
    if (valid_value) {
      this.timeBetween = Number(this.optionsElements.timeBetweenInput.value);
      this.waitToSave();
    }
  }

  waitToSave() {
    clearInterval(this.waitSaveTimeout);

    this.waitSaveTimeout = setTimeout(() => {
      this.save();
    }, 500);
  }

  handleUpdate(animate = true) {
    this.waitUpdateTimeouts = animatorAnimate({
      parent: this.notificationsWrapper,
      more: this.moreOptionsElement,
      enabled: this.enabled,
      timeout: this.waitUpdateTimeouts,
      animate: animate,
    });
  }

  async save() {
    configurations.notifications = {
      enabled: this.enabled,
      timeBetween: this.timeBetween,
      showTopThree: this.showTopThree,
      notifyUpdates: this.notifyUpdates,
    };

    configurations = await Storage.set("configurations", configurations);

    await MessageManager.send({
      type: "set",
      options: ["configurations_notification"],
      data: configurations,
    });
  }
}
