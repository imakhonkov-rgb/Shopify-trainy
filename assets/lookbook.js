document.addEventListener('DOMContentLoaded', function() {
  const modal = document.querySelector('.lookbook-modal');
  const openBtn = document.getElementById('open-lookbook');
  const closeBtn = document.getElementById('close-lookbook');
  const mainImage = document.getElementById('main-lookbook-image');
  const mainLink = document.getElementById('main-lookbook-link');

  if (!modal || !openBtn) return;

  const updatePreview = (card) => {
    if (!card || !mainImage || !mainLink) return;
    const linkElement = card.querySelector('.product-card-item__link');
    if (!linkElement) return;

    const newImg = card.getAttribute('data-image');
    const newUrl = linkElement.getAttribute('href');

    mainImage.src = newImg;
    mainLink.href = newUrl;
  };

  // open modal function
  openBtn.addEventListener('click', function() {
    modal.classList.add('is-active');
    document.body.style.overflow = 'hidden';

    const firstCard = modal.querySelector('.product-card-item');
    updatePreview(firstCard);
  });

  // close modal function
  closeBtn.addEventListener('click', function() {
    modal.classList.remove('is-active');
    document.body.style.overflow = '';
  });

  // Change preview on hover
  const listContainer = modal.querySelector('.lookbook-products-list');

  if (listContainer) {
    ['mouseover', 'focusin'].forEach(eventType => {
      listContainer.addEventListener(eventType, function(e) {
        const card = e.target.closest('.product-card-item');
        if (card) {
          updatePreview(card);
        }
      });
    });
  }
  
  // backdrop click to close modal
  window.addEventListener('click', (e) => {
    if (e.target == modal) {
      document.body.style.overflow = '';
    }
  });

  // ESC key to close modal
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('is-active')) {
      closeModal();
    }
  });

  // Add to cart function
  const addToCart = (variantId) => {
    let formData = {
      'items': [{
        'id': variantId,
        'quantity': 1
      }]
    };

    fetch(window.Shopify.routes.root + 'cart/add.js', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData)
    })
    .then(response => response.json())
    .then(data => {
      if (document.querySelector('cart-notification') || document.querySelector('cart-drawer')) {
        document.dispatchEvent(new CustomEvent('cart:updated', {
          detail: { cart: data }
        }));
      }
      alert('Added to cart!');
    })
    .catch((error) => console.error('Error:', error));
  };

  modal.addEventListener('click', function(e) {
    if (e.target.closest('.quick-add-submit')) {
      const btn = e.target.closest('.quick-add-submit');
      const container = btn.closest('.product-card-item__form');
      let variantId;

      if (container.querySelector('.variant-select')) {
        variantId = container.querySelector('.variant-select').value;
      } else {
        variantId = btn.getAttribute('data-variant-id');
      }

      if (variantId) addToCart(variantId);
    }
  });
  
  // focus/hover on product cards to update preview
  ['mouseover', 'focusin'].forEach(eventType => {
    modal.querySelector('.lookbook-products-list').addEventListener(eventType, function(e) {
      const card = e.target.closest('.product-card-item');
      if (card) updatePreview(card);
    });
  });

});