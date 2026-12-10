// 启动看门狗：模块加载失败时在页面顶部显示错误条，便于自愈排查。
(function () {
  function showError(message) {
    var bar = document.getElementById('boot-error');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'boot-error';
      bar.style.cssText = 'position:fixed;bottom:0;left:0;right:0;padding:10px 16px;background:#b3261e;color:#fff;font:13px monospace;z-index:9999;white-space:pre-wrap';
      document.body.appendChild(bar);
    }
    bar.textContent += message + '\n';
  }
  window.addEventListener('error', function (e) {
    if (e.filename && /\/static\/js\//.test(e.filename)) showError('Script error: ' + e.message + ' @ ' + e.filename + ':' + e.lineno);
  });
  window.addEventListener('unhandledrejection', function (e) {
    showError('Promise rejection: ' + (e.reason && e.reason.message || e.reason));
  });
})();
