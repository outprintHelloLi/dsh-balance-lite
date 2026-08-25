window.__ModuleLoader__.load({
  id: 'dsh-piggy-bank',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    var React = require('react');
    var ReactDOMClient = require('react-dom/client');

    var inject = ['slots', 'settingsScope', 'sessions'];

    var NS = 'dsh-piggy-bank';
    var STYLE_ID = 'dsh-piggy-bank-style';
    var POS_KEY = 'dsh-piggy-bank-pos';
    var CUSTOM_SVG_KEY = 'dsh-piggy-bank-custom-svg';
    var DEFAULT_INTERVAL_SEC = 30;

    var cssText =
      '.dsbl-piggy{position:fixed;z-index:2147483000;width:132px;height:132px;cursor:grab;' +
      'user-select:none;-webkit-user-select:none;touch-action:none;}' +
      '.dsbl-piggy:active{cursor:grabbing;}' +
      '.dsbl-piggy__svg{width:132px;height:132px;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.18));}' +
      '.dsbl-piggy__balance{position:absolute;left:50%;transform:translateX(-50%);top:auto;bottom:-16px;text-align:center;color:#fff;' +
      'font-size:16px;font-weight:700;line-height:1.2;padding:3px 8px;border-radius:999px;' +
      'background:rgba(20,20,20,.62);white-space:nowrap;pointer-events:none;}' +
      '.dsbl-piggy__error{position:absolute;left:0;right:0;top:100px;text-align:center;color:#fff;font-size:12px;' +
      'text-shadow:0 1px 2px rgba(0,0,0,.55);pointer-events:none;}' +
      '.dsbl-anim{position:absolute;top:-58px;left:50%;transform:translateX(-50%);font-size:18px;font-weight:800;' +
      'color:#ff4d4f;text-shadow:0 1px 2px rgba(0,0,0,.25);background:rgba(255,255,255,.9);border-radius:999px;' +
      'padding:3px 10px;border:1px solid #ffb3b3;white-space:nowrap;opacity:0;pointer-events:none;}' +
      '.dsbl-anim--show{animation:dsbl-float-fade 5s ease forwards;}' +
      '@keyframes dsbl-float-fade{0%{opacity:0;transform:translateX(-50%) translateY(0) scale(1);}' +
      '8%{opacity:1;transform:translateX(-50%) translateY(-2px) scale(1.04);}72%{opacity:1;transform:translateX(-50%) translateY(-8px) scale(1.16);}' +
      '100%{opacity:0;transform:translateX(-50%) translateY(-10px) scale(1.2);}}' +
      '.dsbl-piggy__svg-wrap--rock{animation:dsbl-rock .5s ease-in-out infinite alternate;}' +
      '@keyframes dsbl-rock{from{transform:rotate(-6deg);}to{transform:rotate(6deg);}}' +
      '.dsbl-piggy__svg-wrap--shake{animation:dsbl-shake .1s linear 6;}' +
      '@keyframes dsbl-shake{0%,100%{transform:translateX(0) rotate(0deg);}25%{transform:translateX(-3px) rotate(-4deg);}50%{transform:translateX(3px) rotate(4deg);}75%{transform:translateX(-3px) rotate(-4deg);}}' +
      '.dsbl-piggy__svg-wrap--bounce{animation:dsbl-bounce 1.5s ease-in-out 3;}' +
      '@keyframes dsbl-bounce{0%,100%{transform:translateY(0);}35%{transform:translateY(-10px);}70%{transform:translateY(0);}}' +
      '.dsbl-anim--gain{color:#d4af37;border-color:#e6c85a;background:rgba(255,250,220,.95);}' +
      '.dsbl-card{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);' +
      'border-radius:12px;padding:14px 16px;display:flex;flex-direction:column;gap:10px;}' +
      '.dsbl-card__title{color:var(--dsw-alias-label-primary);font-size:15px;font-weight:600;}' +
      '.dsbl-card__desc{color:var(--dsw-alias-label-tertiary);font-size:13px;}' +
      '.dsbl-card__field{display:flex;flex-direction:column;gap:4px;}' +
      '.dsbl-card__label{color:var(--dsw-alias-label-primary);font-size:13px;font-weight:500;}' +
      '.dsbl-card__input{border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-3);' +
      'height:34px;color:var(--dsw-alias-label-primary);border-radius:8px;padding:0 12px;font-size:13px;}' +
      '.dsbl-card__input:focus-visible{border-color:var(--dsw-alias-brand-primary);outline:none;}' +
      '.dsbl-card__hint{color:var(--dsw-alias-label-tertiary);font-size:12px;}' +
      '.dsbl-card__actions{display:flex;gap:8px;justify-content:flex-end;}' +
      '.dsbl-card__btn{border:1px solid var(--dsw-alias-border-l2);color:var(--dsw-alias-label-secondary);' +
      'background:transparent;border-radius:8px;padding:5px 14px;font-size:13px;cursor:pointer;}' +
      '.dsbl-card__save{background:var(--dsw-alias-brand-primary);border-color:transparent;color:#fff;}' +
      '.dsbl-card__btn:disabled{opacity:.5;cursor:default;}' +
      '.dsbl-section{display:flex;flex-direction:column;gap:12px;max-width:760px;}' +
      '.dsbl-section__title{margin:0;color:var(--dsw-alias-label-primary);font-size:18px;font-weight:600;}' +
      '.dsbl-section__desc{margin:0;color:var(--dsw-alias-label-tertiary);font-size:13px;}' +
      '.dsbl-styles{display:flex;flex-wrap:wrap;gap:8px;}' +
      '.dsbl-style-option{display:flex;flex-direction:column;align-items:center;width:64px;padding:6px;' +
      'border:1px solid var(--dsw-alias-border-l2);border-radius:10px;cursor:pointer;background:var(--dsw-alias-bg-layer-3);}' +
      '.dsbl-style-option:hover{border-color:var(--dsw-alias-label-dimmed);}' +
      '.dsbl-style-option--active{border-color:var(--dsw-alias-brand-primary);background:var(--dsw-alias-bg-layer-2);}' +
      '.dsbl-style-option:disabled{opacity:.5;cursor:default;}' +
      '.dsbl-style-name{font-size:11px;color:var(--dsw-alias-label-secondary);margin-top:4px;white-space:nowrap;}' +
      '.dsbl-custom-svg{width:132px;height:132px;overflow:hidden;}' +
      '.dsbl-custom-svg svg{width:100%;height:100%;display:block;}' +
      '.dsbl-custom-svg--thumb{width:52px;height:52px;}' +
      '.dsbl-custom-placeholder{width:52px;height:52px;display:flex;align-items:center;justify-content:center;' +
      'color:var(--dsw-alias-label-tertiary);border:1px dashed var(--dsw-alias-border-l2);border-radius:8px;}' +
      '.dsbl-card__addsvg{display:flex;align-items:center;gap:8px;margin-top:8px;}';

    function ensureStyle() {
      if (document.getElementById(STYLE_ID) !== null) return;
      var style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = cssText;
      document.head.appendChild(style);
    }

    function pickInfo(balance) {
      if (!balance || !Array.isArray(balance.balance_infos) || !balance.balance_infos.length) return null;
      for (var i = 0; i < balance.balance_infos.length; i++) {
        if (balance.balance_infos[i].currency === 'CNY') return balance.balance_infos[i];
      }
      return balance.balance_infos[0];
    }

    function currencySymbol(currency) {
      if (currency === 'CNY') return '¥';
      if (currency === 'USD') return '$';
      if (currency === 'EUR') return '€';
      return (currency || '') + ' ';
    }

    function balanceValue(balance) {
      var info = pickInfo(balance);
      if (!info) return null;
      var n = Number(info.total_balance);
      return n === n ? n : null;
    }

    function formatBalance(balance) {
      var info = pickInfo(balance);
      if (!info) return '—';
      var n = Number(info.total_balance);
      return currencySymbol(info.currency) + (n === n ? n.toFixed(2) : String(info.total_balance));
    }

    function formatDelta(amount, symbol) {
      return '-' + (symbol || '¥') + amount.toFixed(2);
    }

    function wrapScope(scope) {
      return {
        getSnapshot: function () { return scope.getSnapshot(); },
        subscribe: function (listener) { return scope.subscribe(listener); },
      };
    }

    function useScope(store, selector) {
      return React.useSyncExternalStore(
        function subscribe(listener) { return store.subscribe(listener); },
        function getSnapshot() { return selector(store.getSnapshot()); },
      );
    }

    function useRunningState(store) {
      return React.useSyncExternalStore(
        function subscribe(listener) { return store.subscribe(listener); },
        function getSnapshot() {
          var s = store.getSnapshot();
          var current = s.current;
          var entry = current != null ? s.byId[current] : null;
          return !!(entry && entry.running);
        },
      );
    }

    function readPos() {
      var fallback = { left: null, top: null, right: 24, bottom: 120 };
      try {
        var raw = localStorage.getItem(POS_KEY);
        if (!raw) return fallback;
        var parsed = JSON.parse(raw);
        if (parsed && typeof parsed.left === 'number' && typeof parsed.top === 'number') {
          return { left: Math.max(0, parsed.left), top: Math.max(0, parsed.top), right: null, bottom: null };
        }
      } catch (_e) {}
      return fallback;
    }

    function persistPos(pos) {
      try {
        localStorage.setItem(POS_KEY, JSON.stringify(pos));
      } catch (_e) {}
    }

    var STYLE_SVGS = {
      cartoon:
        '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' +
        '<ellipse cx="48" cy="58" rx="30" ry="24" fill="#ff9db1" stroke="#e36f87" stroke-width="2"/>' +
        '<path d="M30 40 Q24 22 38 30 L40 40 Z" fill="#ffb3c2" stroke="#e36f87" stroke-width="2"/>' +
        '<path d="M66 40 Q74 22 58 30 L56 40 Z" fill="#ffb3c2" stroke="#e36f87" stroke-width="2"/>' +
        '<rect x="26" y="76" width="12" height="10" rx="3" fill="#ff9db1" stroke="#e36f87" stroke-width="2"/>' +
        '<rect x="58" y="76" width="12" height="10" rx="3" fill="#ff9db1" stroke="#e36f87" stroke-width="2"/>' +
        '<ellipse cx="48" cy="60" rx="14" ry="10" fill="#ffb9c8" stroke="#e36f87" stroke-width="2"/>' +
        '<circle cx="42" cy="58" r="1.8" fill="#8c5a5a"/><circle cx="54" cy="58" r="1.8" fill="#8c5a5a"/>' +
        '<rect x="38" y="30" width="20" height="6" rx="3" fill="#7a4a52"/>' +
        '<circle cx="36" cy="45" r="3" fill="#4a2a2a"/><circle cx="60" cy="45" r="3" fill="#4a2a2a"/>' +
        '<path d="M40 66 Q48 72 56 66" fill="none" stroke="#e36f87" stroke-width="2" stroke-linecap="round"/>' +
        '</svg>',
      whale:
        '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="whaleG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7ed3ff"/><stop offset="1" stop-color="#2f7fd6"/></linearGradient>' +
        '<linearGradient id="whaleBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d6f3ff"/><stop offset="1" stop-color="#9fd8f5"/></linearGradient></defs>' +
        '<path d="M60 42 Q80 24 86 36 Q82 44 72 48 Q88 52 84 60 Q74 62 64 56" fill="url(#whaleG)" stroke="#1d5ea8" stroke-width="2" stroke-linejoin="round"/>' +
        '<ellipse cx="42" cy="56" rx="30" ry="24" fill="url(#whaleG)" stroke="#1d5ea8" stroke-width="2"/>' +
        '<path d="M18 58 Q42 84 66 60 Q42 66 18 58 Z" fill="url(#whaleBelly)"/>' +
        '<path d="M34 34 Q42 22 52 34 Z" fill="url(#whaleG)" stroke="#1d5ea8" stroke-width="2"/>' +
        '<rect x="30" y="26" width="24" height="7" rx="3.5" fill="#123f73"/>' +
        '<circle cx="30" cy="46" r="3.5" fill="#0b2f57"/><circle cx="31.5" cy="44.5" r="1.2" fill="#ffffff"/>' +
        '<path d="M38 30 Q36 24 30 22" fill="none" stroke="#8fd0f0" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M22 56 Q12 62 18 70 Q28 66 26 58" fill="url(#whaleG)" stroke="#1d5ea8" stroke-width="2"/>' +
        '<path d="M24 56 Q30 62 38 58" fill="none" stroke="#0b2f57" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M20 78 Q24 84 30 80" fill="#2f7fd6" stroke="#1d5ea8" stroke-width="2" stroke-linecap="round"/>' +
        '<path d="M52 80 Q56 86 62 82" fill="#2f7fd6" stroke="#1d5ea8" stroke-width="2" stroke-linecap="round"/>' +
        '</svg>',
      dragon:
        '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><radialGradient id="dragonBody" cx="0.35" cy="0.35" r="0.9"><stop offset="0" stop-color="#3a3a3a"/><stop offset="1" stop-color="#111111"/></radialGradient>' +
        '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe37a"/><stop offset="1" stop-color="#c8901e"/></linearGradient></defs>' +
        '<ellipse cx="48" cy="58" rx="30" ry="24" fill="url(#dragonBody)" stroke="#c8901e" stroke-width="2"/>' +
        '<path d="M20 58 Q24 82 48 82 Q72 82 76 58 Q64 72 48 72 Q32 72 20 58 Z" fill="none" stroke="url(#gold)" stroke-width="3" opacity="0.8"/>' +
        '<path d="M28 46 Q40 34 46 46 Q52 56 62 50 Q72 44 68 34 Q76 40 70 54 Q62 64 48 62 Q36 60 30 52" fill="none" stroke="url(#gold)" stroke-width="3" stroke-linecap="round"/>' +
        '<path d="M68 34 Q74 28 72 22 Q80 24 80 32 Q78 38 70 38 Z" fill="url(#gold)"/>' +
        '<path d="M46 74 Q54 70 62 74" fill="none" stroke="url(#gold)" stroke-width="2" stroke-linecap="round"/>' +
        '<rect x="38" y="30" width="20" height="7" rx="3.5" fill="url(#gold)" stroke="#8a6410" stroke-width="1"/>' +
        '<path d="M30 40 Q24 22 38 30 L40 40 Z" fill="url(#gold)"/><path d="M66 40 Q74 22 58 30 L56 40 Z" fill="url(#gold)"/>' +
        '<circle cx="36" cy="46" r="3" fill="url(#gold)"/><circle cx="60" cy="46" r="3" fill="url(#gold)"/>' +
        '<ellipse cx="34" cy="40" rx="10" ry="5" fill="#ffffff" opacity="0.08"/>' +
        '<rect x="26" y="76" width="12" height="10" rx="3" fill="#1a1a1a" stroke="#c8901e" stroke-width="2"/>' +
        '<rect x="58" y="76" width="12" height="10" rx="3" fill="#1a1a1a" stroke="#c8901e" stroke-width="2"/>' +
        '</svg>',
      ceramic:
        '<svg viewBox="0 0 96 96" xmlns="http://www.w3.org/2000/svg">' +
        '<defs><linearGradient id="ceramic" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="0.5" stop-color="#f3f7fa"/><stop offset="1" stop-color="#cfdde8"/></linearGradient>' +
        '<linearGradient id="ceramicShine" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity="0.9"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></linearGradient></defs>' +
        '<ellipse cx="48" cy="58" rx="30" ry="24" fill="url(#ceramic)" stroke="#b8c6d2" stroke-width="2"/>' +
        '<path d="M30 40 Q24 22 38 30 L40 40 Z" fill="url(#ceramic)" stroke="#b8c6d2" stroke-width="2"/>' +
        '<path d="M66 40 Q74 22 58 30 L56 40 Z" fill="url(#ceramic)" stroke="#b8c6d2" stroke-width="2"/>' +
        '<rect x="26" y="76" width="12" height="10" rx="3" fill="url(#ceramic)" stroke="#b8c6d2" stroke-width="2"/>' +
        '<rect x="58" y="76" width="12" height="10" rx="3" fill="url(#ceramic)" stroke="#b8c6d2" stroke-width="2"/>' +
        '<ellipse cx="48" cy="60" rx="14" ry="10" fill="url(#ceramic)" stroke="#b8c6d2" stroke-width="2"/>' +
        '<circle cx="42" cy="58" r="1.8" fill="#8aa0b2"/><circle cx="54" cy="58" r="1.8" fill="#8aa0b2"/>' +
        '<rect x="38" y="30" width="20" height="7" rx="3.5" fill="#9fb2c0"/>' +
        '<circle cx="36" cy="45" r="3" fill="#6b8191"/><circle cx="60" cy="45" r="3" fill="#6b8191"/>' +
        '<path d="M40 66 Q48 72 56 66" fill="none" stroke="#9fb2c0" stroke-width="2" stroke-linecap="round"/>' +
        '<ellipse cx="32" cy="38" rx="14" ry="6" fill="url(#ceramicShine)"/>' +
        '<ellipse cx="64" cy="50" rx="6" ry="3" fill="url(#ceramicShine)"/>' +
        '</svg>'
    };

    var STYLE_OPTIONS = [
      { id: 'cartoon', label: '卡通猪' },
      { id: 'whale', label: '蓝色鲸鱼' },
      { id: 'dragon', label: '黑金龙纹' },
      { id: 'ceramic', label: '陶瓷' },
      { id: 'custom', label: '自定义' },
    ];

    function renderPiggy(styleId, customSvg, isThumb) {
      var svg = null;
      if (styleId === 'custom' && customSvg) svg = customSvg;
      else svg = STYLE_SVGS[styleId] || STYLE_SVGS.cartoon;
      var cls = isThumb ? 'dsbl-custom-svg dsbl-custom-svg--thumb' : 'dsbl-custom-svg';
      return React.createElement('div', { className: cls, dangerouslySetInnerHTML: { __html: svg } });
    }

    function BalancePiggy(props) {
      var scopeStore = props.store;
      var sessionsStore = props.sessions;
      var snapshot = useScope(scopeStore, function (s) { return s; });
      var running = useRunningState(sessionsStore);
      var prevRunning = React.useRef(running);
      var intervalSec = snapshot && snapshot.value && snapshot.value.pollIntervalSec != null
        ? Number(snapshot.value.pollIntervalSec)
        : DEFAULT_INTERVAL_SEC;
      var intervalMs = Math.max(1000, intervalSec * 1000);
      var styleId = snapshot && snapshot.value && snapshot.value.piggyStyle ? snapshot.value.piggyStyle : 'cartoon';
      var customSvg = null;
      try { customSvg = localStorage.getItem(CUSTOM_SVG_KEY); } catch (_e) {}

      var [view, setView] = React.useState({ phase: 'loading' });
      var [popup, setPopup] = React.useState(null);
      var [querying, setQuerying] = React.useState(false);
      var [shaking, setShaking] = React.useState(false);
      var [bouncing, setBouncing] = React.useState(false);
      var [pos, setPos] = React.useState(readPos);
      var lastValue = React.useRef(null);
      var loadRef = React.useRef(null);
      var rootRef = React.useRef(null);

      function load() {
        setQuerying(true);
        fetch('/dsh-piggy-bank/status')
          .then(function (r) { return r.json(); })
          .then(function (res) {
            setQuerying(false);
            if (!res || !res.ok) {
              setView({ phase: 'error', error: res && res.error ? res.error : '查询失败' });
              return;
            }
            setView({ phase: 'ok', res: res });
            var next = balanceValue(res.balance);
            var prev = lastValue.current;
            if (prev !== null && next !== null && next !== prev) {
              var info = pickInfo(res.balance);
              var sym = info ? currencySymbol(info.currency) : '¥';
              if (next < prev) {
                setPopup({ text: formatDelta(prev - next, sym), id: Date.now(), kind: 'loss' });
                setShaking(true);
              } else if (next > prev) {
                setPopup({ text: '+' + sym + (next - prev).toFixed(2), id: Date.now(), kind: 'gain' });
                setBouncing(true);
              }
            }
            lastValue.current = next;
          })
          .catch(function () {
            setQuerying(false);
            setView({ phase: 'error', error: '网络错误' });
          });
      }

      loadRef.current = load;

      React.useEffect(function () {
        var alive = true;
        var timer = null;
        function tick() {
          if (!alive) return;
          if (running && document.visibilityState === 'visible') load();
        }
        function onVisible() {
          if (running && document.visibilityState === 'visible') load();
        }
        // Populate on mount, but only keep polling while a task is running.
        load();
        if (running) {
          timer = setInterval(tick, intervalMs);
          document.addEventListener('visibilitychange', onVisible);
        }
        return function () {
          alive = false;
          if (timer !== null) clearInterval(timer);
          document.removeEventListener('visibilitychange', onVisible);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [intervalMs, running]);

      React.useEffect(function () {
        if (prevRunning.current !== running) {
          prevRunning.current = running;
          if (loadRef.current) loadRef.current();
        }
      }, [running]);

      React.useEffect(function () {
        if (!popup) return;
        var timer = setTimeout(function () { setPopup(null); }, 5000);
        return function () { clearTimeout(timer); };
      }, [popup]);

      React.useEffect(function () {
        if (!shaking) return;
        var timer = setTimeout(function () { setShaking(false); }, 1000);
        return function () { clearTimeout(timer); };
      }, [shaking]);

      React.useEffect(function () {
        if (!bouncing) return;
        var timer = setTimeout(function () { setBouncing(false); }, 4500);
        return function () { clearTimeout(timer); };
      }, [bouncing]);

      function startDrag(event) {
        event.preventDefault();
        var node = rootRef.current;
        if (!node) return;
        var rect = node.getBoundingClientRect();
        var startX = event.clientX;
        var startY = event.clientY;
        var baseLeft = rect.left;
        var baseTop = rect.top;
        var moved = false;
        function onMove(ev) {
          moved = true;
          var next = { left: ev.clientX - startX + baseLeft, top: ev.clientY - startY + baseTop, right: null, bottom: null };
          setPos(next);
          persistPos(next);
        }
        function onUp() {
          document.removeEventListener('pointermove', onMove);
          document.removeEventListener('pointerup', onUp);
          document.removeEventListener('pointercancel', onUp);
        }
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
        document.addEventListener('pointercancel', onUp);
      }

      var balanceText = view.phase === 'ok' ? formatBalance(view.res.balance) : '…';
      var style = {};
      if (pos.left != null) style.left = pos.left + 'px';
      if (pos.top != null) style.top = pos.top + 'px';
      if (pos.left == null && pos.right != null) style.right = pos.right + 'px';
      if (pos.top == null && pos.bottom != null) style.bottom = pos.bottom + 'px';

      var rootClass = 'dsbl-piggy';
      var wrapClass = 'dsbl-piggy__svg-wrap'
        + (shaking ? ' dsbl-piggy__svg-wrap--shake'
           : bouncing ? ' dsbl-piggy__svg-wrap--bounce'
           : querying ? ' dsbl-piggy__svg-wrap--rock' : '');
      return React.createElement(
          'div',
          {
            className: rootClass,
            style: style,
            ref: rootRef,
            onPointerDown: startDrag,
            onClick: function () { if (loadRef.current) loadRef.current(); },
            title: 'DeepSeek 余额 —— 点击刷新；可拖动；对话期间每 ' + intervalSec + ' 秒自动刷新',
          },
          popup ? React.createElement(
            'div',
            { key: popup.id, className: 'dsbl-anim dsbl-anim--show' + (popup.kind === 'gain' ? ' dsbl-anim--gain' : '') },
            popup.text,
          ) : null,
          React.createElement('div', { className: wrapClass }, renderPiggy(styleId, customSvg, false)),
          React.createElement('div', { className: 'dsbl-piggy__balance' }, balanceText),
          view.phase === 'error' ? React.createElement('div', { className: 'dsbl-piggy__error' }, '余额不可用') : null,
          view.phase === 'ok' && view.res && view.res.balanceError
            ? React.createElement('div', { className: 'dsbl-piggy__error' }, '余额查询异常')
            : null,
        );
    }

    function BalanceSettingsCard(props) {
      var snapshot = props.useBalanceSettings(function (s) { return s; });
      if (!snapshot || snapshot.status !== 'ready' || !snapshot.value) {
        return React.createElement('div', { className: 'dsbl-card' }, '设置加载中…');
      }
      var value = snapshot.value;
      var current = Number(value.pollIntervalSec != null ? value.pollIntervalSec : DEFAULT_INTERVAL_SEC);
      var styleId = value.piggyStyle || 'cartoon';
      var disabled = snapshot.writable === false;
      var [draft, setDraft] = React.useState(String(current));
      React.useEffect(function () { setDraft(String(current)); }, [current]);
      var valid = /^\d+$/.test(draft) && Number(draft) >= 5 && Number(draft) <= 600;

      var [customSvg, setCustomSvg] = React.useState(function () {
        try { return localStorage.getItem(CUSTOM_SVG_KEY); } catch (_e) { return null; }
      });
      var fileRef = React.useRef(null);
      function onAddSvg(event) {
        var file = event.target.files && event.target.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          var text = String(reader.result || '');
          if (/<svg[\s>]/i.test(text)) {
            try { localStorage.setItem(CUSTOM_SVG_KEY, text); } catch (_e) {}
            setCustomSvg(text);
            if (props.saveStyle) props.saveStyle('custom');
          }
        };
        reader.readAsText(file);
        event.target.value = '';
      }

      return React.createElement(
        'div',
        { className: 'dsbl-card' },
        React.createElement('div', { className: 'dsbl-card__field' },
          React.createElement('label', { className: 'dsbl-card__label', htmlFor: 'dsbl-poll-interval' }, '查询时间间隔（秒）'),
          React.createElement('input', {
            id: 'dsbl-poll-interval',
            className: 'dsbl-card__input',
            type: 'number',
            min: '5',
            max: '600',
            inputMode: 'numeric',
            value: draft,
            disabled: disabled,
            onChange: function (event) { setDraft(event.target.value); },
          }),
          React.createElement('div', { className: 'dsbl-card__hint' }, '每间隔多少秒查询一次余额并展示扣减动画（5–600 秒）。'),
          React.createElement('div', { className: 'dsbl-card__actions' },
            React.createElement('button', { className: 'dsbl-card__btn', type: 'button', disabled: disabled || !props.balanceDirty, onClick: function () { props.resetInterval(); } }, '恢复默认'),
            React.createElement('button', {
              className: 'dsbl-card__btn dsbl-card__save',
              type: 'button',
              disabled: disabled || !valid || !props.balanceDirty,
              onClick: function () { props.saveInterval(draft); },
            }, '保存'),
          ),
        ),
        React.createElement('div', { className: 'dsbl-card__field' },
          React.createElement('div', { className: 'dsbl-card__label' }, '存钱罐样式'),
          React.createElement('div', { className: 'dsbl-styles' },
            STYLE_OPTIONS.map(function (opt) {
              var active = styleId === opt.id;
              var optDisabled = disabled || (opt.id === 'custom' && !customSvg);
              return React.createElement('button', {
                key: opt.id,
                type: 'button',
                className: 'dsbl-style-option' + (active ? ' dsbl-style-option--active' : ''),
                disabled: optDisabled,
                onClick: function () { if (props.saveStyle) props.saveStyle(opt.id); },
              },
                opt.id === 'custom' && !customSvg
                  ? React.createElement('div', { className: 'dsbl-custom-placeholder' }, '+')
                  : renderPiggy(opt.id, customSvg, true),
                React.createElement('span', { className: 'dsbl-style-name' }, opt.label),
              );
            }),
          ),
          React.createElement('div', { className: 'dsbl-card__addsvg' },
            React.createElement('button', { className: 'dsbl-card__btn', type: 'button', disabled: disabled, onClick: function () { if (fileRef.current) fileRef.current.click(); } }, '添加外部 SVG 文件'),
            React.createElement('input', { ref: fileRef, type: 'file', accept: '.svg,image/svg+xml', style: { display: 'none' }, onChange: onAddSvg }),
          ),
        ),
      );
    }

    function BalanceSettingsSection(props) {
      return React.createElement(
        'div',
        { className: 'dsbl-section' },
        React.createElement('h2', { className: 'dsbl-section__title' }, '存钱罐余额'),
        React.createElement('p', { className: 'dsbl-section__desc' }, '存钱罐样式、查询间隔与自定义 SVG 设置。'),
        React.createElement(BalanceSettingsCard, props),
      );
    }

    function apply(ctx) {
      ensureStyle();
      var scope = ctx.settingsScope.bind({ namespace: NS });
      var scopeStore = wrapScope(scope);
      var sessionsList = ctx.sessions.list;

      // Mount the piggy as a dedicated React root so its polling timer is
      // always alive. A slot-mounted bundle can be torn down/remounted and
      // reset the interval, which caused the "only refreshes on click" bug.
      var host = document.createElement('div');
      host.id = 'dsh-piggy-bank-root';
      document.body.appendChild(host);
      var root = ReactDOMClient.createRoot(host);
      root.render(React.createElement(BalancePiggy, { store: scopeStore, sessions: sessionsList }));
      ctx.effect(function () {
        return function () {
          root.unmount();
          if (host.parentNode) host.parentNode.removeChild(host);
        };
      }, 'dsh-piggy-bank: piggy root');

      ctx.slots.inject('settings.section', function () {
        return ctx.slots.register(
          {
            name: 'settings.section',
            id: 'balance',
            order: 30,
            label: function () { return '存钱罐'; },
            inject: function () {
              return {
                hooks: { balanceSettings: scopeStore },
                saveInterval: function (text) {
                  var n = Number(text);
                  if (Number.isFinite(n) && n >= 5 && n <= 600) scope.set('pollIntervalSec', n);
                },
                resetInterval: function () { scope.unset('pollIntervalSec'); },
                saveStyle: function (id) { scope.set('piggyStyle', id); },
                balanceDirty: true,
              };
            },
          },
          BalanceSettingsSection,
        );
      });
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  },
});