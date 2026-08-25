window.__ModuleLoader__.load({
  id: 'dsh-balance-lite',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    var React = require('react');
    var ReactDOM = require('react-dom');
    var ReactDOMClient = require('react-dom/client');

    var inject = ['slots', 'settingsScope', 'sessions'];

    var NS = 'dsh-balance-lite';
    var STYLE_ID = 'dsh-balance-lite-style';
    var POS_KEY = 'dsh-balance-lite-pos';
    var DEFAULT_INTERVAL_SEC = 30;

    var cssText =
      '.dsbl-piggy{position:fixed;z-index:2147483000;width:132px;height:132px;cursor:grab;' +
      'user-select:none;-webkit-user-select:none;touch-action:none;}' +
      '.dsbl-piggy:active{cursor:grabbing;}' +
      '.dsbl-piggy__svg{width:132px;height:132px;display:block;filter:drop-shadow(0 4px 8px rgba(0,0,0,.18));}' +
      '.dsbl-piggy__balance{position:absolute;left:0;right:0;top:46px;text-align:center;color:#fff;' +
      'font-size:16px;font-weight:700;line-height:1.2;text-shadow:0 1px 2px rgba(0,0,0,.55);pointer-events:none;}' +
      '.dsbl-piggy__updated{position:absolute;left:0;right:0;bottom:-18px;text-align:center;font-size:11px;' +
      'color:var(--dsw-alias-label-tertiary);opacity:.85;pointer-events:none;}' +
      '.dsbl-piggy__error{position:absolute;left:0;right:0;top:80px;text-align:center;color:#fff;font-size:12px;' +
      'text-shadow:0 1px 2px rgba(0,0,0,.55);pointer-events:none;}' +
      '.dsbl-anim{position:absolute;top:-38px;left:50%;transform:translateX(-50%);font-size:18px;font-weight:800;' +
      'color:#ff4d4f;text-shadow:0 1px 2px rgba(0,0,0,.25);background:rgba(255,255,255,.9);border-radius:999px;' +
      'padding:3px 10px;border:1px solid #ffb3b3;white-space:nowrap;opacity:0;pointer-events:none;}' +
      '.dsbl-anim--show{animation:dsbl-float-fade 5s ease forwards;}' +
      '@keyframes dsbl-float-fade{0%{opacity:0;transform:translateX(-50%) translateY(2px);}' +
      '8%{opacity:1;transform:translateX(-50%) translateY(-2px);}72%{opacity:1;}' +
      '100%{opacity:0;transform:translateX(-50%) translateY(-6px);}}' +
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
      '.dsbl-section__desc{margin:0;color:var(--dsw-alias-label-tertiary);font-size:13px;}';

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

    function PiggyBankSVG() {
      return React.createElement(
        'svg',
        { className: 'dsbl-piggy__svg', width: '96', height: '96', viewBox: '0 0 96 96', 'aria-hidden': 'true' },
        React.createElement('ellipse', { cx: '48', cy: '58', rx: '30', ry: '24', fill: '#ff9db1', stroke: '#e36f87', 'stroke-width': '2' }),
        React.createElement('path', { d: 'M30 40 Q24 22 38 30 L40 40 Z', fill: '#ffb3c2', stroke: '#e36f87', 'stroke-width': '2' }),
        React.createElement('path', { d: 'M66 40 Q74 22 58 30 L56 40 Z', fill: '#ffb3c2', stroke: '#e36f87', 'stroke-width': '2' }),
        React.createElement('rect', { x: '26', y: '76', width: '12', height: '10', rx: '3', fill: '#ff9db1', stroke: '#e36f87', 'stroke-width': '2' }),
        React.createElement('rect', { x: '58', y: '76', width: '12', height: '10', rx: '3', fill: '#ff9db1', stroke: '#e36f87', 'stroke-width': '2' }),
        React.createElement('ellipse', { cx: '48', cy: '60', rx: '14', ry: '10', fill: '#ffb9c8', stroke: '#e36f87', 'stroke-width': '2' }),
        React.createElement('circle', { cx: '42', cy: '58', r: '1.8', fill: '#8c5a5a' }),
        React.createElement('circle', { cx: '54', cy: '58', r: '1.8', fill: '#8c5a5a' }),
        React.createElement('rect', { x: '38', y: '30', width: '20', height: '6', rx: '3', fill: '#7a4a52' }),
        React.createElement('circle', { cx: '36', cy: '45', r: '3', fill: '#4a2a2a' }),
        React.createElement('circle', { cx: '60', cy: '45', r: '3', fill: '#4a2a2a' }),
        React.createElement('path', { d: 'M40 66 Q48 72 56 66', fill: 'none', stroke: '#e36f87', 'stroke-width': '2', 'stroke-linecap': 'round' }),
      );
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

      var [view, setView] = React.useState({ phase: 'loading' });
      var [deduction, setDeduction] = React.useState(null);
      var [pos, setPos] = React.useState(readPos);
      var lastValue = React.useRef(null);
      var loadRef = React.useRef(null);
      var rootRef = React.useRef(null);

      function load() {
        fetch('/dsh-balance-lite/status')
          .then(function (r) { return r.json(); })
          .then(function (res) {
            if (!res || !res.ok) {
              setView({ phase: 'error', error: res && res.error ? res.error : '查询失败' });
              return;
            }
            setView({ phase: 'ok', res: res });
            var next = balanceValue(res.balance);
            var prev = lastValue.current;
            if (prev !== null && next !== null && next < prev) {
              var info = pickInfo(res.balance);
              setDeduction({ text: formatDelta(prev - next, info ? currencySymbol(info.currency) : '¥'), id: Date.now() });
            }
            lastValue.current = next;
          })
          .catch(function () {
            setView({ phase: 'error', error: '网络错误' });
          });
      }

      loadRef.current = load;

      React.useEffect(function () {
        var alive = true;
        function tick() {
          if (!alive) return;
          if (document.visibilityState === 'visible') load();
        }
        load();
        var timer = setInterval(tick, intervalMs);
        function onVisible() { if (document.visibilityState === 'visible') load(); }
        document.addEventListener('visibilitychange', onVisible);
        return function () {
          alive = false;
          clearInterval(timer);
          document.removeEventListener('visibilitychange', onVisible);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
      }, [intervalMs]);

      React.useEffect(function () {
        if (prevRunning.current !== running) {
          prevRunning.current = running;
          if (loadRef.current) loadRef.current();
        }
      }, [running]);

      React.useEffect(function () {
        if (!deduction) return;
        var timer = setTimeout(function () { setDeduction(null); }, 5000);
        return function () { clearTimeout(timer); };
      }, [deduction]);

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

      return React.createElement(
          'div',
          {
            className: 'dsbl-piggy',
            style: style,
            ref: rootRef,
            onPointerDown: startDrag,
            onClick: function () { if (loadRef.current) loadRef.current(); },
            title: 'DeepSeek 官方余额 —— 点击刷新；可拖动；对话期间每 ' + intervalSec + ' 秒自动刷新',
          },
          deduction ? React.createElement(
            'div',
            { key: deduction.id, className: 'dsbl-anim dsbl-anim--show' },
            deduction.text,
          ) : null,
          React.createElement('div', { className: 'dsbl-piggy__svg-wrap' }, React.createElement(PiggyBankSVG)),
          React.createElement('div', { className: 'dsbl-piggy__balance' }, balanceText),
          view.phase === 'error' ? React.createElement('div', { className: 'dsbl-piggy__error' }, '余额不可用') : null,
          view.phase === 'ok' && view.res && view.res.balanceError
            ? React.createElement('div', { className: 'dsbl-piggy__error' }, '余额查询异常')
            : null,
          view.phase === 'ok' && view.res && view.res.updatedAt
            ? React.createElement('div', { className: 'dsbl-piggy__updated' }, new Date(view.res.updatedAt).toLocaleTimeString())
            : null,
        );
    }

    function BalanceSettingsCard(props) {
      var snapshot = props.useBalanceSettings(function (s) { return s; });
      if (!snapshot || snapshot.status !== 'ready' || !snapshot.value) {
        return React.createElement('div', { className: 'dsbl-card' }, '设置加载中…');
      }
      var current = Number(snapshot.value.pollIntervalSec != null ? snapshot.value.pollIntervalSec : DEFAULT_INTERVAL_SEC);
      var disabled = snapshot.writable === false;
      var [draft, setDraft] = React.useState(String(current));
      React.useEffect(function () { setDraft(String(current)); }, [current]);

      var valid = /^\d+$/.test(draft) && Number(draft) >= 5 && Number(draft) <= 600;

      return React.createElement(
        'div',
        { className: 'dsbl-card' },
        React.createElement('div', { className: 'dsbl-card__title' }, '存钱罐余额'),
        React.createElement('div', { className: 'dsbl-card__desc' }, 'DeepSeek 官方余额的悬浮存钱罐与扣减动画。'),
        React.createElement('div', { className: 'dsbl-card__field' },
          React.createElement('label', { className: 'dsbl-card__label', htmlFor: 'dsbl-poll-interval' }, '对话期间查询间隔（秒）'),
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
        ),
        React.createElement('div', { className: 'dsbl-card__actions' },
          React.createElement('button', { className: 'dsbl-card__btn', type: 'button', disabled: disabled || !props.balanceDirty, onClick: function () { props.resetInterval(); } }, '恢复默认'),
          React.createElement('button', {
            className: 'dsbl-card__btn dsbl-card__save',
            type: 'button',
            disabled: disabled || !valid || !props.balanceDirty,
            onClick: function () { props.saveInterval(draft); },
          }, '保存'),
        ),
      );
    }

    function BalanceSettingsSection(props) {
      return React.createElement(
        'div',
        { className: 'dsbl-section' },
        React.createElement('h2', { className: 'dsbl-section__title' }, '存钱罐余额'),
        React.createElement('p', { className: 'dsbl-section__desc' }, 'DeepSeek 官方余额的悬浮存钱罐与对话期间扣减动画。'),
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
      host.id = 'dsh-balance-lite-root';
      document.body.appendChild(host);
      var root = ReactDOMClient.createRoot(host);
      root.render(React.createElement(BalancePiggy, { store: scopeStore, sessions: sessionsList }));
      ctx.effect(function () {
        return function () {
          root.unmount();
          if (host.parentNode) host.parentNode.removeChild(host);
        };
      }, 'dsh-balance-lite: piggy root');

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