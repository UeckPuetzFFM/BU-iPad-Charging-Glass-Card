class BUiPadChargingGlassCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
  }

  setConfig(config) {
    this.config = {
      name: "iPad Air 13",
      battery: "sensor.ipad_13_von_bernd_battery_level",
      battery_state: "sensor.ipad_13_von_bernd_battery_state",
      switch: "switch.wohnzimmer_ipad_air_controll_1",
      automation: "input_boolean.ipad_ladeautomatik",
      min: 20,
      max: 80,
      ...config,
    };
    this.render();
  }

  set hass(hass) {
    this._hass = hass;
    this.render();
  }

  getCardSize() {
    return 4;
  }

  _escape(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[char]);
  }

  async _call(domain, service, entityId) {
    if (!entityId || !this._hass) return;
    try {
      await this._hass.callService(domain, service, {
        entity_id: entityId,
      });
    } catch (error) {
      console.error("BU iPad Charging Glass Card:", error);
    }
  }

  render() {
    if (!this.config || !this._hass) return;

    const c = this.config;
    const states = this._hass.states;
    const batteryEntity = states[c.battery];
    const batteryStateEntity = states[c.battery_state];
    const switchEntity = states[c.switch];
    const automationEntity = states[c.automation];

    const rawBattery = batteryEntity?.state;
    const battery = Number(rawBattery);
    const validBattery =
      rawBattery !== undefined &&
      !["unknown", "unavailable", "none"].includes(rawBattery) &&
      Number.isFinite(battery);

    const level = validBattery
      ? Math.max(0, Math.min(100, battery))
      : 0;

    const min = Number(c.min);
    const max = Number(c.max);
    const plugOn = switchEntity?.state === "on";
    const autoOn = automationEntity?.state === "on";
    const chargeState = (batteryStateEntity?.state || "unknown").toLowerCase();

    const statusLabels = {
      charging: "Wird geladen",
      discharging: "Wird entladen",
      full: "Vollständig geladen",
      "not charging": "Lädt momentan nicht",
      not_charging: "Lädt momentan nicht",
      laden: "Wird geladen",
      entladen: "Wird entladen",
      "nicht geladen": "Lädt momentan nicht",
    };

    const chargeText = statusLabels[chargeState] ||
      (chargeState === "unknown" || chargeState === "unavailable"
        ? "Status nicht verfügbar"
        : batteryStateEntity?.state || "Unbekannt");

    const isCharging = ["charging", "laden"].includes(chargeState);
    const color = !validBattery
      ? "#8993a4"
      : level <= min
        ? "#ff6874"
        : level >= max
          ? "#e8bd68"
          : "#65d9a0";

    const automationText = autoOn ? "Automatik aktiv" : "Manueller Betrieb";
    const plugText = switchEntity
      ? (plugOn ? "Eingeschaltet" : "Ausgeschaltet")
      : "Nicht verfügbar";

    this.shadowRoot.innerHTML = `
      <style>
        :host {
          display: block;
          --bu-ipad-text: var(--primary-text-color, #f7f9fc);
        }
        ha-card {
          overflow: hidden;
          border: 0;
          border-radius: 27px;
          background: transparent;
          box-shadow: none;
        }
        .glass {
          position: relative;
          overflow: hidden;
          padding: 23px;
          color: var(--bu-ipad-text);
          border: 1px solid rgba(255,255,255,.15);
          border-radius: 27px;
          background:
            radial-gradient(ellipse at 90% 0%, rgba(90,160,190,.18), transparent 48%),
            linear-gradient(145deg, rgba(48,55,68,.96), rgba(17,21,30,.98));
          box-shadow: 0 15px 40px rgba(0,0,0,.24), inset 0 1px 0 rgba(255,255,255,.10);
          font-family: var(--paper-font-body1_-_font-family, inherit);
        }
        .header, .row, .scale {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
        }
        .title { font-size: 21px; font-weight: 700; letter-spacing: -.4px; }
        .subtitle { margin-top: 5px; color: #aab4c3; font-size: 10px; letter-spacing: 1.7px; }
        .chip {
          padding: 8px 11px;
          border: 1px solid rgba(255,255,255,.10);
          border-radius: 30px;
          background: rgba(255,255,255,.07);
          color: #bdc5d1;
          font-size: 10px;
          white-space: nowrap;
        }
        .chip.active { color: #79e4ad; background: rgba(67,205,137,.13); border-color: rgba(67,205,137,.25); }
        .main { display: flex; align-items: center; justify-content: space-between; padding: 27px 5px 20px; }
        .percent {
          font-size: clamp(48px, 12vw, 65px);
          line-height: 1;
          font-weight: 750;
          letter-spacing: -3px;
          color: ${color};
          text-shadow: 0 0 25px ${color}35;
          transition: color .6s ease;
        }
        .charge-status { margin-top: 10px; color: #dce2eb; font-size: 14px; }
        .mode { margin-top: 8px; color: #96a2b3; font-size: 11px; }
        .battery { position: relative; width: 66px; height: 99px; margin: 4px 12px 0 10px; flex-shrink: 0; }
        .battery-body {
          position: absolute; inset: 7px 0 0; overflow: hidden;
          border: 2px solid rgba(255,255,255,.78); border-radius: 11px;
          background: rgba(255,255,255,.06);
        }
        .battery-cap { position: absolute; top: 0; left: 22px; width: 22px; height: 7px; border-radius: 4px 4px 0 0; background: rgba(255,255,255,.78); }
        .fill {
          position: absolute; bottom: 0; left: 0; width: 100%; height: ${level}%;
          background: linear-gradient(180deg, ${color}bb, ${color});
          transition: height 1s ease, background .6s ease;
          box-shadow: 0 0 22px ${color}55;
        }
        .battery-value {
          position: absolute; inset: 0; display: grid; place-items: center; z-index: 1;
          font-size: 17px; font-weight: 750; color: #fff; text-shadow: 0 2px 5px #000;
        }
        .bolt {
          position: absolute; z-index: 2; left: 24px; top: 36px;
          font-size: 17px; color: white; opacity: ${isCharging ? "1" : "0"};
          animation: pulse 1.4s ease-in-out infinite;
        }
        @keyframes pulse {
          0%, 100% { opacity: .45; transform: scale(.9); }
          50% { opacity: 1; transform: scale(1.12); }
        }
        .progress { height: 8px; overflow: hidden; border-radius: 20px; background: rgba(255,255,255,.10); }
        .progress-fill {
          height: 100%; width: ${level}%; border-radius: 20px;
          background: linear-gradient(90deg, ${color}99, ${color});
          box-shadow: 0 0 13px ${color}66;
          transition: width 1s ease, background .6s ease;
        }
        .scale { margin-top: 10px; color: #a4afbe; font-size: 10px; letter-spacing: .5px; }
        .divider { height: 1px; margin: 20px 0 13px; background: rgba(255,255,255,.11); }
        .row { padding: 9px 0; color: #bdc6d3; font-size: 13px; }
        .value { color: #edf1f7; text-align: right; }
        .good { color: #76e0aa; }
        .warning { color: #f0c66f; }
        .buttons { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 17px; }
        button {
          min-height: 43px; padding: 10px 8px; border: 1px solid rgba(255,255,255,.13);
          border-radius: 13px; background: rgba(255,255,255,.075); color: #f5f7fb;
          font: inherit; font-size: 11px; cursor: pointer; transition: background .2s, transform .2s;
        }
        button:active { transform: scale(.97); }
        button:focus-visible { outline: 2px solid var(--primary-color, #65d9a0); outline-offset: 3px; }
        .auto-button { border-color: rgba(83,203,145,.28); background: rgba(83,203,145,.13); }
        .power-button { border-color: ${plugOn ? "rgba(255,110,110,.25)" : "rgba(83,203,145,.28)"}; }
        .footer { margin-top: 19px; color: #7f8a9b; font-size: 9px; letter-spacing: 1.6px; text-align: center; }
        @media (max-width: 380px) {
          .glass { padding: 18px; }
          .title { font-size: 18px; }
          .chip { font-size: 9px; padding: 7px 8px; }
          .buttons { grid-template-columns: 1fr; }
        }
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after { animation: none !important; transition: none !important; }
        }
      </style>

      <ha-card>
        <div class="glass">
          <div class="header">
            <div>
              <div class="title">${this._escape(c.name)}</div>
              <div class="subtitle">BU GLASS · CHARGING CONTROL</div>
            </div>
            <div class="chip ${autoOn ? "active" : ""}">
              ${autoOn ? "AUTOMATIK EIN" : "AUTOMATIK AUS"}
            </div>
          </div>

          <div class="main">
            <div>
              <div class="percent">${validBattery ? `${level}%` : "–"}</div>
              <div class="charge-status">${this._escape(chargeText)}</div>
              <div class="mode">${this._escape(automationText)}</div>
            </div>
            <div class="battery" aria-label="Akkustand ${validBattery ? level : "unbekannt"} Prozent">
              <div class="battery-cap"></div>
              <div class="battery-body">
                <div class="fill"></div>
                <div class="battery-value">${validBattery ? level : "–"}</div>
                <div class="bolt">ϟ</div>
              </div>
            </div>
          </div>

          <div class="progress"><div class="progress-fill"></div></div>
          <div class="scale">
            <span>START · ${min}%</span>
            <span>STOP · ${max}%</span>
          </div>

          <div class="divider"></div>
          <div class="row">
            <span>Akku</span>
            <span class="value">${validBattery ? `${level}%` : "Nicht verfügbar"}</span>
          </div>
          <div class="row">
            <span>Stromversorgung · Shelly</span>
            <span class="value ${plugOn ? "good" : ""}">${this._escape(plugText)}</span>
          </div>
          <div class="row">
            <span>Ladeautomatik</span>
            <span class="value ${autoOn ? "good" : "warning"}">${autoOn ? "Aktiv" : "Inaktiv"}</span>
          </div>

          <div class="buttons">
            <button class="auto-button" type="button">
              ${autoOn ? "Automatik ausschalten" : "Automatik einschalten"}
            </button>
            <button class="power-button" type="button">
              ${plugOn ? "Ladegerät ausschalten" : "Ladegerät einschalten"}
            </button>
          </div>
          <div class="footer">BU IPAD CHARGING GLASS · V1.0.0</div>
        </div>
      </ha-card>
    `;

    this.shadowRoot.querySelector(".auto-button")
      ?.addEventListener("click", () =>
        this._call("input_boolean", autoOn ? "turn_off" : "turn_on", c.automation)
      );

    this.shadowRoot.querySelector(".power-button")
      ?.addEventListener("click", () =>
        this._call("switch", plugOn ? "turn_off" : "turn_on", c.switch)
      );
  }
}

customElements.define("bu-ipad-charging-glass-card", BUiPadChargingGlassCard);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "bu-ipad-charging-glass-card",
  name: "BU iPad Charging Glass Card",
  description: "Glass-style battery and charging control card for Home Assistant.",
  preview: false,
});
