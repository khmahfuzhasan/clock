# Clock

10 clock designs in one small script. No libraries and no build step: add one line of HTML and pick a design by name.

![All 10 clock designs](screenshot.png)

Open `index.html` in a browser to see every design running live.

## The 10 designs

| # | Name | What it looks like |
|---|------|--------------------|
| 1 | `classic` | A wall clock with numbers, minute marks, a red second hand and the time written under the centre. |
| 2 | `midnight` | Navy face, gold Roman numerals and today's date. Made for elegant, dark pages. |
| 3 | `minimal` | Just four marks, thin hands and an orange second hand. Quiet enough for any layout. |
| 4 | `neon` | Glowing cyan, pink and yellow lines on black, like a neon sign. |
| 5 | `bauhaus` | Bold blue, red and yellow hands with big 12, 3, 6 and 9. Simple shapes, strong colours. |
| 6 | `glass` | A frosted glass face with white hands. Put it on a colourful or photo background. |
| 7 | `digital` | Green LED-style numbers with a blinking colon, AM/PM and the date. |
| 8 | `rings` | Three rings fill up as time passes: outer for hours, middle for minutes, inner for seconds. |
| 9 | `binary` | Each column is one digit of the time. Add up the lit dots (8, 4, 2, 1) to read it. |
| 10 | `words` | Tells the time in plain English, like "quarter past ten", with the exact time below. |

## How to use

### 1. Add the two files

Copy `clock.css` and `clock.js` into your site, then link them in your page's `<head>`:

```html
<link rel="stylesheet" href="clock.css">
<script src="clock.js" defer></script>
```

### 2. Place a clock

Put this where you want the clock, and change `neon` to the name of any design above:

```html
<div data-clock="neon"></div>
```

That's it. You can place as many clocks on one page as you like.

### 3. Change it with options (optional)

```html
<div data-clock="minimal"
     data-size="200"
     data-time-zone="Asia/Dhaka"
     data-label="Dhaka"></div>
```

| HTML attribute | JavaScript option | Default | What it does |
|---|---|---|---|
| `data-clock` | `theme` | `classic` | Design name from the table above. |
| `data-size` | `size` | `300` | Size in pixels. Analog clocks are this wide; the others scale to match. |
| `data-time-zone` | `timeZone` | visitor's time | Show another place's time, e.g. `Europe/London`. [List of time zones](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones). |
| `data-label` | `label` | none | Text under the clock, such as a city name. |
| `data-hour12` | `hour12` | `true` | `false` shows 24-hour time. Binary is 24-hour by default. |
| `data-seconds` | `showSeconds` | `true` | `false` hides the seconds. |
| `data-date` | `showDate` | `true` | `false` hides the date (Midnight, Digital, Rings, Words). |

### Or create clocks with JavaScript

```html
<div id="my-clock"></div>

<script>
  const clock = new Clock('#my-clock', { theme: 'rings', size: 250, hour12: false });

  clock.destroy();   // remove it
  Clock.themes;      // list of all design names
  Clock.initAll();   // start any data-clock elements added to the page later
</script>
```

### Example: a world clock

```html
<div data-clock="minimal" data-size="150" data-time-zone="Asia/Dhaka" data-label="Dhaka"></div>
<div data-clock="minimal" data-size="150" data-time-zone="Europe/London" data-label="London"></div>
<div data-clock="minimal" data-size="150" data-time-zone="America/New_York" data-label="New York"></div>
```

## Use it in WordPress

1. Upload `clock.css` and `clock.js` to your theme folder, or to **Media**.
2. Add the two lines from step 1 to your header, using a plugin such as WPCode.
3. In any page, add a **Custom HTML** block (or Elementor's **HTML** widget) with `<div data-clock="neon"></div>`.

## Files

| File | Needed on your site? | |
|---|---|---|
| `clock.js` | Yes | Draws and updates the clocks. |
| `clock.css` | Yes | The look of all 10 designs. |
| `index.html`, `demo.css` | No | The demo page. |

Works in all modern browsers. One shared timer updates every clock on the page once a second.

## License

MIT. See [LICENSE](LICENSE).
