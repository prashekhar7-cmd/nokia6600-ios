(function () {
  var q = new URLSearchParams(location.search);
  var isEmbed = q.get('embed') === '1';

  if (isEmbed) {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.classList.add('embed-6600');
      var st = document.createElement('style');
      st.textContent = [
        'body.embed-6600 { margin:0!important; padding:0!important; overflow:hidden!important; }',
        // Embedded player (run.html): full-bleed Symbian screen inside the Nokia 6600 LCD bezel
        'body.embed-6600.player-body { background:#000!important; height:100vh!important; width:100vw!important; }',
        'body.embed-6600.player-body .player-bar { display:none!important; }',
        'body.embed-6600.player-body #keypad { display:none!important; }',
        'body.embed-6600.player-body .player-stage { position:fixed!important; inset:0!important; width:100vw!important; height:100vh!important; padding:0!important; margin:0!important; display:flex!important; align-items:center!important; justify-content:center!important; background:#000!important; }',
        'body.embed-6600.player-body #canvas { width:100%!important; height:100%!important; max-width:100vw!important; max-height:100vh!important; object-fit:contain!important; image-rendering:pixelated!important; }',
        // Embedded library/installer (index.html): compact phone-width layout
        'body.embed-6600 .desktop-rail, body.embed-6600 .tab-bar { display:none!important; }',
        'body.embed-6600 .page-header, body.embed-6600 .app-bar { padding:6px 8px!important; font-size:12px!important; }',
        'body.embed-6600 .main-content, body.embed-6600 main { padding:6px!important; margin:0!important; max-width:100%!important; height:100vh!important; overflow-y:auto!important; box-sizing:border-box!important; }',
        'body.embed-6600 .section-card { border-radius:10px!important; margin-bottom:8px!important; padding:10px!important; }',
        'body.embed-6600 .btn { padding:7px 10px!important; font-size:12px!important; }'
      ].join('\n');
      document.head.appendChild(st);
    });
  }

  // Forward physical/SVG Nokia 6600 keypad, soft keys, wing keys & chrome joystick to EKA2L1
  var KEY_TO_EKA = {
    UP: 'UP', DOWN: 'DOWN', LEFT: 'LEFT', RIGHT: 'RIGHT',
    OK: 'OK', SOFT1: 'LSK', SOFT2: 'RSK',
    CALL: 'CALL', END: 'END', CLEAR: 'CLEAR', MENU: 'MENU',
    STAR: 'STAR', HASH: 'HASH',
    '0': 'D0', '1': 'D1', '2': 'D2', '3': 'D3', '4': 'D4',
    '5': 'D5', '6': 'D6', '7': 'D7', '8': 'D8', '9': 'D9'
  };
  var FALLBACK_SCANS = {
    EDIT: 18 // EStdKeyLeftShift (Nokia pencil/edit key)
  };

  function resolveScan(key) {
    if (FALLBACK_SCANS[key]) return FALLBACK_SCANS[key];
    var kname = KEY_TO_EKA[key];
    if (!kname || typeof window.EKA2L1 === 'undefined' || !window.EKA2L1.keys) return 0;
    return window.EKA2L1.keys[kname] || 0;
  }

  window.addEventListener('message', function (ev) {
    var msg = ev && ev.data;
    if (!msg || msg.type !== 'n6600-key') return;
    if (typeof window.EKA2L1 === 'undefined' || !window.EKA2L1.ready || !window.EKA2L1.sendKey) return;
    var scan = resolveScan(msg.key);
    if (!scan) return;
    window.EKA2L1.sendKey(scan, msg.down ? 1 : 0);
  });
})();
