class Themes {
  constructor() {
    this.element = document.querySelector(".section_options.theme");
    this.toggle = this.element.querySelector("#dark_theme_toggle");
    this.darkTheme = false;

    this.advancedThemeToggle = this.element.querySelector("#advanced_theme_toggle");
    this.moreOptions = this.element.querySelector(".theme_more_options");

    this.hueSlider = this.element.querySelector(".theme_config_hue_slider");
    this.hue = this.element.querySelector("#theme_config_hue");
    this.separation = this.element.querySelector("#theme_config_separation");

    const wheel = this.element.querySelector("#theme_more_options_svg");

    const getColorWheelElement = (id) => {
      const element = wheel.querySelector(id);
      return {
        element,
        handle: element.querySelector(":nth-child(1)"),
        line: element.querySelector(":nth-child(2)"),
      };
    };

    this.colorWheel = {
      svg: wheel,
      hue: getColorWheelElement("#hue_rotation"),
      complementary: getColorWheelElement("#complementary_color"),
      split1: getColorWheelElement("#split_complementary_color_1"),
      split2: getColorWheelElement("#split_complementary_color_2"),
    };

    this.advancedShowTimeout = "";

    this.waitSaveTimeout = null;
    this.transitionThemeTimeout = null;

    this.moreOptions.disable();

    this.toggle.onchange = () => {
      this.updateTheme();
    };

    this.advancedThemeToggle.onchange = () => {
      this.advancedShowTimeout = animatorAnimate({
        parent: this.element,
        more: this.moreOptions,
        enabled: this.advancedThemeToggle.checked,
        timeout: this.advancedShowTimeout,
        animate: true,
      });
    };

    this.hue.oninput = this.updateAdvancedThemeHue.bind(this);
    this.separation.oninput = this.updateAdvancedThemeSeparation.bind(this);

    this.updateHueColorWheel();
    this.updateSeparationColorWheel();
  }

  updateValue(options_passed = {}) {
    let options = {
      animate: options_passed.animate ?? true,
      save: options_passed.save ?? true,
    };

    if (configurations.darkTheme) {
      this.toggle.checked = true;
      this.darkTheme = true;
    } else {
      this.toggle.checked = false;
      this.darkTheme = false;
    }

    // SEE IF COLOR WHELL

    this.updateTheme(options);
  }

  updateTheme(options_passed = {}) {
    let options = {
      animate: options_passed.animate ?? true,
      save: options_passed.save ?? true,
    };

    let root = document.querySelector(":root");
    if (this.toggle.checked) {
      this.darkTheme = true;
      root.setAttribute("data-theme-dark", "true");
    } else {
      this.darkTheme = false;
      root.setAttribute("data-theme-dark", "false");
    }

    if (options.animate) {
      clearTimeout(this.transitionThemeTimeout);

      let root = document.querySelector(":root");
      root.setAttribute("data-theme-transition", "true");

      this.transitionThemeTimeout = setTimeout(() => {
        root.removeAttribute("data-theme-transition");
      }, 1000);
    }

    if (options.save) {
      this.waitToSave();
    }
  }

  updateAdvancedThemeHue() {
    this.hueSlider.style.setProperty("--pos", `${(this.hue.value / 360) * 100}%`);
    document.querySelector(":root").style.setProperty("--hue", this.hue.value);

    // * Code below if enabled will keep red an green complementary colors no matter the HUE
    // let calc = this.hue.value - 180 + 10;
    // if (calc < 0) {
    //   calc += 360;
    // }
    // this.separation.value = calc;
    // document.querySelector(":root").style.setProperty("--separation", this.separation.value);
    this.updateHueColorWheel();
    this.updateSeparationColorWheel();
  }

  updateAdvancedThemeSeparation() {
    document.querySelector(":root").style.setProperty("--separation", this.separation.value);
    this.updateSeparationColorWheel();
  }

  updateTransform(element, angle) {
    element.setAttribute("transform", `rotate(${angle} 60 60)`);
  }
  updateFill(element, color) {
    element.setAttribute("fill", `hsl(${color}, 100%, 50%)`);
    element.setAttribute("stroke", `hsl(${color}, 80%, 20%)`);
  }
  updateStroke(element, color) {
    element.setAttribute("stroke", `hsl(${color}, 80%, 20%)`);
  }

  updateHueColorWheel() {
    const computed = {
      hue: Number(this.hue.value),
      complementary: Number(this.hue.value) + 180,
    };
    this.updateTransform(this.colorWheel.hue.element, computed.hue);
    this.updateTransform(this.colorWheel.complementary.element, computed.complementary);

    this.updateStroke(this.colorWheel.hue.handle, computed.hue);
    this.updateStroke(this.colorWheel.complementary.handle, computed.complementary);

    this.updateFill(this.colorWheel.hue.line, computed.hue);
    this.updateFill(this.colorWheel.complementary.line, computed.complementary);
  }

  updateSeparationColorWheel() {
    const computed = {
      split1: Number(this.hue.value) - Number(this.separation.value),
      split2: Number(this.hue.value) - 180 - Number(this.separation.value),
    };
    this.updateTransform(this.colorWheel.split1.element, computed.split1);
    this.updateTransform(this.colorWheel.split2.element, computed.split2);

    this.updateStroke(this.colorWheel.split1.handle, computed.split1);
    this.updateStroke(this.colorWheel.split2.handle, computed.split2);

    this.updateFill(this.colorWheel.split1.line, computed.split1);
    this.updateFill(this.colorWheel.split2.line, computed.split2);
  }

  waitToSave() {
    clearInterval(this.waitSaveTimeout);

    this.waitSaveTimeout = setTimeout(() => {
      this.save();
    }, 500);
  }

  async save() {
    configurations.darkTheme = this.darkTheme;

    configurations = await Storage.set("configurations", configurations);

    await MessageManager.send({
      type: "set",
      options: ["configurations_theme"],
      data: configurations,
    });
  }
}
