(function () {
  var toastContainer = document.createElement('div');
  toastContainer.id = 'sse-toast-container';
  toastContainer.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;display:flex;flex-direction:column;gap:10px;';
  document.body.appendChild(toastContainer);

  function showToast(message, color) {
    var toast = document.createElement('div');
    toast.textContent = message;
    toast.style.cssText = 'background:' + (color || '#333') + ';color:#fff;padding:14px 24px;border-radius:8px;font-size:14px;font-weight:bold;box-shadow:0 4px 12px rgba(0,0,0,0.3);opacity:1;transition:opacity 0.5s;max-width:350px;cursor:pointer;';
    toast.addEventListener('click', function () {
      toast.style.opacity = '0';
      setTimeout(function () {
        toast.remove();
      }, 500);
    });
    toastContainer.appendChild(toast);
    setTimeout(function () {
      toast.style.opacity = '0';
      setTimeout(function () {
        toast.remove();
      }, 500);
    }, 5000);
  }

  var evtSource = new EventSource('/products/events');
  evtSource.onmessage = function (event) {
    try {
      var data = JSON.parse(event.data);
      var action = data.action;
      var product = data.product;
      var name = product ? product.name : 'Товар';

      if (action === 'created') {
        showToast('Новый товар добавлен: ' + name, '#27ae60');
      } else if (action === 'updated') {
        showToast('Товар обновлён: ' + name, '#3498db');
      } else if (action === 'deleted') {
        showToast('Товар удалён: ' + name, '#e74c3c');
      }
    } catch (e) {}
  };

  evtSource.onerror = function () {};
})();