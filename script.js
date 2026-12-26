/* NourCare Hospital - page interactions */
(() => {
  'use strict';

  const menuButton = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('.primary-nav');

  // Mobile navigation toggle.
  if (menuButton && navigation) {
    menuButton.addEventListener('click', () => {
      const isOpen = navigation.classList.toggle('open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'إغلاق القائمة' : 'فتح القائمة');
    });

    navigation.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navigation.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'فتح القائمة');
      });
    });
  }

  // Highlight the current page in the main navigation.
  const currentPage = document.body.dataset.page;
  if (currentPage) {
    document.querySelectorAll('.primary-nav a[data-page]').forEach((link) => {
      if (link.dataset.page === currentPage) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  // Current year in the footer.
  document.querySelectorAll('[data-year]').forEach((element) => {
    element.textContent = String(new Date().getFullYear());
  });

  // Back-to-top button.
  const topButton = document.querySelector('.back-to-top');
  if (topButton) {
    const updateTopButton = () => topButton.classList.toggle('visible', window.scrollY > 420);
    window.addEventListener('scroll', updateTopButton, { passive: true });
    updateTopButton();
    topButton.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // Accessible toast helper.
  const toast = document.querySelector('.toast');
  let toastTimer;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3600);
  };

  // Doctor search and specialty filter.
  const doctorSearch = document.querySelector('#doctor-search');
  const specialtyFilter = document.querySelector('#specialty-filter');
  const doctorList = document.querySelector('#doctor-list');
  if (doctorSearch && specialtyFilter && doctorList) {
    const cards = Array.from(doctorList.querySelectorAll('.doctor-card'));
    const count = document.querySelector('#doctor-count');
    const empty = document.querySelector('#doctor-empty');
    const filterDoctors = () => {
      const query = doctorSearch.value.trim().toLocaleLowerCase('ar');
      const specialty = specialtyFilter.value;
      let visible = 0;
      cards.forEach((card) => {
        const name = (card.dataset.name || '').toLocaleLowerCase('ar');
        const dataSpecialty = card.dataset.specialty || '';
        const matchesQuery = !query || name.includes(query) || dataSpecialty.toLocaleLowerCase('ar').includes(query);
        const matchesSpecialty = specialty === 'all' || dataSpecialty === specialty;
        const show = matchesQuery && matchesSpecialty;
        card.hidden = !show;
        if (show) visible += 1;
      });
      if (count) count.textContent = `${visible} ${visible === 1 ? 'طبيب' : 'أطباء'}`;
      if (empty) empty.hidden = visible !== 0;
    };
    doctorSearch.addEventListener('input', filterDoctors);
    specialtyFilter.addEventListener('change', filterDoctors);
  }

  // Prevent selecting an appointment date in the past.
  const appointmentDate = document.querySelector('#appointment-form input[name="date"]');
  if (appointmentDate) {
    const localDate = new Date();
    const offset = localDate.getTimezoneOffset();
    const today = new Date(localDate.getTime() - offset * 60000).toISOString().slice(0, 10);
    appointmentDate.min = today;
  }

  // Demo appointment form. It stores only in this browser and does not send to a hospital.
  const appointmentForm = document.querySelector('#appointment-form');
  if (appointmentForm) {
    appointmentForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!appointmentForm.reportValidity()) return;
      const formData = new FormData(appointmentForm);
      const request = {
        name: String(formData.get('name') || '').trim(),
        department: String(formData.get('department') || ''),
        date: String(formData.get('date') || ''),
        time: String(formData.get('time') || ''),
        createdAt: new Date().toISOString()
      };
      try {
        const saved = JSON.parse(localStorage.getItem('nourcare-demo-appointments') || '[]');
        saved.push(request);
        localStorage.setItem('nourcare-demo-appointments', JSON.stringify(saved));
      } catch (error) {
        // The page still confirms the demo interaction if local storage is unavailable.
      }
      const feedback = document.querySelector('#appointment-feedback');
      if (feedback) feedback.textContent = `تم تسجيل طلب تجريبي باسم ${request.name}. هذه ليست عملية حجز حقيقية.`;
      showToast('تم استلام طلبك التجريبي بنجاح.');
      appointmentForm.reset();
      appointmentDate.min = todayString();
    });
  }

  // Demo contact form.
  const contactForm = document.querySelector('#contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!contactForm.reportValidity()) return;
      const feedback = document.querySelector('#contact-feedback');
      if (feedback) feedback.textContent = 'شكرًا لرسالتك! تم اختبار النموذج بنجاح، ولم يتم إرسال بياناتك إلى خادم.';
      showToast('تم استلام الرسالة التجريبية.');
      contactForm.reset();
    });
  }

  function todayString() {
    const date = new Date();
    const offset = date.getTimezoneOffset();
    return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10);
  }
})();
