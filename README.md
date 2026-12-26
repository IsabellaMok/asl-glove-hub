## Set up once 

1. Install [Node.js](https://nodejs.org) 22.9 or newer, [Mosquitto](https://mosquitto.org/download/) and [Git](https://git-scm.com).
2. Download the project, using the repo's own link:
   ```
   git clone <repo link>
   cd <repo folder>
   npm install
   ```
   `npm install` adds Node-RED and the dashboard. Nothing needs importing by hand.
3. Open the firewall (Windows, PowerShell as administrator):
   ```
   New-NetFirewallRule -DisplayName "ASL MQTT" -Direction Inbound -Protocol TCP -LocalPort 1883 -Action Allow
   New-NetFirewallRule -DisplayName "ASL dashboard" -Direction Inbound -Protocol TCP -LocalPort 1880 -Action Allow
   ```

## Start every time

1. Turn on the 2.4 GHz hotspot and connect the laptop and both ESP8266s to it.
2. Start Mosquitto.
   - Windows: double-click `start-broker.bat`.
   - Mac or Linux: `mosquitto -c mosquitto.conf -v`
   - "Address already in use" means Mosquitto already runs as a service. On Windows, run `net stop mosquitto` as administrator and start again.
3. In a second terminal, in this folder: `npm start`
4. Open the dashboard: <http://localhost:1880/dashboard>. Press **Turn on voice** after every page reload.

The flow editor is at <http://localhost:1880>. Phones use `http://<laptop IP>:1880/dashboard`.

**Broker IP for the ESP8266 sketches and the model service:** run `ipconfig` and use the IPv4 address of the hotspot connection. Write it here: `____________`

## Test without hardware

1. On the dashboard, press the flask icon in the side menu.
2. Turn on **Fake room node**.
3. Press `hello`, `f`, `yes`, less than 3 s apart, then press the home icon. The fan is on.
4. Press a **Make a sound** button, then `goodbye` (snooze) or `thankyou` (dismiss).

Turn **Fake room node** off before connecting the real one. A yellow label at the top shows while it is on.

From a terminal (on Windows, first run `cd "C:\Program Files\mosquitto"`):

```
mosquitto_sub -h localhost -t "#" -v
mosquitto_pub -h localhost -t glove/sign -m hello
```

## Commands

| Signs | Result |
|---|---|
| hello, f, yes / no | Fan on / off |
| hello, l, yes / no | Light on / off |
| please | Sound alerts on |
| goodbye | Snooze the alert for 15 s. Sign it again for 20 s, then 30 s |
| thankyou | Dismiss the alert |

- Each sign must come within 3 s of the one before.
- A held sign counts once. To repeat a sign, pause for 1.5 s.
- `goodbye` and `thankyou` only work when there is an alert. They do not need `hello`.
- To change the times, edit the first lines of the **Command logic** node.

## MQTT topics and payloads

Topics are from the team contract. Payloads are plain text, lower case.

| Topic | From | Payload |
|---|---|---|
| glove/sign | Model service | `hello` `f` `l` `yes` `no` `please` `goodbye` `thankyou` |
| glove/power | Glove ESP | `active` or `standby` |
| glove/level | Glove ESP | `1` `2` `3` |
| glove/snooze | Node-RED | see below |
| room/sound | Room ESP | `1` `2` `3` |
| room/fan/set, room/light/set | Node-RED | `on` or `off` |
| room/fan/state, room/light/state | Room ESP | `on` or `off`, sent after every change |
| glove/raw | Glove ESP | Not used by this flow (model service only) |

`glove/snooze` payloads and what the glove ESP must do:

| Payload | Glove ESP |
|---|---|
| `snooze` | Stop the motor. Ignore `room/sound` until `resume` or `dismiss` |
| `resume` | Snooze is over. Buzz again |
| `dismiss` | Stop the motor. Buzz on the next `room/sound` |
| `off` / `on` | Ignore / obey `room/sound` |

Publish the two state topics, `glove/power` and `glove/level` as **retained**, so the dashboard is right after a restart. Never retain `glove/sign` or `room/sound`.

The room node should compare the sound with the level from `glove/level` before it publishes. Node-RED accepts every `room/sound` message.

## Change the dashboard

The whole page is one node, **Dashboard page**, on the ASL hub tab. Colours are at the top of its `<style>` part (`--lav`, `--mint`, `--peach` and so on). The font is in `public/`, so the page works without internet. The sign counts and the recent list start again when Node-RED restarts.

## Change the flow

Edit in Node-RED, press **Deploy**, then:

```
git add flows.json
git commit -m "Describe the change"
git push
```

Only one person should edit `flows.json` at a time.

## Security

There is no password on Mosquitto or on the Node-RED editor, so anyone on the same network can control the system. Use our own hotspot only.
