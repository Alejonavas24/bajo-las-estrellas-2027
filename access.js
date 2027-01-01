const moon = `
  <svg class="access-moon" viewBox="0 0 136 63" aria-hidden="true" fill="none"
       stroke="currentColor" stroke-width="1.25" stroke-linejoin="round">
    <path d="M72 8a24 24 0 1 0 19 36A26 26 0 0 1 72 8Z" fill="currentColor" fill-opacity=".08"/>
    <path d="M86 11q1 10 9 11-8 1-9 11-1-10-9-11 8-1 9-11ZM29 28q.8 7 6 8-5.2 1-6 8-.8-7-6-8 5.2-1 6-8ZM110 32q.5 5 5 6-4.5 1-5 6-.5-5-5-6 4.5-1 5-6Z"/>
    <g fill="currentColor" stroke="none">
      <circle cx="40" cy="13" r="1.4"/><circle cx="99" cy="49" r="1"/>
      <circle cx="15" cy="23" r="1"/><circle cx="122" cy="21" r="1.5"/>
    </g>
  </svg>`;

function passwordField(id, label, autocomplete) {
  return `
    <div class="access-field">
      <label for="${id}">${label}</label>
      <div class="access-password">
        <input type="password" id="${id}" name="${id}" autocomplete="${autocomplete}"
          minlength="12" maxlength="72" required spellcheck="false"
          ${autocomplete === 'new-password' ? 'aria-describedby="access-length"' : ''}>
        <button type="button" class="access-toggle" aria-controls="${id}"
          aria-label="Mostrar ${label.toLowerCase()}" data-field="${label.toLowerCase()}">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="1.65" stroke-linecap="round" aria-hidden="true">
            <path d="M2 12Q12-4 22 12Q12 28 2 12Z"/><circle cx="12" cy="12" r="3.3"/>
            <path class="access-slash" d="M4 4 20 20"/>
          </svg>
        </button>
      </div>
      ${id === 'access-pass' && autocomplete === 'new-password'
        ? '<small id="access-length">Usa entre 12 y 72 caracteres.</small>' : ''}
    </div>`;
}

export function mountAccess(root, { activate, previewFinal, submit }) {
  const action = activate ? 'Crear mi acceso' : 'Iniciar sesión';
  const page = document.createElement('section');
  page.className = 'access';
  page.setAttribute('aria-labelledby', 'access-title');
  page.innerHTML = `
    <div class="access-panel">
      ${moon}
      <h1 id="access-title">Bajo las estrellas</h1>
      <p class="access-intro">${activate
        ? 'Crea tu acceso privado. Este enlace de activación solo se puede usar una vez.'
        : previewFinal ? 'Inicia sesión para ver la canción y el bono antes de medianoche.' : 'Entra para preparar tu regalo.'}</p>
      <form novalidate>
        <div class="access-field">
          <label for="access-user">Usuario</label>
          <input type="text" id="access-user" name="username" autocomplete="username"
            autocapitalize="none" autocorrect="off" spellcheck="false" required
            minlength="4" maxlength="40" pattern="[A-Za-z0-9\\-]{4,40}"
            ${activate ? 'aria-describedby="access-format"' : ''}>
          ${activate ? '<small id="access-format">De 4 a 40 caracteres. Usa letras sin acentos (a–z), números o guiones.</small>' : ''}
        </div>
        ${passwordField('access-pass', 'Contraseña', activate ? 'new-password' : 'current-password')}
        ${activate ? passwordField('access-repeat', 'Repite la contraseña', 'new-password') : ''}
        <p class="access-error" id="access-error" role="alert"></p>
        <button class="access-action" type="submit">${action}</button>
      </form>
    </div>`;
  root.replaceChildren(page);

  const form = page.querySelector('form');
  const username = form.querySelector('#access-user');
  const password = form.querySelector('#access-pass');
  const repeat = form.querySelector('#access-repeat');
  const message = form.querySelector('.access-error');
  const button = form.querySelector('.access-action');
  const toggles = form.querySelectorAll('.access-toggle');

  for (const toggle of toggles) {
    const input = toggle.previousElementSibling;
    const field = input === repeat ? 'confirmación de contraseña' : toggle.dataset.field;
    const setVisibility = visible => {
      input.type = visible ? 'text' : 'password';
      toggle.setAttribute('aria-label', (visible ? 'Ocultar ' : 'Mostrar ') + field);
    };
    setVisibility(false);
    toggle.addEventListener('click', () => setVisibility(input.type === 'password'));
  }

  function clearError() {
    message.textContent = '';
    for (const input of form.querySelectorAll('[aria-invalid]')) {
      input.removeAttribute('aria-invalid');
      input.removeAttribute('aria-errormessage');
    }
  }

  function invalid(input, reason) {
    message.textContent = reason;
    input.setAttribute('aria-invalid', 'true');
    input.setAttribute('aria-errormessage', message.id);
    input.focus();
  }

  form.addEventListener('input', clearError);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    clearError();
    const user = username.value.trim();
    if (!/^[A-Za-z0-9-]{4,40}$/.test(user)) {
      return invalid(username, 'Usa entre 4 y 40 letras (a–z), números o guiones en tu usuario.');
    }
    username.value = user.toLowerCase();
    if (password.value.length < 12 || password.value.length > 72) {
      return invalid(password, 'Tu contraseña debe tener entre 12 y 72 caracteres.');
    }
    if (repeat && repeat.value !== password.value) {
      return invalid(repeat, 'Las contraseñas no coinciden. Vuelve a escribir la segunda.');
    }

    const busy = active => {
      for (const control of form.elements) control.disabled = active;
      button.textContent = active ? (activate ? 'Creando acceso…' : 'Entrando…') : action;
      button.setAttribute('aria-busy', String(active));
    };
    busy(true);
    try {
      await submit(username.value, password.value);
    } catch (error) {
      busy(false);
      message.textContent = error?.message || 'No se pudo completar la solicitud. Vuelve a intentarlo.';
      button.focus();
    }
  });
}
