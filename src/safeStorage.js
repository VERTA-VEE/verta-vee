// If the browser blocks storage (private mode, embedded pages), fall back to memory
// so the app still works for the current visit.
function ensure(name) {
  try {
    const s = window[name];
    s.setItem('__t', '1'); s.removeItem('__t');
  } catch {
    const data = {};
    Object.defineProperty(window, name, {
      value: {
        getItem: (k) => (k in data ? data[k] : null),
        setItem: (k, v) => { data[k] = String(v); },
        removeItem: (k) => { delete data[k]; },
        clear: () => { Object.keys(data).forEach((k) => delete data[k]); },
      },
    });
  }
}
ensure('localStorage');
ensure('sessionStorage');
