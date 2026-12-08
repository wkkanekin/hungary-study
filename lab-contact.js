'use strict';

(() => {
  const form = document.getElementById('contactForm');
  const type = document.getElementById('inquiryType');
  const studentFields = document.getElementById('studentContactFields');
  const university = document.getElementById('cf_uni');
  const year = document.getElementById('cf_year');
  const note = document.getElementById('contactNote');
  const { lab, recipient } = form.dataset;

  function updateType() {
    const student = type.value === 'student';
    studentFields.hidden = !student;
    university.required = year.required = student;
    note.textContent = student
      ? '大学・課程・相談できるテーマをお知らせください。登録条件や掲載内容は運営と確認します。'
      : 'サービスや運営へのお問い合わせ用です。相談の予約・申込は各サービスの案内からお願いします。';
  }

  type.addEventListener('change', updateType);
  updateType();

  document.querySelectorAll('[data-contact-student]').forEach(link => {
    link.addEventListener('click', () => {
      type.value = 'student';
      updateType();
    });
  });

  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;

    const values = new FormData(form);
    const purpose = type.selectedOptions[0].text;
    const body = [
      lab + ' お問い合わせ',
      '用件：' + purpose,
      'お名前：' + values.get('name'),
      '返信先メールアドレス：' + values.get('email'),
      ...(type.value === 'student'
        ? ['大学：' + values.get('university'), '学年・課程：' + values.get('year')]
        : []),
      '本文：\n' + values.get('message'),
    ].join('\n');

    const compose = new URL('https://mail.google.com/mail/u/0/');
    compose.search = new URLSearchParams({
      view: 'cm', fs: '1', tf: '1', to: recipient, su: '【' + lab + '】' + purpose, body,
    });
    const chooser = new URL('https://accounts.google.com/AccountChooser');
    chooser.search = new URLSearchParams({ service: 'mail', continue: compose.href });
    window.location.assign(chooser.href);
  });
})();
