(() => {
  function initCareers() {
    const portfolioInput = document.getElementById('c-portfolio');
    if (!portfolioInput) return;

    portfolioInput.addEventListener('blur', () => {
      const val = portfolioInput.value.trim();
      if (!val) return;
      if (!/^https?:\/\//i.test(val) && val.includes('.')) {
        portfolioInput.value = `https://${val}`;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCareers);
  } else {
    initCareers();
  }
})();
