/**
 * Nixie clock bundle, Client half: replaces the generic `beijing_time` tool row
 * with a live Nixie-tube clock, and docks a compact clock under the composer.
 * @module @local/nixie-clock
 */
window.__ModuleLoader__.load({
  id: '@local/nixie-clock',
  factory(require) {
    const React = require('react');
    const h = React.createElement;

    /** Beijing keeps China Standard Time all year (no daylight saving). */
    const TZ = 'Asia/Shanghai';

    /** The Host render always opens with this line; everything else is detail. */
    const ANCHOR = /北京时间\s+(\d{4})-(\d{2})-(\d{2})\s+(\d{2}):(\d{2}):(\d{2})/;

    const TIME_FMT = new Intl.DateTimeFormat('en-GB', {
      timeZone: TZ, hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit',
    });
    const DATE_FMT = new Intl.DateTimeFormat('en-CA', {
      timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit',
    });
    const WEEKDAY_FMT = new Intl.DateTimeFormat('zh-CN', { timeZone: TZ, weekday: 'long' });

    /**
     * Read one formatter's parts into a flat record.
     * @param format - Intl formatter.
     * @param date - instant to format.
     * @returns part type to string.
     */
    function partsOf(format, date) {
      const out = {};
      for (const part of format.formatToParts(date)) out[part.type] = part.value;
      return out;
    }

    /**
     * Beijing date, clock and weekday for one instant.
     * @param ms - epoch milliseconds.
     * @returns the display pieces.
     */
    function clockOf(ms) {
      const date = new Date(ms);
      const time = partsOf(TIME_FMT, date);
      const day = partsOf(DATE_FMT, date);
      return {
        date: day.year + '-' + day.month + '-' + day.day,
        monthDay: day.month + '.' + day.day,
        time: time.hour + ':' + time.minute + ':' + time.second,
        digits: time.hour + time.minute + time.second,
        weekday: WEEKDAY_FMT.format(date),
      };
    }

    /**
     * Re-render once a second while mounted.
     * @param active - whether the ticker should run.
     * @returns the current epoch milliseconds.
     */
    function useNow(active) {
      const [now, setNow] = React.useState(() => Date.now());
      React.useEffect(() => {
        if (!active) return undefined;
        const timer = setInterval(() => setNow(Date.now()), 1000);
        return () => clearInterval(timer);
      }, [active]);
      return now;
    }

    const CARD = { display: 'inline-block', maxWidth: '100%', marginTop: 6 };
    const DEVICE = {
      display: 'inline-flex',
      flexDirection: 'column',
      gap: 9,
      maxWidth: '100%',
      boxSizing: 'border-box',
      padding: '12px 18px 10px',
      borderRadius: 16,
      background:
        'radial-gradient(120% 95% at 50% 118%, rgba(110,44,12,0.5), transparent 62%),'
        + 'linear-gradient(180deg, #1a0f0a, #070302)',
      border: '1px solid rgba(255,130,50,0.26)',
      boxShadow: 'inset 0 1px 0 rgba(255,190,140,0.10), 0 2px 12px rgba(0,0,0,0.42)',
    };
    const HEADER = { display: 'flex', alignItems: 'center', gap: 6 };
    const CAPTION = {
      fontSize: 10,
      letterSpacing: '0.22em',
      color: 'rgba(255,186,130,0.62)',
      fontFamily: '"SF Mono", "Cascadia Mono", Consolas, monospace',
    };
    const CHIP = {
      fontSize: 10,
      lineHeight: '15px',
      padding: '0 6px',
      borderRadius: 999,
      border: '1px solid rgba(255,140,50,0.36)',
      color: 'rgba(255,184,126,0.72)',
      fontFamily: '"SF Mono", "Cascadia Mono", Consolas, monospace',
    };
    const TUBE_ROW = { display: 'flex', alignItems: 'center', gap: 4, maxWidth: '100%' };
    const FOOTER = {
      display: 'flex',
      alignItems: 'center',
      gap: 6,
      fontSize: 10.5,
      letterSpacing: '0.08em',
      color: 'rgba(255,176,120,0.5)',
      fontFamily: '"SF Mono", "Cascadia Mono", Consolas, monospace',
    };
    const NOTE = {
      fontSize: 11.5,
      lineHeight: '18px',
      color: 'rgba(255,178,120,0.7)',
      fontFamily: '"SF Mono", "Cascadia Mono", Consolas, monospace',
    };

    /**
     * Glass envelope style; the dome and specular highlights are separate layers.
     * @param compact - dock-sized variant.
     * @returns the tube container style.
     */
    function tubeStyle(compact) {
      const width = compact ? 20 : 36;
      const height = compact ? 30 : 58;
      return {
        position: 'relative',
        width,
        height,
        flexShrink: 0,
        overflow: 'hidden',
        borderRadius: compact ? 8 : '18px 18px 12px 12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, #29150d 0%, #140804 55%, #080302 100%)',
        border: '1px solid rgba(255,120,40,0.30)',
        boxShadow:
          'inset 0 1px 0 rgba(255,200,150,0.16),'
          + ' inset 0 -14px 20px rgba(0,0,0,0.6),'
          + ' 0 0 6px rgba(255,90,10,0.10),'
          + ' 0 1px 3px rgba(0,0,0,0.35)',
      };
    }

    const DOME = {
      position: 'absolute',
      top: 1,
      left: 5,
      right: 5,
      height: 10,
      borderRadius: '50%',
      background: 'linear-gradient(180deg, rgba(255,215,170,0.30), rgba(255,150,90,0.02))',
      filter: 'blur(0.6px)',
      pointerEvents: 'none',
    };
    const SPECULAR = {
      position: 'absolute',
      left: 5,
      top: 7,
      bottom: 10,
      width: 6,
      borderRadius: 999,
      background: 'linear-gradient(180deg, rgba(255,238,214,0.34), rgba(255,200,160,0.03))',
      filter: 'blur(1.4px)',
      pointerEvents: 'none',
    };
    const MESH = {
      position: 'absolute',
      inset: 0,
      backgroundImage:
        'repeating-linear-gradient(0deg, rgba(255,255,255,0.05) 0 1px, transparent 1px 4px),'
        + 'repeating-linear-gradient(90deg, rgba(255,255,255,0.035) 0 1px, transparent 1px 4px)',
      pointerEvents: 'none',
    };

    /**
     * Digit style: wire-drawn glyphs, the way a Nixie cathode reads.
     * @param compact - dock-sized variant.
     * @returns the digit style.
     */
    function digitStyle(compact) {
      return {
        position: 'relative',
        zIndex: 1,
        fontFamily: '"Times New Roman", "Bodoni MT", Didot, Georgia, serif',
        fontSize: compact ? 15 : 30,
        fontWeight: 600,
        lineHeight: 1,
        fontVariantNumeric: 'lining-nums tabular-nums',
        color: 'transparent',
        WebkitTextStroke: compact ? '0.9px #ffb452' : '1.45px #ffb452',
        textShadow:
          '0 0 4px rgba(255,178,92,0.85), 0 0 11px rgba(255,116,16,0.92),'
          + ' 0 0 22px rgba(255,56,0,0.6)',
      };
    }

    /**
     * Blurred twin behind the wire glyph, giving the glass its halo.
     * @param compact - dock-sized variant.
     * @returns the bloom style.
     */
    function bloomStyle(compact) {
      return {
        position: 'absolute',
        zIndex: 0,
        fontFamily: '"Times New Roman", "Bodoni MT", Didot, Georgia, serif',
        fontSize: compact ? 15 : 30,
        fontWeight: 600,
        lineHeight: 1,
        fontVariantNumeric: 'lining-nums tabular-nums',
        color: '#ff6a00',
        filter: 'blur(5px)',
        opacity: 0.9,
        pointerEvents: 'none',
      };
    }

    /**
     * Warm halo filling the tube around the digit.
     * @param compact - dock-sized variant.
     * @returns the halo style.
     */
    function haloStyle(compact) {
      return {
        position: 'absolute',
        inset: compact ? 1 : 2,
        borderRadius: compact ? 7 : '16px 16px 10px 10px',
        background:
          'radial-gradient(60% 55% at 50% 52%, rgba(255,74,0,0.26), rgba(255,44,0,0.08) 55%, transparent 76%)',
        pointerEvents: 'none',
      };
    }

    /**
     * Two glowing separator dots.
     * @param compact - dock-sized variant.
     * @returns the colon style.
     */
    function colonStyle(compact) {
      return {
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        gap: compact ? 4 : 7,
        padding: '0 1px',
      };
    }

    /**
     * One dot style.
     * @param compact - dock-sized variant.
     * @returns the dot style.
     */
    function dotStyle(compact) {
      const size = compact ? 2.5 : 4;
      return {
        width: size,
        height: size,
        borderRadius: '50%',
        background: '#ffa03c',
        boxShadow: '0 0 5px #ff7a0a, 0 0 12px rgba(255,60,0,0.85)',
      };
    }

    /**
     * Render one glass tube around one glowing digit.
     * @param value - single digit.
     * @param compact - dock-sized variant.
     * @returns the tube element.
     */
    function Tube({ value, compact }) {
      return h('div', { style: tubeStyle(compact) }, [
        h('div', { key: 'halo', style: haloStyle(compact) }),
        h('div', { key: 'mesh', style: MESH }),
        h('div', { key: 'dome', style: DOME }),
        h('div', { key: 'specular', style: SPECULAR }),
        h('span', { key: 'bloom', style: bloomStyle(compact), 'aria-hidden': true }, value),
        h('span', { key: 'digit', style: digitStyle(compact) }, value),
      ]);
    }

    /**
     * Digits plus colons for one `HH:MM:SS` string.
     * @param digits - six characters.
     * @param compact - dock-sized variant.
     * @returns the row children.
     */
    function cellsOf(digits, compact) {
      const cells = [];
      for (const index of [0, 1, 2, 3, 4, 5]) {
        if (index === 2 || index === 4) {
          cells.push(h('div', { key: 'colon' + index, style: colonStyle(compact), 'aria-hidden': true }, [
            h('span', { key: 'a', style: dotStyle(compact) }),
            h('span', { key: 'b', style: dotStyle(compact) }),
          ]));
        }
        cells.push(h(Tube, { key: 'digit' + index, value: digits[index], compact }));
      }
      return cells;
    }

    /**
     * Flatten the text blocks of one tool result.
     * @param block - tool result node.
     * @returns the plain text the Host tool rendered.
     */
    function textOf(block) {
      const content = block && block.content;
      if (!Array.isArray(content)) return '';
      return content
        .filter((part) => part && part.type === 'text' && typeof part.text === 'string')
        .map((part) => part.text)
        .join('\n');
    }

    /**
     * Read the anchored call instant from the result text.
     * @param text - rendered tool result.
     * @returns the call date and clock, or null when absent.
     */
    function parseClock(text) {
      const match = ANCHOR.exec(text);
      if (!match) return null;
      return {
        date: match[1] + '-' + match[2] + '-' + match[3],
        time: match[4] + ':' + match[5] + ':' + match[6],
      };
    }

    /**
     * Caption-only card for states without digits.
     * @param note - message under the caption.
     * @param hint - hover text that explains the state.
     * @returns the card element.
     */
    function NoteCard({ note, hint }) {
      return h('div', { style: CARD }, h('div', { style: DEVICE, title: hint || undefined }, [
        h('div', { key: 'header', style: HEADER }, h('span', { style: CAPTION }, 'BEIJING TIME')),
        h('div', { key: 'note', style: NOTE }, note),
      ]));
    }

    /**
     * Render the live Nixie clock for one `beijing_time` result.
     * @param props - tool call props; only the result block is used.
     * @returns the clock card, a placeholder, or a short fallback.
     */
    function NixieClock({ block }) {
      const settled = Boolean(block && Array.isArray(block.content));
      const called = settled ? parseClock(textOf(block)) : null;
      const now = useNow(called !== null);

      if (block && block.isError) {
        const reason = (block.error && (block.error.reason || block.error.code)) || '未知错误';
        return h(NoteCard, {
          key: 'failed',
          note: '北京时间暂时不可用',
          hint: 'beijing_time 调用失败: ' + reason,
        });
      }
      if (!settled) return h(NoteCard, { key: 'pending', note: '正在读取北京时间…' });
      if (!called) return h(NoteCard, { key: 'missing', note: '北京时间: 结果无法解析' });

      const live = clockOf(now);
      const label = '北京时间 ' + live.date + ' ' + live.time + ' ' + live.weekday;
      return h('div', { style: CARD }, h(
        'div',
        { style: DEVICE, role: 'img', 'aria-label': label, title: label },
        [
          h('div', { key: 'header', style: HEADER }, [
            h('span', { key: 'caption', style: CAPTION }, 'BEIJING TIME'),
            h('span', { key: 'chip', style: CHIP }, 'UTC+8'),
            h('span', { key: 'live', style: CHIP }, '实时'),
          ]),
          h('div', { key: 'tubes', style: TUBE_ROW }, cellsOf(live.digits, false)),
          h('div', { key: 'footer', style: FOOTER }, [
            h('span', { key: 'date' }, live.date),
            h('span', { key: 'dot' }, '·'),
            h('span', { key: 'weekday' }, live.weekday),
            h('span', { key: 'hint' }, '· 调用于 ' + called.date + ' ' + called.time),
          ]),
        ],
      ));
    }

    const DOCK_POS_KEY = 'nixie-clock:dock-pos';
    const MIN_SCALE = 0.55;
    const MAX_SCALE = 2.4;
    const HANDLE_LANE = 40;

    /**
     * Saved free position of the dock clock, if any.
     * @returns the stored position or null.
     */
    function readSavedPos() {
      try {
        const raw = window.localStorage.getItem(DOCK_POS_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (typeof parsed.x !== 'number' || typeof parsed.y !== 'number') return null;
        if (!Number.isFinite(parsed.x) || !Number.isFinite(parsed.y)) return null;
        const maxX = Math.max(4, window.innerWidth - 60);
        const maxY = Math.max(4, window.innerHeight - 40);
        if (parsed.x < 0 || parsed.y < 0 || parsed.x > maxX || parsed.y > maxY) return null;
        const scale = typeof parsed.s === 'number' && Number.isFinite(parsed.s)
          ? clampNum(parsed.s, MIN_SCALE, MAX_SCALE)
          : 1;
        return { x: parsed.x, y: parsed.y, s: scale };
      } catch (error) {
        return null;
      }
    }

    /**
     * Persist (or clear) the free position.
     * @param pos - position to keep, or null to go back to the dock.
     */
    function savePos(pos) {
      try {
        if (pos) window.localStorage.setItem(DOCK_POS_KEY, JSON.stringify(pos));
        else window.localStorage.removeItem(DOCK_POS_KEY);
      } catch (error) {
        // Storage can be unavailable; the clock still moves for this page view.
      }
    }

    /**
     * Clamp a number into a range.
     * @param value - raw value.
     * @param min - lower bound.
     * @param max - upper bound.
     * @returns the clamped value.
     */
    function clampNum(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    const dockStore = {
      pos: readSavedPos(),
      listeners: new Set(),
      apply(pos) {
        this.pos = pos;
        for (const fn of Array.from(this.listeners)) fn(pos);
      },
      reset() {
        this.apply(null);
        savePos(null);
      },
      commit() {
        savePos(this.pos);
      },
      subscribe(fn) {
        this.listeners.add(fn);
        return () => {
          this.listeners.delete(fn);
        };
      },
    };

    /**
     * Follow the shared dock position.
     * @returns the current free position, or null while docked.
     */
    function useDockPos() {
      const [pos, setPos] = React.useState(dockStore.pos);
      React.useEffect(() => {
        const off = dockStore.subscribe(setPos);
        return () => {
          off();
        };
      }, []);
      return pos;
    }

    /**
     * Drag with pointer events bound to the window, so the gesture survives
     * the dock element unmounting once the clock moves to the overlay layer.
     * @param event - pointerdown event.
     * @param rect - element rect when the drag started.
     * @param width - element width.
     * @param height - element height.
     */
    function dragWithWindow(event, rect, width, height) {
      const startX = event.clientX;
      const startY = event.clientY;
      const baseLeft = rect.left;
      const baseTop = rect.top;
      const scale = dockStore.pos ? dockStore.pos.s : 1;
      const move = (moveEvent) => {
        const maxX = Math.max(4, window.innerWidth - width - 4);
        const maxY = Math.max(4, window.innerHeight - height - 4);
        dockStore.apply({
          x: clampNum(baseLeft + (moveEvent.clientX - startX), 4, maxX),
          y: clampNum(baseTop + (moveEvent.clientY - startY), 4, maxY),
          s: scale,
        });
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', stop);
        window.removeEventListener('pointercancel', stop);
        dockStore.commit();
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', stop);
      window.addEventListener('pointercancel', stop);
    }

    /**
     * Resize the floating clock from an edge or corner, keeping the opposite
     * edge anchored so the gesture feels like resizing a window.
     * @param event - pointerdown event on the handle.
     * @param dir - handle direction: one of n, s, e, w, ne, nw, se, sw.
     * @param rect - element rect when the resize started.
     * @param start - starting position and scale.
     */
    function resizeWithWindow(event, dir, rect, start) {
      const startX = event.clientX;
      const startY = event.clientY;
      const move = (moveEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        let kw = 1;
        let kh = 1;
        if (dir.indexOf('e') >= 0) kw = (rect.width + dx) / Math.max(1, rect.width);
        else if (dir.indexOf('w') >= 0) kw = (rect.width - dx) / Math.max(1, rect.width);
        if (dir.indexOf('s') >= 0) kh = (rect.height + dy) / Math.max(1, rect.height);
        else if (dir.indexOf('n') >= 0) kh = (rect.height - dy) / Math.max(1, rect.height);
        const k = dir.length === 1
          ? (kw !== 1 ? kw : kh)
          : (Math.abs(kw - 1) >= Math.abs(kh - 1) ? kw : kh);
        const nextScale = clampNum(start.s * k, MIN_SCALE, MAX_SCALE);
        const ratio = nextScale / start.s;
        const visualW = rect.width * ratio;
        const visualH = rect.height * ratio;
        let x = start.x;
        let y = start.y;
        if (dir.indexOf('w') >= 0) x = start.x + rect.width - visualW;
        if (dir.indexOf('n') >= 0) y = start.y + rect.height - visualH;
        const maxX = Math.max(4, window.innerWidth - visualW - 4);
        const maxY = Math.max(4, window.innerHeight - visualH - 4);
        dockStore.apply({
          x: clampNum(x, 4, maxX),
          y: clampNum(y, 4, maxY),
          s: nextScale,
        });
      };
      const stop = () => {
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', stop);
        window.removeEventListener('pointercancel', stop);
        dockStore.commit();
      };
      window.addEventListener('pointermove', move);
      window.addEventListener('pointerup', stop);
      window.addEventListener('pointercancel', stop);
    }

    /**
     * Clock face shared by the dock and the floating layer.
     * @param live - current clock pieces.
     * @returns the readout element.
     */
    function clockFace(live) {
      const label = '北京时间 ' + live.date + ' ' + live.time;
      return h(
        'span',
        { key: 'readout', role: 'img', 'aria-label': label, style: { display: 'flex', alignItems: 'center', gap: 6 } },
        [
          h('span', {
            key: 'caption',
            style: {
              fontSize: 10,
              letterSpacing: '0.08em',
              color: 'rgba(255,180,124,0.6)',
              fontFamily: '"SF Mono", "Cascadia Mono", Consolas, monospace',
            },
          }, live.monthDay),
          h('div', { key: 'tubes', style: { display: 'flex', alignItems: 'center', gap: 2 } }, cellsOf(live.digits, true)),
        ],
      );
    }

    /**
     * Reset lane on the floating clock. It carries the same dark backdrop as
     * the clock, so the backdrop itself grows out of the clock's right edge
     * and the button wipes in from the left.
     * @param hovered - whether the pointer is on the clock.
     * @returns the reset lane element.
     */
    function resetLane(hovered) {
      return h(
        'div',
        {
          key: 'reset-lane',
          style: {
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: hovered ? 40 : 0,
            overflow: 'hidden',
            background: 'rgba(10,6,4,0.92)',
            borderTop: '1px solid rgba(255,130,50,0.3)',
            borderRight: hovered ? '1px solid rgba(255,130,50,0.3)' : '1px solid transparent',
            borderBottom: '1px solid rgba(255,130,50,0.3)',
            borderRadius: '0 10px 10px 0',
            boxShadow: hovered ? '4px 0 18px rgba(0,0,0,0.5)' : 'none',
            pointerEvents: hovered ? 'auto' : 'none',
            opacity: hovered ? 1 : 0,
            transition: 'width 200ms ease, opacity 160ms ease, border-right-color 200ms ease',
          },
        },
        h('button', {
          type: 'button',
          title: '回到输入框下方',
          'aria-label': '回到输入框下方',
          'aria-hidden': hovered ? undefined : 'true',
          onClick: () => dockStore.reset(),
          onPointerDown: (event) => event.stopPropagation(),
          style: {
            border: 'none',
            background: 'transparent',
            color: 'rgba(255,180,124,0.75)',
            cursor: 'pointer',
            fontSize: 11,
            lineHeight: '14px',
            padding: 0,
            fontFamily: 'inherit',
            whiteSpace: 'nowrap',
            opacity: hovered ? 1 : 0,
            transform: hovered ? 'translateX(0)' : 'translateX(-8px)',
            transition: 'opacity 160ms ease, transform 200ms ease',
          },
        }, '复位'),
      );
    }

    /**
     * Compact ticking clock inside the composer dock. Dragging it hands the
     * clock over to the frame-wide overlay layer.
     * @returns the dock element, or null while the clock floats.
     */
    function DockClock() {
      const now = useNow(true);
      const live = clockOf(now);
      const pos = useDockPos();
      const [dragging, setDragging] = React.useState(false);
      const box = React.useRef(null);

      const startDrag = (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        const node = box.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        setDragging(true);
        dragWithWindow(event, rect, rect.width, rect.height);
        window.addEventListener('pointerup', () => setDragging(false), { once: true });
      };

      if (pos) return null;

      return h(
        'div',
        {
          ref: box,
          style: {
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            padding: '2px 0',
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none',
          },
          role: 'group',
          'aria-label': '北京时间时钟，按住可拖动',
          title: '按住可拖到页面任意位置',
          onPointerDown: startDrag,
        },
        [clockFace(live)],
      );
    }

    const RESIZE_HANDLES = [
      { dir: 'n', style: { top: -3, left: 12, right: 12, height: 6, cursor: 'ns-resize' } },
      { dir: 's', style: { bottom: -3, left: 12, right: 12, height: 6, cursor: 'ns-resize' } },
      { dir: 'e', style: { right: -3, top: 10, bottom: 10, width: 6, cursor: 'ew-resize' } },
      { dir: 'w', style: { left: -3, top: 10, bottom: 10, width: 6, cursor: 'ew-resize' } },
      { dir: 'ne', style: { top: -4, right: -4, width: 12, height: 12, cursor: 'nesw-resize' } },
      { dir: 'nw', style: { top: -4, left: -4, width: 12, height: 12, cursor: 'nwse-resize' } },
      { dir: 'se', style: { bottom: -4, right: -4, width: 14, height: 14, cursor: 'nwse-resize' } },
      { dir: 'sw', style: { bottom: -4, left: -4, width: 12, height: 12, cursor: 'nesw-resize' } },
    ];

    /**
     * Floating variant rendered in `shell.overlay`, outside every scroll
     * container, so it can sit anywhere on the frame and be resized from its
     * edges like a small window.
     * @returns the floating clock, or null while it sits in the dock.
     */
    function FloatingClock() {
      const now = useNow(true);
      const live = clockOf(now);
      const pos = useDockPos();
      const [dragging, setDragging] = React.useState(false);
      const [resizing, setResizing] = React.useState(false);
      const [hovered, setHovered] = React.useState(false);
      const [base, setBase] = React.useState({ w: 0, h: 0 });
      const box = React.useRef(null);
      const face = React.useRef(null);

      React.useEffect(() => {
        const node = face.current;
        if (!node) return undefined;
        const measure = () => {
          const next = { w: node.offsetWidth, h: node.offsetHeight };
          setBase((prev) => (prev.w === next.w && prev.h === next.h ? prev : next));
        };
        measure();
        if (typeof window.ResizeObserver !== 'function') return undefined;
        const observer = new window.ResizeObserver(measure);
        observer.observe(node);
        return () => observer.disconnect();
      }, [pos ? 1 : 0]);

      if (!pos) return null;

      const lane = hovered || resizing ? HANDLE_LANE : 0;
      const width = base.w ? (base.w + lane) * pos.s : undefined;
      const height = base.h ? base.h * pos.s : undefined;
      const edgeShown = hovered || resizing;

      const startDrag = (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        const node = box.current;
        if (!node) return;
        const rect = node.getBoundingClientRect();
        setDragging(true);
        dragWithWindow(event, rect, rect.width, rect.height);
        window.addEventListener('pointerup', () => setDragging(false), { once: true });
      };

      const startResize = (dir) => (event) => {
        if (event.button !== undefined && event.button !== 0) return;
        event.stopPropagation();
        event.preventDefault();
        const node = box.current;
        if (!node) return;
        setResizing(true);
        setHovered(true);
        resizeWithWindow(event, dir, node.getBoundingClientRect(), {
          x: pos.x,
          y: pos.y,
          s: pos.s,
        });
        window.addEventListener('pointerup', () => setResizing(false), { once: true });
      };

      return h(
        'div',
        {
          ref: box,
          style: {
            position: 'fixed',
            left: pos.x,
            top: pos.y,
            width,
            height,
            zIndex: 60,
            pointerEvents: 'auto',
            cursor: dragging ? 'grabbing' : 'grab',
            touchAction: 'none',
            userSelect: 'none',
          },
          role: 'group',
          'aria-label': '北京时间时钟，按住可拖动，拖动边缘可缩放',
          title: '拖动移动，拖边缘缩放，双击或点「复位」回到输入框下方',
          onPointerDown: startDrag,
          onPointerEnter: () => setHovered(true),
          onPointerLeave: () => setHovered(false),
          onFocus: () => setHovered(true),
          onBlur: () => setHovered(false),
          onDoubleClick: () => dockStore.reset(),
        },
        [
          h(
            'div',
            {
              key: 'scaled',
              style: {
                display: 'flex',
                alignItems: 'stretch',
                transform: 'scale(' + pos.s + ')',
                transformOrigin: 'top left',
              },
            },
            [
              h(
                'div',
                {
                  key: 'pill',
                  ref: face,
                  style: {
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    padding: '4px 8px',
                    borderRadius: hovered ? '10px 0 0 10px' : 10,
                    background: 'rgba(10,6,4,0.92)',
                    border: '1px solid rgba(255,130,50,0.3)',
                    borderRightColor: hovered ? 'transparent' : 'rgba(255,130,50,0.3)',
                    boxShadow: '0 4px 18px rgba(0,0,0,0.5)',
                    transition: 'border-radius 200ms ease, border-right-color 200ms ease',
                  },
                },
                [clockFace(live)],
              ),
              resetLane(hovered),
            ],
          ),
        ].concat(RESIZE_HANDLES.map((handle) => h('div', {
          key: 'resize-' + handle.dir,
          onPointerDown: startResize(handle.dir),
          style: Object.assign({
            position: 'absolute',
            zIndex: 2,
            touchAction: 'none',
            opacity: edgeShown ? 1 : 0,
            transition: 'opacity 160ms ease',
            background: handle.dir === 'se'
              ? 'linear-gradient(135deg, transparent 44%, rgba(255,180,124,0.6) 47%, rgba(255,180,124,0.6) 53%, transparent 56%)'
              : 'transparent',
          }, handle.style),
        }))),
      );
    }

    return {
      inject: ['slots'],
      apply(ctx) {
        ctx.slots.inject('tool.call.toolview', () => ctx.slots.register({
          name: 'tool.call.toolview',
          key: 'beijing_time',
        }, NixieClock));
        ctx.slots.inject('conversation.composer.dock', () => ctx.slots.register({
          name: 'conversation.composer.dock',
          id: 'nixie-clock',
          order: 5,
        }, DockClock));
        ctx.slots.inject('shell.overlay', () => ctx.slots.register({
          name: 'shell.overlay',
          id: 'nixie-clock',
          order: 40,
        }, FloatingClock));
      },
    };
  },
});
