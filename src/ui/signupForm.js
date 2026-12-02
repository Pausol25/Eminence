import { isValidEmail, toJsonpUrl, cleanMessage } from '../lib/signup.js';

// The "Get on the list" form. It talks to Mailchimp directly from the browser (JSONP), so the
// visitor never leaves the page and the form keeps the site's own look.
//
// States: idle → sending (button disabled) → success / already subscribed / error. Every path ends
// with the button usable again (except success), so it can never get stuck.
// With no Mailchimp URL configured (content.mailchimpAction = null) it runs in DEMO mode: it pretends
// to succeed after a moment and shows a small "demo" tag, so the design can be reviewed before the
// account exists.
const MSG = {
  invalid: 'Enter a valid email address.',
  consent: 'Tick the box to agree to receive emails.',
  success: 'You’re almost in. Check your inbox to confirm.',
  already: 'You’re already on the list.',
  failed: 'Something went wrong. Try again.',
};

export function mountSignupForm(form, { action }) {
  const email = form.querySelector('input[type="email"]');
  const consent = form.querySelector('input[type="checkbox"]');
  const button = form.querySelector('button');
  const status = form.querySelector('.signup__status');
  const label = button.textContent;
  let sending = false;

  if (!action) form.classList.add('is-demo');

  const show = (text, kind) => {
    status.textContent = text;
    status.dataset.kind = kind; // styles: error / success
  };
  const done = (kind, text) => {
    sending = false;
    button.disabled = false;
    button.textContent = label;
    show(text, kind);
    if (kind === 'success') form.classList.add('is-done');
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (sending) return; // ignore double clicks
    if (!isValidEmail(email.value)) return show(MSG.invalid, 'error'), email.focus();
    if (!consent.checked) return show(MSG.consent, 'error'), consent.focus();

    sending = true;
    button.disabled = true;
    button.textContent = 'Sending…';
    show('', '');

    if (!action) {
      setTimeout(() => done('success', MSG.success), 800); // demo mode
      return;
    }

    // JSONP: Mailchimp calls window[callback](data) from a <script> we add to the page.
    const callback = `__eminence_${Date.now()}`;
    const script = document.createElement('script');
    const cleanup = () => {
      clearTimeout(timer);
      delete window[callback];
      script.remove();
    };
    const timer = setTimeout(() => (cleanup(), done('error', MSG.failed)), 10000);
    window[callback] = (data) => {
      cleanup();
      if (data.result === 'success') return done('success', MSG.success);
      const msg = cleanMessage(data.msg || '');
      if (/already subscribed/i.test(msg)) return done('success', MSG.already);
      done('error', msg || MSG.failed);
    };
    script.onerror = () => (cleanup(), done('error', MSG.failed));
    script.src = toJsonpUrl(action, { EMAIL: email.value.trim() }, callback);
    document.body.appendChild(script);
  });
}
