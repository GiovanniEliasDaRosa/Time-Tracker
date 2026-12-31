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

    this.colorWheelSvg = this.element.querySelector("#theme_more_options_svg");
    this.svg = {
      hue: this.colorWheelSvg.querySelector("#hue_rotation"),
      complementary: this.colorWheelSvg.querySelector("#complementary_color"),
      splitComplementaryColor1: this.colorWheelSvg.querySelector("#split_complementary_color_1"),
      splitComplementaryColor2: this.colorWheelSvg.querySelector("#split_complementary_color_2"),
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

    this.updateSVG();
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
    this.updateSVG();
  }

  updateAdvancedThemeSeparation() {
    document.querySelector(":root").style.setProperty("--separation", this.separation.value);
    this.updateSVG();
  }

  updateSVG() {
    function updateTransform(element, value) {
      element.setAttribute("transform", `rotate(${value} 60 60)`);
    }

    this.svg.hue.setAttribute("transform", `rotate(${Number(this.hue.value)} 60 60)`);
    updateTransform(this.svg.complementary, Number(this.hue.value) + 180);

    this.svg.hue
      .querySelector(":nth-child(2)")
      .setAttribute("fill", `hsl(${Number(this.hue.value)}, 100%, 50%)`);

    this.svg.complementary
      .querySelector(":nth-child(2)")
      .setAttribute("fill", `hsl(${Number(this.hue.value) + 180}, 100%, 50%)`);

    updateTransform(
      this.svg.splitComplementaryColor1,
      Number(this.hue.value) - Number(this.separation.value),
    );
    updateTransform(
      this.svg.splitComplementaryColor2,
      Number(this.hue.value) - 180 - Number(this.separation.value),
    );

    this.svg.splitComplementaryColor1
      .querySelector(":nth-child(2)")
      .setAttribute(
        "fill",
        `hsl(${Number(this.hue.value) - Number(this.separation.value)}, 100%, 50%)`,
      );
    this.svg.splitComplementaryColor2
      .querySelector(":nth-child(2)")
      .setAttribute(
        "fill",
        `hsl(${Number(this.hue.value) - 180 - Number(this.separation.value)}, 100%, 50%)`,
      );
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
