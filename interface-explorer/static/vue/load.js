window.COMPONENTS = [];

document.addEventListener('DOMContentLoaded', function() {
  const { createApp } = Vue

  let app = createApp({});

  window.COMPONENTS.forEach(c => app.component(c.name, c));

  app.mount('#app');
});
