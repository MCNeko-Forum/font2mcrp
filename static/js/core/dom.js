// DOM 通用工具：snackbar 通知、文件读取。
// mdui 组件由页面以 global 方式加载，这里不再引入 ESM 版，避免重复注册 CustomElement。

export function notify(message) {
  const bar = document.getElementById('app-snackbar');
  if (!bar) { console.warn('snackbar missing:', message); return; }
  bar.textContent = message;
  bar.open = true;
}

export function readAsText(file) {
  return file.text();
}

export function readAsArrayBuffer(file) {
  return file.arrayBuffer();
}

export function readAsDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('read failed'));
    reader.readAsDataURL(file);
  });
}
