/* Lịch khai giảng: đọc assets/class-data.json và hiện thẻ lớp vào [data-schedule="<khoá>"].
   Chưa có lớp nào thì giữ nguyên nội dung mặc định (mời để lại thông tin nhận lịch). */
(function(){
  'use strict';
  var box = document.querySelector('[data-schedule]');
  if(!box) return;
  var course = box.getAttribute('data-schedule');
  var src = (document.currentScript && document.currentScript.src || '').replace(/course\.js.*$/, '') + 'class-data.json';
  var WD = ['CN','T2','T3','T4','T5','T6','T7'];

  function vnToday(){
    var d = new Date(Date.now() + 7 * 3600e3);
    return d.toISOString().slice(0, 10);
  }
  function dmy(s){ var p = s.split('-'); return p[2] + '/' + p[1]; }
  function wd(s){ var p = s.split('-'); return WD[new Date(Date.UTC(+p[0], p[1] - 1, +p[2])).getUTCDay()]; }
  function money(n){ return Number(n).toLocaleString('vi-VN') + 'đ'; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }

  function price(c, today){
    var tiers = (c.tiers || []).filter(function(t){ return t[0] >= today; }).sort(function(a, b){ return a[0] < b[0] ? -1 : 1; });
    return tiers.length ? { now:tiers[0][1], until:tiers[0][0] } : { now:c.fullPrice };
  }

  function card(c, today){
    var full = c.status === 'full';
    var p = price(c, today);
    var first = c.sessions[0][0];
    var tag = full ? '<span class="tag off">Đã đủ học viên</span>'
      : (c.left != null && c.left <= 3) ? '<span class="tag hot">Còn ' + esc(c.left) + ' chỗ</span>'
      : c.note ? '<span class="tag hot">' + esc(c.note) + '</span>'
      : (c.left != null ? '<span class="tag">Còn ' + esc(c.left) + ' chỗ</span>' : '<span class="tag">Đang nhận</span>');
    var rows = c.sessions.map(function(s, i){
      return '<li><span>Buổi ' + (i + 1) + ' · ' + wd(s[0]) + ' ' + dmy(s[0]) + '</span><span>' + esc(s[1]) + '</span></li>';
    }).join('');
    var label = (c.name || 'Lớp') + ' · khai giảng ' + dmy(first);
    return '<article class="cls' + (full ? ' is-full' : '') + '">' +
      '<div class="top"><h3>' + esc(c.name || 'Lớp mới') + '</h3>' + tag + '</div>' +
      '<ol>' + rows + '</ol>' +
      (c.location ? '<p class="loc">📍 ' + esc(c.location) + '</p>' : '') +
      (full ? '' : '<div class="price"><b>' + money(p.now) + '</b>' + (p.now < c.fullPrice ? '<s>' + money(c.fullPrice) + '</s>' : '') +
        (p.until ? '<span class="until">Giá ưu đãi đến hết ' + dmy(p.until) + '</span>' : '') + '</div>') +
      '<a href="#dang-ky" class="btn ' + (full ? 'btn-ghost' : 'btn-primary') + '" data-class="' + esc(label) + '">' +
        (full ? 'Báo tôi lớp sau' : 'Giữ chỗ lớp này') + '</a>' +
      '</article>';
  }

  function pick(label){
    var f = document.getElementById('regForm');
    if(!f) return;
    var note = f.querySelector('[name="note"]');
    if(note && note.value.indexOf(label) < 0) note.value = ('Muốn giữ chỗ: ' + label + '\n' + note.value).trim();
  }

  fetch(src + '?d=' + vnToday(), { cache:'no-cache' }).then(function(r){ return r.json(); }).then(function(data){
    var today = vnToday();
    var list = (data.classes || []).filter(function(c){
      return c.course === course && c.sessions && c.sessions.length && c.sessions[c.sessions.length - 1][0] >= today;
    }).sort(function(a, b){ return a.sessions[0][0] < b.sessions[0][0] ? -1 : 1; });
    if(!list.length) return;
    box.innerHTML = '<div class="sched">' + list.map(function(c){ return card(c, today); }).join('') + '</div>';
    box.addEventListener('click', function(e){
      var a = e.target.closest('[data-class]');
      if(a) pick(a.getAttribute('data-class'));
    });
    var open = list.filter(function(c){ return c.status !== 'full'; })[0];
    if(open){
      document.querySelectorAll('[data-next-class]').forEach(function(el){
        el.textContent = 'Khai giảng ' + dmy(open.sessions[0][0]);
        el.hidden = false;
      });
    }
  }).catch(function(){});
})();
