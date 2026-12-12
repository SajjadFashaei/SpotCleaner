// خواندن فایل دیتابیس SpotPlayer (sp5.db) به‌صورت فقط‌خواندنی و کاملاً داخل مرورگر.
// - فقط جدول courses خوانده می‌شود؛ جدول‌های licenses و configs هرگز Query نمی‌شوند.
// - از هر دوره فقط شناسه، نام، مسیر ثبت‌شده و فهرست (شناسه/عنوان/نوع) جلسات نگه داشته می‌شود.
// - فایل دیتابیس هیچ‌جا ذخیره یا ارسال نمی‌شود و داخل حافظه هم بعد از خواندن پاک می‌شود.
(() => {
  const MAGIC = 'SQLite format 3\u0000';
  const FILE_TYPES = new Set(['vid', 'aud']); // فقط جلسه‌هایی که فایل .spot دارند
  const dec = new TextDecoder('utf-8');
  const toText = v => (v instanceof Uint8Array ? dec.decode(v) : String(v ?? ''));
  const parseJSON = v => { try { return JSON.parse(toText(v)); } catch (_) { return null; } };

  async function load(bytes, { wasmUrl } = {}) {
    if (!(bytes instanceof Uint8Array) || bytes.length < 100 ||
        String.fromCharCode(...bytes.subarray(0, 16)) !== MAGIC) {
      throw new Error('این فایل یک دیتابیس SQLite معتبر نیست. فایل sp5.db را انتخاب کن.');
    }
    const SQL = await initSqlJs({ locateFile: f => wasmUrl || f });
    const db = new SQL.Database(bytes);
    try {
      const has = db.exec("SELECT 1 FROM sqlite_master WHERE type='table' AND name='courses'");
      if (!has.length) throw new Error('جدول courses در این فایل پیدا نشد؛ مطمئن شو فایل sp5.db خود SpotPlayer را انتخاب کرده‌ای.');

      const stmt = db.prepare('SELECT hex(cid) AS cid, info, data, path FROM courses ORDER BY last DESC');
      const courses = [];
      try {
        while (stmt.step()) {
          const r = stmt.getAsObject();
          const info = parseJSON(r.info) || {};
          const items = parseJSON(r.data);
          const list = Array.isArray(items) ? items : [];
          const lessons = [];
          for (const it of list) {
            if (!it || !FILE_TYPES.has(it.type) || !/^[a-f0-9]{24}$/i.test(it._id || '')) continue;
            lessons.push({
              index: lessons.length + 1,
              id: it._id.toLowerCase(),
              title: String(it.name || '').trim() || `جلسه ${lessons.length + 1}`,
              type: it.type,
              disabled: it.stat === 0
            });
          }
          courses.push({
            id: String(r.cid).toLowerCase(),
            name: String(info.name || '').trim() || 'دوره بدون عنوان',
            localPath: r.path ? String(r.path) : '',
            lessons
          });
        }
      } finally { stmt.free(); }
      return courses;
    } finally { db.close(); }
  }

  globalThis.SpotDB = { load };
})();
