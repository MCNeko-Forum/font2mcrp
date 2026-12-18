export function initClassicVersionSelect() {
  const select = document.getElementById('classicVersion');
  if (!select) return;
  // JE 1.13 前：格式号 1 起；最新版本在前
  const oldVersions = [
    { label: '1.12.2 ~ 1.11', format: 3 },
    { label: '1.10.2 ~ 1.7.10', format: 1 }
  ];
  select.innerHTML = oldVersions.map(v => `<mdui-menu-item value="${v.format}">${v.label}</mdui-menu-item>`).join('');
  select.value = '3';
}
