/*!
 * Clock: 10 clock designs in one small script.
 * https://github.com/khmahfuzhasan/clock
 * MIT License
 */
(function (global) {
  'use strict';

  const THEMES = {
    classic:  { type: 'analog', ticks: 60, numbers: 'arabic', readout: 'time' },
    midnight: { type: 'analog', ticks: 60, numbers: 'roman', readout: 'date' },
    minimal:  { type: 'analog', ticks: 4, numbers: 'none' },
    neon:     { type: 'analog', ticks: 60, numbers: 'quarters' },
    bauhaus:  { type: 'analog', ticks: 0, numbers: 'quarters' },
    glass:    { type: 'analog', ticks: 12, numbers: 'none' },
    digital:  { type: 'digital' },
    rings:    { type: 'rings' },
    binary:   { type: 'binary', defaults: { hour12: false } },
    words:    { type: 'words' }
  };

  const DEFAULTS = {
    theme: 'classic',
    size: 300,
    hour12: true,
    showSeconds: true,
    showDate: true,
    timeZone: null,
    label: ''
  };

  const ROMAN = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  const HOUR_WORDS = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
  const MINUTE_WORDS = { 5: 'five', 10: 'ten', 15: 'quarter', 20: 'twenty', 25: 'twenty-five', 30: 'half' };

  /* ---------- helpers ---------- */

  function el(tag, className, parent) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (parent) parent.appendChild(node);
    return node;
  }

  const pad = (n) => String(n).padStart(2, '0');

  const formatters = {};
  function getTime(timeZone) {
    const date = new Date();
    if (!timeZone) {
      return { h: date.getHours(), m: date.getMinutes(), s: date.getSeconds(), date };
    }
    if (!formatters[timeZone]) {
      formatters[timeZone] = new Intl.DateTimeFormat('en-US', {
        timeZone, hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric'
      });
    }
    const p = {};
    formatters[timeZone].formatToParts(date).forEach((x) => { p[x.type] = x.value; });
    return { h: Number(p.hour) % 24, m: Number(p.minute), s: Number(p.second), date };
  }

  function timeText(t, o, withSeconds) {
    const h = o.hour12 ? (t.h % 12 || 12) : t.h;
    let text = (o.hour12 ? h : pad(h)) + ':' + pad(t.m);
    if (withSeconds) text += ':' + pad(t.s);
    if (o.hour12) text += ' ' + (t.h < 12 ? 'AM' : 'PM');
    return text;
  }

  function dateText(t, o) {
    return t.date.toLocaleDateString(undefined, {
      weekday: 'short', day: 'numeric', month: 'short', timeZone: o.timeZone || undefined
    });
  }

  function timeInWords(h, m) {
    let rounded = Math.round(m / 5) * 5;
    let hour = h;
    if (rounded === 60) { rounded = 0; hour += 1; }
    if (rounded > 30) hour += 1;
    const name = HOUR_WORDS[hour % 12];
    if (rounded === 0) return name + " o'clock";
    if (rounded <= 30) return MINUTE_WORDS[rounded] + ' past ' + name;
    return MINUTE_WORDS[60 - rounded] + ' to ' + name;
  }

  /* ---------- renderers, one per clock type ---------- */

  const RENDERERS = {
    analog: {
      build(c) {
        const t = c.theme;
        const face = el('div', 'clk-face', c.el);
        for (let i = 0; i < t.ticks; i++) {
          const major = ((i * 60) / t.ticks) % 5 === 0;
          const tick = el('div', 'clk-tick' + (major ? ' clk-tick--major' : ''), face);
          tick.style.setProperty('--a', (i * 360) / t.ticks);
        }
        if (t.numbers !== 'none') {
          for (let i = 0; i < 12; i++) {
            if (t.numbers === 'quarters' && i % 3) continue;
            const num = el('div', 'clk-num', face);
            num.style.setProperty('--a', i * 30);
            el('span', '', num).textContent = t.numbers === 'roman' ? ROMAN[i] : (i || 12);
          }
        }
        c.parts.readout = t.readout ? el('div', 'clk-readout', face) : null;
        c.parts.hour = el('div', 'clk-hand clk-hand--hour', face);
        c.parts.minute = el('div', 'clk-hand clk-hand--minute', face);
        c.parts.second = c.o.showSeconds ? el('div', 'clk-hand clk-hand--second', face) : null;
        el('div', 'clk-cap', face);
      },
      update(c, t) {
        const s = t.s / 60;
        const m = (t.m + s) / 60;
        const h = ((t.h % 12) + m) / 12;
        c.parts.hour.style.setProperty('--rot', h * 360);
        c.parts.minute.style.setProperty('--rot', m * 360);
        if (c.parts.second) c.parts.second.style.setProperty('--rot', s * 360);
        if (c.parts.readout) {
          c.parts.readout.textContent = c.theme.readout === 'time'
            ? timeText(t, c.o, c.o.showSeconds)
            : (c.o.showDate ? dateText(t, c.o) : '');
        }
      }
    },

    digital: {
      build(c) {
        const box = el('div', 'clk-digital', c.el);
        const line = el('div', 'clk-digital-time', box);
        c.parts.hh = el('span', '', line);
        el('span', 'clk-colon', line).textContent = ':';
        c.parts.mm = el('span', '', line);
        c.parts.ss = c.o.showSeconds ? el('span', 'clk-digital-sec', line) : null;
        c.parts.ampm = c.o.hour12 ? el('span', 'clk-digital-ampm', line) : null;
        c.parts.date = c.o.showDate ? el('div', 'clk-digital-date', box) : null;
      },
      update(c, t) {
        const h = c.o.hour12 ? (t.h % 12 || 12) : t.h;
        c.parts.hh.textContent = pad(h);
        c.parts.mm.textContent = pad(t.m);
        if (c.parts.ss) c.parts.ss.textContent = ':' + pad(t.s);
        if (c.parts.ampm) c.parts.ampm.textContent = t.h < 12 ? 'AM' : 'PM';
        if (c.parts.date) c.parts.date.textContent = dateText(t, c.o);
        c.el.classList.toggle('clk-blink', t.s % 2 === 1);
      }
    },

    rings: {
      build(c) {
        const box = el('div', 'clk-rings', c.el);
        const rings = [['h', 88], ['m', 70]];
        if (c.o.showSeconds) rings.push(['s', 52]);
        let svg = '<svg viewBox="0 0 200 200" aria-hidden="true">';
        rings.forEach(([k, r]) => {
          const len = 2 * Math.PI * r;
          svg += '<circle class="clk-ring-track clk-ring--' + k + '" cx="100" cy="100" r="' + r + '"/>' +
            '<circle class="clk-ring clk-ring--' + k + '" data-ring="' + k + '" cx="100" cy="100" r="' + r +
            '" stroke-dasharray="' + len + '" stroke-dashoffset="' + len + '" transform="rotate(-90 100 100)"/>';
        });
        box.innerHTML = svg + '</svg>';
        c.parts.rings = {};
        box.querySelectorAll('[data-ring]').forEach((node) => {
          c.parts.rings[node.dataset.ring] = { node, len: Number(node.getAttribute('stroke-dasharray')) };
        });
        const center = el('div', 'clk-rings-center', box);
        c.parts.time = el('div', 'clk-rings-time', center);
        c.parts.sub = el('div', 'clk-rings-sub', center);
      },
      update(c, t) {
        const progress = {
          h: ((t.h % 12) + t.m / 60) / 12,
          m: (t.m + t.s / 60) / 60,
          s: t.s / 60
        };
        Object.keys(c.parts.rings).forEach((k) => {
          const ring = c.parts.rings[k];
          ring.node.setAttribute('stroke-dashoffset', ring.len * (1 - progress[k]));
        });
        const h = c.o.hour12 ? (t.h % 12 || 12) : pad(t.h);
        c.parts.time.textContent = h + ':' + pad(t.m);
        const sub = [];
        if (c.o.hour12) sub.push(t.h < 12 ? 'AM' : 'PM');
        if (c.o.showDate) sub.push(dateText(t, c.o));
        c.parts.sub.textContent = sub.join(' · ');
      }
    },

    binary: {
      build(c) {
        const box = el('div', 'clk-binary', c.el);
        const legend = el('div', 'clk-bin-col clk-bin-legend', box);
        [8, 4, 2, 1].forEach((v) => { el('div', 'clk-bin-key', legend).textContent = v; });
        el('div', 'clk-bin-digit', legend).innerHTML = '&nbsp;';

        const max = [c.o.hour12 ? 1 : 2, 9, 5, 9, 5, 9];
        const count = c.o.showSeconds ? 6 : 4;
        c.parts.cols = [];
        for (let i = 0; i < count; i++) {
          const col = el('div', 'clk-bin-col' + (i && i % 2 === 0 ? ' clk-bin-col--gap' : ''), box);
          const bits = [8, 4, 2, 1].map((v) => {
            const bit = el('div', 'clk-bit' + (v > max[i] ? ' is-hidden' : ''), col);
            return { v, bit };
          });
          const digit = el('div', 'clk-bin-digit', col);
          c.parts.cols.push({ bits, digit });
        }
      },
      update(c, t) {
        const h = c.o.hour12 ? (t.h % 12 || 12) : t.h;
        const digits = (pad(h) + pad(t.m) + pad(t.s)).split('').map(Number);
        c.parts.cols.forEach((col, i) => {
          col.digit.textContent = digits[i];
          col.bits.forEach(({ v, bit }) => bit.classList.toggle('is-on', (digits[i] & v) !== 0));
        });
      }
    },

    words: {
      build(c) {
        const box = el('div', 'clk-words', c.el);
        const text = el('p', 'clk-words-text', box);
        c.parts.lead = el('span', 'clk-words-lead', text);
        c.parts.main = el('span', 'clk-words-main', text);
        c.parts.exact = el('p', 'clk-words-exact', box);
      },
      update(c, t) {
        const exact = t.m % 5 === 0;
        c.parts.lead.textContent = exact ? "It's exactly" : "It's about";
        c.parts.main.textContent = timeInWords(t.h, t.m);
        c.parts.exact.textContent = timeText(t, c.o, false) + (c.o.showDate ? ' · ' + dateText(t, c.o) : '');
      }
    }
  };

  /* ---------- one shared timer for every clock on the page ---------- */

  const clocks = new Set();
  let timer = null;

  function tick() {
    clocks.forEach((c) => c.update());
    timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 10);
  }

  function startTimer() {
    if (!timer) timer = setTimeout(tick, 1000 - (Date.now() % 1000) + 10);
  }

  function stopTimerIfIdle() {
    if (!clocks.size && timer) { clearTimeout(timer); timer = null; }
  }

  /* ---------- public class ---------- */

  class Clock {
    /**
     * @param {string|Element} target  CSS selector or element to draw the clock in.
     * @param {object} options  { theme, size, hour12, showSeconds, showDate, timeZone, label }
     */
    constructor(target, options) {
      const node = typeof target === 'string' ? document.querySelector(target) : target;
      if (!node) throw new Error('Clock: element not found: ' + target);
      if (node.__clock) node.__clock.destroy();

      const opts = Object.assign({}, options);
      if (!THEMES[opts.theme]) {
        if (opts.theme) console.warn('Clock: unknown theme "' + opts.theme + '", using "classic".');
        opts.theme = 'classic';
      }
      if (opts.timeZone) {
        try { getTime(opts.timeZone); } catch (e) {
          console.warn('Clock: unknown time zone "' + opts.timeZone + '", using local time.');
          opts.timeZone = null;
        }
      }

      this.el = node;
      this.theme = THEMES[opts.theme];
      this.o = Object.assign({}, DEFAULTS, this.theme.defaults, opts);
      this.parts = {};
      this.renderer = RENDERERS[this.theme.type];

      node.__clock = this;
      node.textContent = '';
      node.classList.add('clk', 'clk--' + this.o.theme);
      node.style.setProperty('--size', this.o.size);
      node.setAttribute('role', 'img');

      this.renderer.build(this);
      if (this.o.label) el('div', 'clk-label', node).textContent = this.o.label;

      this.update();
      clocks.add(this);
      startTimer();
    }

    update() {
      const t = getTime(this.o.timeZone);
      this.renderer.update(this, t);
      const label = (this.o.label ? this.o.label + ': ' : '') + timeText(t, this.o, false);
      if (label !== this._aria) {
        this._aria = label;
        this.el.setAttribute('aria-label', label);
      }
    }

    destroy() {
      clocks.delete(this);
      stopTimerIfIdle();
      this.el.textContent = '';
      this.el.classList.remove('clk', 'clk--' + this.o.theme, 'clk-blink');
      this.el.removeAttribute('role');
      this.el.removeAttribute('aria-label');
      this.el.style.removeProperty('--size');
      delete this.el.__clock;
    }

    /** Starts a clock in every element with a data-clock attribute. */
    static initAll(root) {
      (root || document).querySelectorAll('[data-clock]').forEach((node) => {
        if (node.__clock) return;
        const d = node.dataset;
        const opts = { theme: d.clock };
        if (d.size) opts.size = Number(d.size);
        if (d.timeZone) opts.timeZone = d.timeZone;
        if (d.label) opts.label = d.label;
        if (d.hour12) opts.hour12 = d.hour12 !== 'false';
        if (d.seconds) opts.showSeconds = d.seconds !== 'false';
        if (d.date) opts.showDate = d.date !== 'false';
        new Clock(node, opts);
      });
    }
  }

  Clock.themes = Object.keys(THEMES);

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = Clock;
  } else {
    global.Clock = Clock;
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => Clock.initAll());
    } else {
      Clock.initAll();
    }
  }
})(typeof window !== 'undefined' ? window : this);
