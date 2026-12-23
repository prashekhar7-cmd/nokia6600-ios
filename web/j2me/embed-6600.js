(function () {
  var q = new URLSearchParams(location.search);
  var isEmbed = q.get('embed') === '1';
  if (isEmbed) {
    document.addEventListener('DOMContentLoaded', function () {
      document.body.classList.add('embed-6600');
      var st = document.createElement('style');
      st.textContent = [
        'body.embed-6600 { margin:0!important; padding:0!important; background:#000!important; overflow:hidden!important; }',
        'body.embed-6600 #keypad { display:none!important; }',
        'body.embed-6600 #display-container { width:100vw!important; height:100vh!important; margin:0!important; padding:0!important; display:flex!important; align-items:center!important; justify-content:center!important; }',
        'body.embed-6600 #display { width:100vw!important; height:100vh!important; margin:0!important; border:0!important; box-shadow:none!important; }',
        "body.embed-6600 .lc-host { width:100%!important; height:100%!important; }",
        'body.embed-6600 #canvas { width:100%!important; height:100%!important; object-fit:contain!important; image-rendering:pixelated!important; }',
        'body.embed-6600 #gear { opacity:0.35!important; transform:scale(0.75)!important; right:2px!important; top:2px!important; bottom:auto!important; }',
        'body.embed-6600 #gear:hover, body.embed-6600 #gear.on { opacity:1!important; }'
      ].join('\n');
      document.head.appendChild(st);
    });
  }

  // Accept direct key events from parent Nokia 6600 shell (SVG wing keys, joystick, keypad)
  var MAP = {
    UP: 'ArrowUp', DOWN: 'ArrowDown', LEFT: 'ArrowLeft', RIGHT: 'ArrowRight',
    OK: 'Enter', SOFT1: 'q', SOFT2: 'e', CLEAR: 'Backspace', END: 'Escape',
    STAR: '*', HASH: '#',
    '0': '0', '1': '1', '2': '2', '3': '3', '4': '4',
    '5': '5', '6': '6', '7': '7', '8': '8', '9': '9'
  };
  var CODE_MAP = { SOFT1: 'KeyQ', SOFT2: 'KeyE' };

  window.addEventListener('message', function (ev) {
    var msg = ev && ev.data;
    if (!msg || msg.type !== 'n6600-key') return;
    var key = MAP[msg.key];
    if (!key) return;
    var type = msg.down ? 'keydown' : 'keyup';
    var evt = new KeyboardEvent(type, {
      key: key,
      code: CODE_MAP[msg.key] || '',
      repeat: Boolean(msg.repeat),
      bubbles: true,
      cancelable: true
    });
    window.dispatchEvent(evt);
  });
})();
