'use strict';
/** Những câu nổi lên khi gõ mõ: động viên người đi làm, nhắc làm điều lành. */
App.phrases = (() => {
  // Câu ngắn, xen giữa các câu dài cho nhẹ mắt
  const SHORT = [
    'Tâm An', 'Bớt Căng Thẳng', 'Công Đức +1', 'Thả Lỏng Nào', 'Tài Lộc +1', 'Mọi Chuyện Sẽ Ổn',
    'Bình An +1', 'May Mắn +1', 'Kiên Nhẫn +1', 'Từ Bi +1', 'Năng Lượng +1', 'Nụ Cười +1',
    'Phước Lành +1', 'Trí Tuệ +1', 'Sức Khỏe +1', 'Bớt Giận +1'
  ];
  const LONG = [
    // Động lực làm việc
    'Việc khó đến đâu, gỡ từng chút một', 'Hôm nay cố gắng, mai này thảnh thơi', 'Làm việc tử tế là đang tích đức',
    'Bạn đang làm tốt hơn bạn nghĩ', 'Chậm mà chắc, vẫn là tiến lên', 'Xong một việc nhỏ cũng đáng khen',
    'Deadline rồi cũng qua, sức khỏe ở lại', 'Sai thì sửa, đừng tự trách mình', 'Tập trung một việc, lòng nhẹ mười phần',
    'Công sức của bạn không hề vô ích', 'Khó hôm nay, giỏi ngày mai', 'Mỗi email tử tế là một hạt giống lành',
    'Họp ít thôi, hiểu nhau nhiều hơn', 'Người có tâm, việc ắt có tầm', 'Bình tĩnh là siêu năng lực của bạn',
    'Bắt đầu thôi, năm phút cũng được', 'Lương tâm yên, lương tháng cũng vui', 'Được góp ý là được lớn thêm',
    // Tích đức nơi công sở
    'Giúp đồng nghiệp một tay, phước dày thêm', 'Một lời cảm ơn, ấm cả văn phòng', 'Nhường nhau một bước, rộng cả lối đi',
    'Nói lời hay, ngày thêm đẹp', 'Không nói xấu ai, tâm nhẹ như mây', 'Khen thật lòng một người hôm nay nhé',
    'Lắng nghe cũng là một cách cho đi', 'Chỉ việc cho người mới, đức nở thành hoa', 'Giữ lời hứa là giữ phúc của mình',
    'Tắt đèn khi ra về, cũng là việc thiện', 'Bớt một ly nhựa, thêm một mầm xanh', 'Tha thứ cho người, nhẹ lòng cho mình',
    'Chào bác bảo vệ, ngày vui gấp đôi', 'Của cho không bằng cách cho', 'Gieo việc lành, gặt an vui',
    'Tiền kiếm sạch, ngủ thật ngon',
    // Chăm sóc bản thân
    'Uống ngụm nước đi bạn ơi', 'Thả vai xuống, thở thật sâu', 'Nhìn xa một chút cho mắt nghỉ',
    'Đứng dậy vươn vai một cái nào', 'Hít vào bình an, thở ra muộn phiền', 'Buông điều không giữ được',
    'Hôm nay bạn đã đủ tốt rồi', 'Về nhà ăn cơm với gia đình nhé', 'Gọi cho ba mẹ một cuộc đi',
    'Sếp có nóng, mình vẫn mát', 'Cơn giận qua đi, tình người ở lại', 'Ngủ sớm một hôm, tươi cả tuần',
    'Biết đủ là giàu, biết dừng là khỏe', 'Tâm sáng thì đường nào cũng sáng'
  ];
  // Câu theo giờ giấc, thỉnh thoảng mới xuất hiện
  const timely = (now) => {
    const hour = now.getHours();
    const list = [];
    if (hour >= 5 && hour < 10) list.push('Chào buổi sáng, hôm nay sẽ tốt lành', 'Mở máy, mở lòng, mở vận may');
    if (hour >= 11 && hour < 13) list.push('Trưa rồi, ăn no rồi hãy làm tiếp', 'Chợp mắt một chút cho khỏe nhé');
    if (hour >= 14 && hour < 17) list.push('Buồn ngủ thì gõ thêm vài tiếng mõ', 'Cố thêm chút nữa, sắp về rồi');
    if (hour >= 17 && hour < 19) list.push('Tan sở rồi, để công việc ở lại', 'Hôm nay vất vả rồi, cảm ơn bạn');
    if (hour >= 20 || hour < 5) list.push('Khuya rồi, nghỉ thôi bạn ơi', 'Việc để mai, giấc ngủ để hôm nay');
    if (now.getDay() === 1) list.push('Đầu tuần nhẹ nhàng, cả tuần hanh thông');
    if (now.getDay() === 5) list.push('Thứ Sáu rồi, cố nốt hôm nay nhé');
    return list;
  };

  /** Bốc lần lượt không lặp cho tới khi hết lượt rồi mới xáo lại. */
  function bag(source) {
    let rest = [];
    let last = null;
    return () => {
      if (!rest.length) {
        rest = [...source];
        for (let i = rest.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [rest[i], rest[j]] = [rest[j], rest[i]];
        }
        if (rest.length > 1 && rest[rest.length - 1] === last) rest.unshift(rest.pop());
      }
      last = rest.pop();
      return last;
    };
  }
  const short = bag(SHORT);
  const long = bag(LONG);
  let turn = 0;

  function next(now = new Date()) {
    turn++;
    if (turn % 12 === 0) {
      const list = timely(now);
      if (list.length) return list[Math.floor(Math.random() * list.length)];
    }
    return turn % 2 ? long() : short();
  }

  // Lời chúc ở các mốc trong ngày; tròn 108 thì có chuông xoay.
  const MILESTONES = { 9: 'Chín tiếng mõ, lòng đã nhẹ hơn', 27: 'Hai mươi bảy tiếng, tâm đang lắng', 54: 'Nửa chuỗi hạt rồi, giỏi quá!' };
  const milestone = (count) => (count % 108 === 0 ? 'Tròn 108 tiếng mõ, công đức viên mãn' : MILESTONES[count % 108] || null);

  return { next, milestone, SHORT, LONG };
})();
