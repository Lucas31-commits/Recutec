(() => {
      const root = document.documentElement;
      const reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if ("animate" in Element.prototype && !reduce) {
        root.classList.add("pre");
        window.setTimeout(() => root.classList.remove("pre"), 4000);
      }
    })();

(() => {
      const root = document.documentElement;
      if (!root.classList.contains("pre")) return;
      const scale = matchMedia("(max-width: 640px)").matches ? .86 : 1;
      const running = [];
      const EXPO = "cubic-bezier(.16,1,.3,1)";
      const SOFT = "cubic-bezier(.22,.7,.25,1)";
      const GLASS = "cubic-bezier(.2,.75,.28,1)";

      const animate = (target, frames, delay, duration, easing) => {
        const elements = target instanceof Element ? [target] : Array.from(target || []);
        elements.forEach((element) => {
          if (typeof element.animate !== "function") return;
          const animation = element.animate(frames, { delay: delay * scale, duration: duration * scale, easing, fill: "both" });
          running.push(animation);
        });
      };
      const lift = (selector, delay, distance = ".7em", duration = 560) => {
        const element = document.querySelector(selector);
        animate(element, [{ opacity: 0, translate: `0 ${distance}` }, { opacity: 1, translate: "0 0" }], delay, duration, SOFT);
      };
      const settle = (selector, delay, duration = 760, from = .985, distance = "1.1em") => {
        const element = document.querySelector(selector);
        animate(element, [{ opacity: 0, scale: from, translate: `0 ${distance}` }, { opacity: 1, scale: 1, translate: "0 0" }], delay, duration, GLASS);
      };
      const rise = (element, delay, duration = 900) => animate(element, [
        { clipPath: "inset(100% 0 -14% 0)", translate: "0 .16em" },
        { clipPath: "inset(-18% 0 -14% 0)", translate: "0 0" }
      ], delay, duration, EXPO);

      lift(".brand", 60, ".55em", 600);
      settle(".nav", 150, 700, .99, ".5em");
      settle(".cta", 200, 700, .985, ".5em");
      lift(".institution-line", 300, ".8em", 520);
      document.querySelectorAll("h1 .line").forEach((line, index) => rise(line, 380 + index * 90, 980));
      settle(".project-panel", 650, 880, .982, "1.1em");
      lift(".tagrow", 720, ".7em", 560);
      document.querySelectorAll(".metric").forEach((metric, index) => {
        animate(metric, [{ opacity: 0, translate: `0 .6em` }, { opacity: 1, translate: "0 0" }], 920 + index * 80, 560, SOFT);
      });
      document.querySelectorAll(".divider-slash").forEach((divider) => {
        animate(divider, [{ scale: "1 0" }, { scale: "1 1" }], 1000, 700, EXPO);
      });

      Promise.all(running.map((animation) => animation.finished.catch(() => {}))).then(() => {
        root.classList.remove("pre");
        running.forEach((animation) => animation.cancel());
        running.length = 0;
      });
    })();

    (() => {
      const screenButtons = [...document.querySelectorAll("[data-screen]")];
      const screens = [...document.querySelectorAll("[data-screen-panel]")];
      const burger = document.querySelector("#burger");
      const menu = document.querySelector("#site-menu");
      const card = document.querySelector("#card");
      const navTabs = [...document.querySelectorAll(".nav [role='tab']")];

      const closeMenu = (returnFocus = false) => {
        burger.setAttribute("aria-expanded", "false");
        burger.setAttribute("aria-label", "Abrir menú");
        delete menu.dataset.open;
        if (returnFocus) burger.focus();
      };

      const selectScreen = (id) => {
        screens.forEach((screen) => {
          const active = screen.dataset.screenPanel === id;
          screen.classList.toggle("is-active", active);
          screen.hidden = !active;
          if (active) screen.scrollTop = 0;
        });
        navTabs.forEach((tab) => tab.setAttribute("aria-selected", String(tab.dataset.screen === id)));
        const returnFocus = burger.getAttribute("aria-expanded") === "true";
        closeMenu(returnFocus);
        card.scrollTo(0, 0);
        if (window.location.hash !== `#${id}`) window.history.replaceState(null, "", `#${id}`);
      };

      screenButtons.forEach((button) => {
        button.addEventListener("click", (event) => {
          if (button.tagName === "A") event.preventDefault();
          selectScreen(button.dataset.screen);
        });
      });

      const bindTabs = (selector, dataName, panelSelector, panelName) => {
        const tabs = [...document.querySelectorAll(selector)];
        tabs.forEach((tab) => {
          tab.addEventListener("click", () => {
            const value = tab.dataset[dataName];
            tabs.forEach((item) => item.setAttribute("aria-selected", String(item === tab)));
            document.querySelectorAll(panelSelector).forEach((panel) => {
              const active = panel.dataset[panelName] === value;
              panel.classList.toggle("is-active", active);
              panel.hidden = !active;
              if (active) panel.scrollTop = 0;
            });
            card.scrollTo(0, 0);
          });
        });
        tabs.forEach((tab, index) => {
          tab.addEventListener("keydown", (event) => {
            if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
            event.preventDefault();
            const step = event.key === "ArrowRight" ? 1 : -1;
            tabs[(index + step + tabs.length) % tabs.length].focus();
          });
        });
      };

      bindTabs(".device-tabs [role='tab']", "device", "[data-device-panel]", "devicePanel");
      bindTabs(".subtabs [data-process]", "process", "[data-process-panel]", "processPanel");
      bindTabs(".subtabs [data-credit]", "credit", "[data-credit-panel]", "creditPanel");
      document.querySelectorAll(".inline-action[data-credit]").forEach((button) => {
        button.addEventListener("click", () => {
          document.querySelector(`.subtabs [data-credit="${button.dataset.credit}"]`)?.click();
        });
      });

      navTabs.forEach((tab, index) => {
        tab.addEventListener("keydown", (event) => {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
          event.preventDefault();
          const step = event.key === "ArrowRight" ? 1 : -1;
          const next = navTabs[(index + step + navTabs.length) % navTabs.length];
          next.focus();
          selectScreen(next.dataset.screen);
        });
      });

      burger.addEventListener("click", (event) => {
        event.stopPropagation();
        const open = burger.getAttribute("aria-expanded") !== "true";
        burger.setAttribute("aria-expanded", String(open));
        burger.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
        if (open) menu.dataset.open = "";
        else delete menu.dataset.open;
      });

      document.addEventListener("click", (event) => {
        if (burger.getAttribute("aria-expanded") === "true" && !menu.contains(event.target) && !burger.contains(event.target)) closeMenu();
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && burger.getAttribute("aria-expanded") === "true") closeMenu(true);
      });

      const landscape = matchMedia("(min-aspect-ratio: 1/1)");
      const closeOnLandscape = (event) => { if (event.matches) closeMenu(); };
      if (landscape.addEventListener) landscape.addEventListener("change", closeOnLandscape);
      else landscape.addListener(closeOnLandscape);

      const requestedScreen = window.location.hash.slice(1);
      selectScreen(screens.some((screen) => screen.dataset.screenPanel === requestedScreen) ? requestedScreen : "inicio");
    })();
