/*
 * 修正 MDUI tooltip 定位：MDUI 只按 placement 计算 top/left，不会限制在视口内，
 * 靠近屏幕边缘（如顶栏右侧按钮、富文本许可提示）时会超出页面。这里在每次定位后把提示框夹回视口。
 */
(function () {
  'use strict';

  var MARGIN = 8; // 提示框与视口边缘的最小间距（px）

  function getTooltipClass() {
    return window.customElements && window.customElements.get('mdui-tooltip');
  }

  function clampPosition(tooltip) {
    var popup = tooltip && tooltip.popupRef && tooltip.popupRef.value;
    if (!popup || popup.hidden) return;
    var vw = document.documentElement.clientWidth || window.innerWidth;
    var vh = document.documentElement.clientHeight || window.innerHeight;
    if (!vw || !vh) return;
    var width = popup.offsetWidth;
    var height = popup.offsetHeight;
    var left = parseFloat(popup.style.left);
    var top = parseFloat(popup.style.top);
    if (isNaN(left)) left = 0;
    if (isNaN(top)) top = 0;
    var maxLeft = vw - MARGIN - width;
    var maxTop = vh - MARGIN - height;
    if (left > maxLeft) left = maxLeft;
    if (left < MARGIN) left = MARGIN;
    if (top > maxTop) top = maxTop;
    if (top < MARGIN) top = MARGIN;
    popup.style.left = left + 'px';
    popup.style.top = top + 'px';
  }

  function patch() {
    var Tooltip = getTooltipClass();
    if (!Tooltip || !Tooltip.prototype || Tooltip.prototype.__mcnekoClamped) return;
    var proto = Tooltip.prototype;
    var original = proto.updatePositioner;
    if (typeof original !== 'function') return;
    proto.updatePositioner = function () {
      original.apply(this, arguments);
      clampPosition(this);
    };
    proto.__mcnekoClamped = true;
    // 窗口尺寸变化时 MDUI 不会主动重算，这里补一次（只处理已打开的提示框）
    window.addEventListener('resize', function () {
      var openTooltips = document.querySelectorAll('mdui-tooltip[open]');
      for (var i = 0; i < openTooltips.length; i++) {
        if (typeof openTooltips[i].updatePositioner === 'function') {
          openTooltips[i].updatePositioner();
        }
      }
    });
  }

  if (getTooltipClass()) {
    patch();
  } else if (window.customElements && window.customElements.whenDefined) {
    window.customElements.whenDefined('mdui-tooltip').then(patch);
  }
})();
