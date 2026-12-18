/* L.A Nails demo: shared data for website + salon dashboard.
   Demo stores bookings in this browser (localStorage). Real version: secure online database. */
const LA = (() => {
  const AR = document.documentElement.lang === 'ar';
  const KEY = 'la2_appts', NKEY = 'la2_notes', VKEY = 'la2_v', VER = '1';
  const BRANCHES = [
    { id: 'newcairo', en: 'New Cairo', ar: 'التجمع الخامس', phone: '01114281888' },
    { id: 'heliopolis', en: 'Heliopolis', ar: 'مصر الجديدة', phone: '01117281888' },
    { id: 'moe', en: 'Mall of Egypt', ar: 'مول مصر', phone: '01115281888' },
    { id: 'zayed', en: 'Sheikh Zayed', ar: 'الشيخ زايد', phone: '01110281888' },
    { id: 'home', en: 'At home (Nails on Wheels)', ar: 'في البيت (Nails on Wheels)', phone: '' }
  ];
  const SERVICES = [
    { id: 'nails', en: 'Nails & designs', ar: 'الأظافر والتصاميم' },
    { id: 'manipedi', en: 'Manicure & pedicure', ar: 'مانيكير وباديكير' },
    { id: 'hair', en: 'Hair & blow-dry', ar: 'الشعر والسشوار' },
    { id: 'lashes', en: 'Lashes & lash lift', ar: 'الرموش ورفع الرموش' },
    { id: 'facial', en: 'Facial & body care', ar: 'العناية بالوجه والجسم' },
    { id: 'bath', en: 'Moroccan bath & steam', ar: 'الحمام المغربي والبخار' }
  ];
  const STATUS = {
    New: { en: 'New', ar: 'جديد', c: '#b7791f', bg: '#fdf3e1' },
    Confirmed: { en: 'Confirmed', ar: 'مؤكد', c: '#2f6f4f', bg: '#e6f4ec' },
    Done: { en: 'Done', ar: 'تم', c: '#5b6470', bg: '#eef0f3' },
    'No-show': { en: 'No-show', ar: 'لم تحضر', c: '#b42318', bg: '#fdecea' }
  };
  const L = o => (o ? (AR ? o.ar : o.en) : '');
  const br = id => BRANCHES.find(b => b.id === id);
  const sv = id => SERVICES.find(s => s.id === id);
  const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const day = n => iso(new Date(Date.now() + n * 864e5));
  const SLOTS = []; for (let h = 11; h < 22; h += .5) SLOTS.push(`${String(Math.floor(h)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`);
  const t12 = t => { const [h, m] = t.split(':').map(Number); return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${AR ? (h >= 12 ? 'م' : 'ص') : (h >= 12 ? 'PM' : 'AM')}`; };
  const niceDay = d => new Date(d + 'T12:00').toLocaleDateString(AR ? 'ar-EG' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  const waNum = p => { let d = String(p).replace(/\D/g, ''); if (d.startsWith('0')) d = '20' + d.slice(1); return d; };
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function seed() {
    const S = [
      ['Nourhan Adel', '01002223344', 'newcairo', ['nails'], 0, '12:00', 'Confirmed', 'Mariam'],
      ['Dina Samir', '01223334455', 'zayed', ['lashes'], 0, '13:30', 'New', ''],
      ['Hana Mostafa', '01114445566', 'moe', ['manipedi', 'nails'], 0, '16:00', 'Confirmed', 'Aya'],
      ['Reem Khaled', '01095556677', 'heliopolis', ['hair'], 0, '18:30', 'New', ''],
      ['Salma Fathy', '01276667788', 'home', ['nails', 'manipedi'], 0, '20:00', 'Confirmed', ''],
      ['Malak Ashraf', '01067778899', 'newcairo', ['hair'], 1, '14:00', 'New', ''],
      ['Farida Kamal', '01158889900', 'zayed', ['bath', 'facial'], 1, '17:00', 'Confirmed', ''],
      ['Yara Hossam', '01029990011', 'moe', ['lashes'], 2, '15:30', 'New', ''],
      ['Nourhan Adel', '01002223344', 'newcairo', ['nails'], -14, '12:00', 'Done', 'Mariam'],
      ['Nourhan Adel', '01002223344', 'newcairo', ['manipedi'], -30, '13:00', 'Done', 'Mariam'],
      ['Farida Kamal', '01158889900', 'zayed', ['hair'], -9, '17:00', 'Done', ''],
      ['Sara Fawzy', '01106778899', 'heliopolis', ['lashes'], -2, '19:00', 'No-show', '']
    ];
    let id = 1;
    const A = S.map(r => ({ id: id++, name: r[0], phone: r[1], branch: r[2], services: r[3], date: day(r[4]), time: r[5], status: r[6], staff: r[7], note: '', src: 'Phone', created: new Date().toISOString() }));
    // loyalty history for a returning client
    for (let i = 0; i < 6; i++) A.push({ id: id++, name: 'Nourhan Adel', phone: '01002223344', branch: 'newcairo', services: ['nails'], date: day(-45 - i * 20), time: '12:00', status: 'Done', staff: 'Mariam', note: '', src: 'Instagram', created: '' });
    localStorage.setItem(KEY, JSON.stringify(A));
    localStorage.setItem(NKEY, JSON.stringify({ '201002223344': 'Loves nude + chrome designs. Short almond shape. Prefers Mariam.', '201158889900': 'Sensitive skin: gentle products only.' }));
    localStorage.setItem(VKEY, VER);
  }
  if (localStorage.getItem(VKEY) !== VER) seed();
  const all = () => JSON.parse(localStorage.getItem(KEY) || '[]');
  const save = A => localStorage.setItem(KEY, JSON.stringify(A));
  const notes = () => JSON.parse(localStorage.getItem(NKEY) || '{}');
  const saveNotes = N => localStorage.setItem(NKEY, JSON.stringify(N));
  function add(b) { const A = all(); b.id = Date.now(); b.created = new Date().toISOString(); b.status = b.status || 'New'; A.push(b); save(A); return b; }
  const taken = (branch, date, time) => all().filter(a => a.branch === branch && a.date === date && a.time === time && a.status !== 'No-show').length;
  const CAP = 3;
  return { AR, BRANCHES, SERVICES, STATUS, SLOTS, CAP, L, br, sv, iso, day, t12, niceDay, waNum, esc, all, save, notes, saveNotes, add, taken, reset: seed };
})();
