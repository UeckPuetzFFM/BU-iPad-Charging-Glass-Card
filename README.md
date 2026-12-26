# BU iPad Charging Glass Card

A glass-style Lovelace custom card for monitoring an iPad battery and controlling its charging power through a Home Assistant switch.

## Features

- Animated battery fill and charging indicator
- Color changes based on configurable minimum and maximum levels
- Displays iPad battery state, charging switch state and automation state
- Toggle the charging automation (`input_boolean`)
- Manually switch the charger on or off
- Responsive layout and reduced-motion support
- No external JavaScript dependencies

## Important behavior

The card is a **control and display interface**. It does not implement the charging automation itself. Create a Home Assistant automation that switches the charger on at the lower threshold and off at the upper threshold.

The manual charger button directly controls the configured switch. If the automation remains enabled, a later battery threshold event can change the switch again.

iPadOS may delay background battery sensor updates. Do not rely on the card or automation as a safety-critical battery protection system. Apple's built-in charge limit, where available, should be configured separately.

## Installation

### Manual

1. Copy `dist/bu-ipad-charging-glass-card.js` to `/config/www/`.
2. Add this resource under **Settings → Dashboards → Resources**:

   ```yaml
   url: /local/bu-ipad-charging-glass-card.js
   type: module
   ```

3. Add the card to a dashboard using the example below.
4. Refresh the browser cache if the card does not appear immediately.

### HACS

This repository includes `hacs.json` for a dashboard plugin repository. Add the repository as a custom repository in HACS, category **Dashboard**, then install the plugin and add the resource if HACS does not do so automatically.

## Lovelace configuration

```yaml
type: custom:bu-ipad-charging-glass-card
name: iPad Air 13
battery: sensor.ipad_13_von_bernd_battery_level
battery_state: sensor.ipad_13_von_bernd_battery_state
switch: switch.wohnzimmer_ipad_air_controll_1
automation: input_boolean.ipad_ladeautomatik
min: 20
max: 80
```

## Configuration options

| Option | Required | Default | Description |
|---|---:|---|---|
| `name` | No | `iPad Air 13` | Card title |
| `battery` | Yes | — | Battery percentage sensor |
| `battery_state` | No | — | Battery state sensor (e.g. Charging, Discharging, Full) |
| `switch` | Yes | — | Switch controlling the charger's power |
| `automation` | Yes | — | Input boolean enabling/disabling the charging automation |
| `min` | No | `20` | Lower threshold shown on the card |
| `max` | No | `80` | Upper threshold shown on the card |

## Home Assistant helper

Create an input boolean helper:

- Name: `iPad Ladeautomatik`
- Entity ID: `input_boolean.ipad_ladeautomatik`

The configured automation must check that this helper is `on` before changing the charger switch.

## Version

Current version: `1.0.0`
