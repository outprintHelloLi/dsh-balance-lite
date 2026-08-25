window.__ModuleLoader__.load({
  id: 'dsh-balance-lite',
  factory: (require) => {
    var module = { exports: {} };
    var exports = module.exports;
    var React = require('react');

    var inject = ['slots'];

    var STYLE_ID = 'dsh-balance-lite-style';
    var cssText =
      '.dsbl-readout { display: inline-flex; align-items: center; gap: 6px; font-size: 11px; ' +
      'line-height: 1.5; color: var(--dsw-alias-label-secondary); white-space: nowrap; ' +
      'user-select: none; cursor: pointer; } ' +
      '.dsbl-readout__dot { width: 6px; height: 6px; border-radius: 50%; margin-right: 5px; ' +
      'flex: none; background: var(--dsw-alias-state-success-primary); } ' +
      '.dsbl-readout__dot--off { background: var(--dsw-alias-state-error-primary); } ' +
      '.dsbl-readout--error { color: var(--dsw-alias-state-error-primary); }';

    function ensureStyle() {
      if (document.getElementById(STYLE_ID) !== null) return;
      var style = document.createElement('style');
      style.id = STYLE_ID;
      style.textContent = cssText;
      document.head.appendChild(style);
    }

    function fmtMoney(cny) {
      var n = Number(cny);
      var val = n === n ? n : 0;
      return '¥' + val.toFixed(2);
    }

    function balanceText(balance) {
      if (!balance) return null;
      var infos = Array.isArray(balance.balance_infos) ? balance.balance_infos : [];
      if (!infos.length) return null;
      var pick = null;
      for (var i = 0; i < infos.length; i++) if (infos[i].currency === 'CNY') pick = infos[i];
      if (pick === null) pick = infos[0];
      var sym = pick.currency === 'CNY' ? '¥' : pick.currency === 'USD' ? '$' : pick.currency === 'EUR' ? '€' : (pick.currency || '') + ' ';
      var n = Number(pick.total_balance);
      return sym + (n === n ? n.toFixed(2) : String(pick.total_balance));
    }

    function StatusReadout() {
      var state = React.useState({ phase: 'loading' });
      var view = state[0];
      var setView = state[1];
      var loadRef = React.useRef(null);

      React.useEffect(
        function () {
          var alive = true;
          function load() {
            fetch('/dsh-balance-lite/status')
              .then(function (r) { return r.json(); })
              .then(function (res) {
                if (!alive) return;
                if (res && res.ok) setView({ phase: 'ok', res: res });
                else setView({ phase: 'error' });
              })
              .catch(function () { if (!alive) return; setView({ phase: 'error' }); });
          }
          loadRef.current = load;
          load();

          function onVisible() { if (document.visibilityState === 'visible') load(); }
          function onFocus() { load(); }
          document.addEventListener('visibilitychange', onVisible);
          window.addEventListener('focus', onFocus);
          return function () {
            alive = false;
            loadRef.current = null;
            document.removeEventListener('visibilitychange', onVisible);
            window.removeEventListener('focus', onFocus);
          };
        },
        [],
      );

      if (view.phase !== 'ok') return null;

      var res = view.res;
      var balance = balanceText(res.balance);
      var isOff = !res.balance;
      return React.createElement(
        'span',
        { className: 'dsbl-readout', title: 'DeepSeek 官方余额 —— 点击刷新（每次对话结束也会自动刷新）', onClick: function () { if (loadRef.current) loadRef.current(); } },
        React.createElement('span', { className: 'dsbl-readout__item' },
          React.createElement('span', { className: 'dsbl-readout__dot' + (isOff ? ' dsbl-readout__dot--off' : '') }),
          isOff ? React.createElement('span', { className: 'dsbl-readout--error' }, '余额不可用') : React.createElement('span', null, '余额 ' + balance)),
      );
    }

    function apply(ctx) {
      ensureStyle();
      ctx.slots.inject('conversation.composer.dock', function () {
        return ctx.slots.register(
          { name: 'conversation.composer.dock', id: 'dsh-balance-lite', order: 20, label: '余额' },
          function (props) {
            return React.createElement(StatusReadout);
          },
        );
      });
    }

    exports.apply = apply;
    exports.inject = inject;
    return module.exports;
  },
});
