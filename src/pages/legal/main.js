const form = document.querySelector('[data-privacy-request-form]');
if (form) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const status = form.querySelector('[data-form-status]');
    const submit = form.querySelector('button[type="submit"]');
    const data = new FormData(form);
    const payload = Object.fromEntries(data.entries());
    if (payload.website) {
      status.textContent = 'Your request could not be submitted.';
      status.dataset.state = 'error';
      return;
    }
    submit.disabled = true;
    status.textContent = 'Submitting your request…';
    status.dataset.state = 'pending';
    try {
      const response = await fetch('/api/privacy-requests', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'The request could not be submitted.');
      form.reset();
      status.textContent = `Your request has been received. Reference: ${result.reference}. Our privacy contact will review it and may contact you to verify your identity.`;
      status.dataset.state = 'success';
    } catch (error) {
      status.textContent = error instanceof Error ? error.message : 'The request could not be submitted. Please email xg.y@outlook.com.';
      status.dataset.state = 'error';
    } finally {
      submit.disabled = false;
    }
  });
}
