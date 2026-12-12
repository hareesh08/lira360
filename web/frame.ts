const frame = document.querySelector<HTMLIFrameElement>('#app');
const notch = document.querySelector<HTMLInputElement>('#notch');
const buttons = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-screen]'));

if (!frame || !notch) {
  throw new Error('Preview shell is missing its frame or notch toggle');
}

function render() {
  const screen = document.body.dataset.screen ?? 'today';
  const insets = notch?.checked ? 1 : 0;
  frame!.src = `app.html?screen=${screen}&notch=${insets}`;
}

buttons.forEach(button => {
  button.addEventListener('click', () => {
    document.body.dataset.screen = button.dataset.screen ?? 'today';
    buttons.forEach(other => other.classList.toggle('active', other === button));
    render();
  });
});

notch.addEventListener('change', render);
render();
