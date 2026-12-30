'use strict';
/** Đọc kinh / thư giãn: từng câu hiện ra rồi tan đi, kèm nhạc nền và chuông xoay. */
App.sutra = (() => {
  const { $, audio } = App;
  const SECTIONS = [
    ['Lắng tâm', [
      'Ngồi thật thoải mái, thả lỏng đôi vai…',
      'Hít vào thật chậm, thở ra thật dài…',
      'Giây phút này, không cần làm gì cả.'
    ]],
    ['Tâm Kinh (trích)', [
      'Quán Tự Tại Bồ Tát, hành thâm Bát Nhã Ba La Mật Đa thời,',
      'chiếu kiến ngũ uẩn giai không, độ nhất thiết khổ ách.',
      'Sắc bất dị không, không bất dị sắc,',
      'sắc tức thị không, không tức thị sắc.',
      'Tâm vô quái ngại; vô quái ngại cố, vô hữu khủng bố.',
      'Yết đế, yết đế, ba la yết đế, ba la tăng yết đế, bồ đề tát bà ha.'
    ]],
    ['Ý kinh', [
      'Tâm không vướng mắc, nên không còn sợ hãi.',
      'Mọi thứ đến rồi đi, như mây trôi qua bầu trời.'
    ]],
    ['Chú bình an', [
      'Án Ma Ni Bát Mê Hồng',
      'Nam mô Đại Từ Đại Bi Quán Thế Âm Bồ Tát.',
      'Nguyện cho tâm con được an, thân con được khỏe.',
      'Nguyện cho người con thương được bình yên.'
    ]],
    ['Lời Ông Địa', [
      'Cười một cái đi con, chuyện đâu còn có đó!',
      'Việc hôm nay làm được bao nhiêu, quý bấy nhiêu.',
      'Uống miếng nước, duỗi cái lưng, rồi mình làm tiếp nghen.'
    ]],
    ['Lời Thần Tài', [
      'Tâm có an thì lộc mới bền.',
      'Của cải lớn nhất là một ngày thảnh thơi.'
    ]],
    ['Hít thở', [
      'Hít vào… tôi thấy lòng mình lắng dịu.',
      'Thở ra… tôi buông hết những âu lo.',
      'Mọi chuyện rồi sẽ ổn.'
    ]]
  ];
  const LINES = SECTIONS.flatMap(([title, lines]) => lines.map((line, i) => ({ title, line, first: i === 0 })));
  const FADE = 1100;
  const IDLE = { title: 'Lời nhắn hôm nay', line: 'Tâm an vạn sự an. Bấm “Đọc kinh” để thư giãn.' };

  const box = $('#sutra');
  const titleEl = $('#sutraTitle');
  const lineEl = $('#sutraLine');
  const button = $('#btnSutra');
  let index = 0;
  let timer = null;
  let startedMusic = false;
  let on = false;

  const readingTime = (line) => Math.max(4200, 2200 + line.length * 75);

  function swap({ title, line }, then) {
    clearTimeout(timer);
    box.classList.remove('visible');
    timer = setTimeout(() => {
      titleEl.textContent = title;
      lineEl.textContent = line;
      box.classList.add('visible');
      then?.();
    }, FADE);
  }

  function next() {
    const item = LINES[index];
    index = (index + 1) % LINES.length;
    swap(item, () => {
      if (item.first) audio.bowl();
      timer = setTimeout(next, FADE + readingTime(item.line));
    });
  }

  function setOn(value) {
    if (value === on) return;
    on = value;
    button.setAttribute('aria-pressed', String(on));
    button.classList.toggle('active', on);
    box.classList.toggle('reading', on);
    box.title = on ? 'Bấm để sang câu tiếp theo' : '';
    if (on) {
      index = 0;
      startedMusic = !audio.musicOn;
      if (startedMusic) audio.startMusic();
      next();
    } else {
      if (startedMusic) audio.stopMusic();
      swap(IDLE);
    }
  }

  titleEl.textContent = IDLE.title;
  lineEl.textContent = IDLE.line;
  box.classList.add('visible');
  button.addEventListener('click', () => setOn(!on));
  box.addEventListener('click', () => { if (on) next(); });

  return { setOn, LINES, get on() { return on; } };
})();
