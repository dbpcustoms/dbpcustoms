const WHATSAPP_NUMBER = "919592400575";
const products = {
  stickers: {
    name: "Premium Matte Vinyl Stickers",
    price: 48,
    image: "sticker-collection.png",
    category: "Stickers"
  },
  gel: {
    name: "Premium Gel Decals",
    price: 100,
    image: "premium-gel-decals.png",
    category: "Stickers"
  },
  pcr: {
    name: "PCR Light",
    price: 899,
    image: "pcr-light.png",
    category: "Accessories"
  },
  fixAntenna: {
    name: "Fix Antenna",
    price: 950,
    image: "fix-antenna.png",
    category: "Accessories"
  },
  antenna: {
    name: "Magnetic Car Antenna",
    price: 1050,
    image: "magnetic-antenna.png",
    category: "Accessories"
  },
  ak47: {
    name: "AK47 Car Hanging",
    price: 210,
    image: "ak47-car-hanging.png",
    category: "Accessories"
  },
  jersey: {
    name: "Customized Car Hanging",
    price: 250,
    image: "custom-jersey-keychain.png",
    category: "Accessories"
  },
  taiwanAntenna: {
    name: "Magnetic Antenna (Made in Taiwan, 4.6 FT)",
    price: 2750,
    image: "magnetic-antenna-new.png",
    category: "Accessories"
  },
  slimPlate: {
    name: "Slim Font Plate (Pair)",
    price: 1420,
    image: "slim-font-plate.png",
    category: "Accessories"
  },
  hsrpPlate: {
    name: "HSRP Style Plate (Pair)",
    price: 1420,
    image: "hsrp-style-plate.png",
    category: "Accessories"
  },
  boldPlate: {
    name: "BOLD Style Plate (Pair)",
    price: 1420,
    image: "bold-style-plate.png",
    category: "Accessories"
  },
  metalKeychain: {
    name: "Metal Keychain",
    price: 490,
    image: "metal-keychain.png",
    category: "Accessories"
  },
   heavyMetalLogos: {
    name: "Heavy Quality Metal Logos",
    price: 950,
    image: "heavy-metal-logos.png",
    category: "Accessories"
  },
  nagoyaAntenna: {
    name: "Non Magnetic Nagoya Antenna",
    price: 2450,
    image: "non-magnetic-nagoya-antenna.png",
    category: "Accessories"
  }
};
// Shared DBP CUSTOMS cart — saved across all pages.
const DBP_CART_KEY = "dbp_customs_cart";

function loadDBPCart() {
  try {
    const saved = JSON.parse(localStorage.getItem(DBP_CART_KEY) || "[]");

    if (!Array.isArray(saved)) return [];

    return saved.filter(item =>
      item &&
      typeof item.id === "string" &&
      Number.isFinite(Number(item.qty)) &&
      Number(item.qty) > 0 &&
      products[item.id]
    ).map(item => ({
      id: item.id,
      qty: Number(item.qty)
    }));
  } catch {
    return [];
  }
}

let cart = loadDBPCart();

function saveDBPCart() {
  localStorage.setItem(DBP_CART_KEY, JSON.stringify(cart));
}
let activeFilter = "all";
const $ = (selector) => document.querySelector(selector);
const money = (value) => "₹" + Number(value).toLocaleString("en-IN");

// Per-cart-line state for the desktop-only minus-control Easter egg.
function randomMinusPosition(item, bounds, previous = null) {
  const maxX = Math.max(0, bounds.width - 23);
  const maxY = Math.max(0, bounds.height - 23);
  let point = { x: Math.random() * maxX, y: Math.random() * maxY };
  // Prefer a clearly noticeable move when the slot has enough room.
  if (previous && maxX >= 120) {
    for (let tries = 0; tries < 16; tries++) {
      const candidate = { x: Math.random() * maxX, y: Math.random() * maxY };
      if (Math.hypot(candidate.x - previous.x, candidate.y - previous.y) >= Math.min(120, maxX * .55)) {
        point = candidate;
        break;
      }
    }
  }
  item.minusRecentPositions = [...(item.minusRecentPositions || []), point].slice(-2);
  return point;
}
function resetMinusState(item) {
  item.minusEscapes = 0;
  item.minusRecentPositions = [];
  item.minusX = null;
  item.minusY = null;
  item.minusCooldownUntil = 0;
}
function placeMinus(button, item, randomize = false) {
  const slot = button.closest('.qty-minus-slot');
  if (!slot) return;
  const bounds = { width: slot.clientWidth, height: slot.clientHeight };
  if (bounds.width < 24 || bounds.height < 24) return;
  // Keep the minus in its normal top-left position when the bag first renders.
  // Random destinations are selected only by the proximity-triggered escape handler.
  if (!Number.isFinite(item.minusX) || !Number.isFinite(item.minusY)) {
    item.minusX = 0;
    item.minusY = 0;
  } else {
    item.minusX = Math.max(0, Math.min(item.minusX, bounds.width - 23));
    item.minusY = Math.max(0, Math.min(item.minusY, bounds.height - 23));
  }
  button.style.left = `${item.minusX}px`;
  button.style.top = `${item.minusY}px`;
  button.style.transform = 'none';
}
function showMinusMotion(slot, from, to) {
  slot.querySelectorAll('.minus-motion-trail, .minus-destination').forEach(el => el.remove());
  const trail = document.createElement('span');
  trail.className = 'minus-motion-trail';
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  trail.style.left = `${from.x + 11.5}px`;
  trail.style.top = `${from.y + 11.5}px`;
  trail.style.width = `${Math.hypot(dx, dy)}px`;
  trail.style.transform = `rotate(${Math.atan2(dy, dx)}rad)`;
  slot.appendChild(trail);
  const marker = document.createElement('span');
  marker.className = 'minus-destination';
  marker.style.left = `${to.x + 11.5}px`;
  marker.style.top = `${to.y + 11.5}px`;
  slot.appendChild(marker);
  setTimeout(() => { trail.remove(); marker.remove(); }, 480);
}
$("#year").textContent = new Date().getFullYear();

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300);
}
function openCart() {
  $("#cartOverlay").hidden = false;
  document.body.style.overflow = "hidden";
  renderCart();
}
function closeCart() {
  $("#cartOverlay").hidden = true;
  document.body.style.overflow = "";
}
$("#cartOpen").addEventListener("click", openCart);
$("#cartClose").addEventListener("click", closeCart);
$("#cartCloseBackdrop").addEventListener("click", closeCart);
$("#menuToggle").addEventListener("click", () => $("#navLinks").classList.toggle("open"));
$("#navLinks").querySelectorAll("a").forEach(link => link.addEventListener("click", () => $("#navLinks").classList.remove("open")));

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach(b => b.classList.remove("active"));
    button.classList.add("active");
    activeFilter = button.dataset.filter;
    filterProducts();
  });
});
$("#searchInput").addEventListener("input", filterProducts);
function filterProducts() {
  const query = $("#searchInput").value.trim().toLowerCase();
  let visible = 0;
  document.querySelectorAll(".product-card").forEach(card => {
    const matchesFilter = activeFilter === "all" || card.dataset.category === activeFilter;
    const matchesSearch = card.dataset.name.toLowerCase().includes(query);
    card.hidden = !(matchesFilter && matchesSearch);
    if (!card.hidden) visible++;
  });
  $("#emptyState").hidden = visible !== 0;
}
// DIRECT WHATSAPP ORDER FOR VINYL STICKERS AND GEL DECALS
document.querySelectorAll("[data-whatsapp-order]").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.whatsappOrder;
    const product = products[id];

    if (!product) return;

    const message = `Hi DBP CUSTOMS! I want to order ${product.name} for ${money(product.price)}. Please share the ordering details.`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener"
    );
  });
});
document.querySelectorAll("[data-add]").forEach(button => {
  button.addEventListener("click", () => {
    const id = button.dataset.add;
    if (id === "jersey") {
      const message = "Hi DBP CUSTOMS! I'd like to order a Customized Car Hanging for ₹250 per piece. Please share customisation details.";
      window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
      return;
    }
    const existing = cart.find(item => item.id === id);
    if (existing) {
      existing.qty++;
      resetMinusState(existing);
       } else {
      const item = { id, qty: 1 };
      resetMinusState(item);
      cart.push(item);
    }

    saveDBPCart();
    openCart();
showToast(`${products[id].name} added to your bag`);
  });
});
function renderCart() {
  const count = cart.reduce((sum, item) => sum + item.qty, 0);
  $("#cartCount").textContent = count;
  $("#cartTitleCount").textContent = `(${count})`;
  const cartItems = $("#cartItems");
  if (!cart.length) {
    cartItems.innerHTML = '<p class="cart-empty">Your bag is empty. Find something for your ride.</p>';
  } else {
    cartItems.innerHTML = cart.map(item => {
      const product = products[item.id];
      return `<div class="cart-line">
        <img src="${product.image}" alt="">
        <div><h3>${product.name}</h3><p>${money(product.price)} each</p>
          <div class="qty-controls"><span class="qty-minus-slot" aria-label="Decrease quantity control area"><button class="qty-minus" data-qty="${item.id}" data-delta="-1" aria-label="Decrease quantity / remove at one">−</button></span><span class="qty-value">${item.qty}</span><button class="qty-plus" data-qty="${item.id}" data-delta="1" aria-label="Increase quantity">+</button></div>
        </div><strong>${money(product.price * item.qty)}</strong>
      </div>`;
    }).join("");
  }
  const subtotal = cart.reduce((sum, item) => sum + products[item.id].price * item.qty, 0);

  // Position each minus independently inside its own bounded interaction zone.
  cartItems.querySelectorAll('.qty-minus').forEach(button => {
    const item = cart.find(i => i.id === button.dataset.qty);
    if (item) placeMinus(button, item);
  });

  // Proximity-based escape: pointer movement triggers it before any click.
  const desktopMouse = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (desktopMouse && !reducedMotion) {
    let lastPointer = { x: -10000, y: -10000 };
    let pendingFrame = 0;
    cartItems.onpointermove = event => {
      if (event.pointerType && event.pointerType !== 'mouse') return;
      lastPointer = { x: event.clientX, y: event.clientY };
      if (pendingFrame) return;
      pendingFrame = requestAnimationFrame(() => {
        pendingFrame = 0;
        const buttons = cartItems.querySelectorAll('.qty-minus');
        for (const button of buttons) {
          const item = cart.find(i => i.id === button.dataset.qty);
          if (!item || item.minusEscapes >= 3 || performance.now() < (item.minusCooldownUntil || 0)) continue;
          const rect = button.getBoundingClientRect();
          const cx = rect.left + rect.width / 2;
          const cy = rect.top + rect.height / 2;
          if (Math.hypot(lastPointer.x - cx, lastPointer.y - cy) > 88) continue;
          const slot = button.closest('.qty-minus-slot');
          if (!slot) continue;
          const from = { x: item.minusX, y: item.minusY };
          const bounds = { width: slot.clientWidth, height: slot.clientHeight };
          const to = randomMinusPosition(item, bounds, from);
          if (Math.hypot(to.x - from.x, to.y - from.y) < 45 && bounds.width > 80) {
            to.x = Math.max(0, Math.min(bounds.width - 23, from.x < bounds.width / 2 ? bounds.width - 23 : 0));
            to.y = Math.max(0, Math.min(bounds.height - 23, Math.random() * (bounds.height - 23)));
            item.minusRecentPositions[item.minusRecentPositions.length - 1] = { ...to };
          }
          item.minusEscapes++;
          item.minusCooldownUntil = performance.now() + 500;
          item.minusX = to.x;
          item.minusY = to.y;
          showMinusMotion(slot, from, to);
          button.classList.add('minus-escape-nudge');
          button.style.left = `${to.x}px`;
          button.style.top = `${to.y}px`;
          setTimeout(() => button.classList.remove('minus-escape-nudge'), 480);
          break;
        }
      });
    };
  } else {
    cartItems.onpointermove = null;
  }

  cartItems.querySelectorAll('[data-qty]').forEach(button => {
    button.addEventListener('click', event => {
      const item = cart.find(i => i.id === button.dataset.qty);
      if (!item) return;
      // Keyboard activation and touch always work normally; proximity escapes never intercept clicks.
      const delta = Number(button.dataset.delta);
            item.qty += delta;

      if (item.qty <= 0) {
        cart = cart.filter(i => i.id !== button.dataset.qty);
      }

      saveDBPCart();
renderCart();
      
    });
  });

  $("#cartSubtotal").textContent = money(subtotal);
}
$("#checkoutButton").addEventListener("click", () => {
  if (!cart.length) {
    showToast("Your bag is empty");
    return;
  }
  const subtotal = cart.reduce((sum, item) => sum + products[item.id].price * item.qty, 0);
  const lines = cart.map(item => `• ${products[item.id].name} × ${item.qty} — ${money(products[item.id].price * item.qty)}`);
const shipping = subtotal >= 2150
  ? "Eligible for free shipping (order ₹2,150 or above)."
  : "Please confirm shipping charges.";
  const message = `Hi DBP CUSTOMS! I'd like to place an order:\n\n${lines.join("\n")}\n\nSubtotal: ${money(subtotal)}\n${shipping}\n\nPlease confirm availability, delivery charges and payment/COD options.`;
  window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
});
renderCart();
// Play the hero video once per page load. Reveal the brand after the Fortuner
// has exited, then keep the final brand frame visible while the video stays ended.
const heroVideo = document.getElementById("heroVideo");
const heroBrandReveal = document.getElementById("heroBrandReveal");
if (heroVideo && heroBrandReveal) {
  const revealAt = 5.2; // timed to the supplied clip, after the Fortuner exits
  let revealShown = false;

  const showBrand = () => {
    if (revealShown) return;
    heroBrandReveal.classList.add("is-visible");
    heroBrandReveal.setAttribute("aria-hidden", "false");
    revealShown = true;
  };

  const syncBrandReveal = () => {
    if ((heroVideo.currentTime || 0) >= revealAt) showBrand();
  };

  heroVideo.addEventListener("timeupdate", syncBrandReveal);
  heroVideo.addEventListener("seeked", syncBrandReveal);
  heroVideo.addEventListener("playing", syncBrandReveal);

  // If the clip ends before the time-based reveal fires for any reason,
  // ensure the final brand state is still shown and the video does not replay.
  heroVideo.addEventListener("ended", showBrand);
}





// Stronger magnetic cursor response: buttons begin attracting the pointer
// before it reaches them, with a smooth pull from a wider distance.
(() => {
  const selectors = '.site-header nav a[href="#shop"], .site-header nav a[href="#about"], .site-header nav a[href="#contact"], .add-button, .shipping-band .button, .text-link, #contactWhatsapp';
 const targets = [...document.querySelectorAll(selectors)];

const hasMouse = window.matchMedia(
  '(hover: hover) and (pointer: fine)'
).matches;

if (!hasMouse) {
  targets.forEach(target => {
    target.addEventListener('touchstart', () => {
      target.style.transition = 'transform 160ms ease';
      target.style.transform = 'scale(1.04)';
    }, { passive: true });

    const resetTouchAnimation = () => {
      target.style.transform = '';

      setTimeout(() => {
        target.style.transition = '';
      }, 180);
    };

    target.addEventListener('touchend', resetTouchAnimation, {
      passive: true
    });

    target.addEventListener('touchcancel', resetTouchAnimation, {
      passive: true
    });
  });

  return;
}

  const defaultReach = 240;       // Header buttons keep their current comfortable range.
  const defaultStrength = 10;     // Restrained pull for the other buttons.
  targets.forEach(target => target.classList.add('magnetic-target'));

  let frame = null;
  let pointerX = -10000;
  let pointerY = -10000;

  window.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (frame) cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      targets.forEach(target => {
        const rect = target.getBoundingClientRect();
        const dx = pointerX - (rect.left + rect.width / 2);
        const dy = pointerY - (rect.top + rect.height / 2);
        const distance = Math.hypot(dx, dy);
        // Add to Bag gets a small boost so its attraction feels closer to the header links.
        const isAddToBag = target.matches('.add-button');
        const reach = isAddToBag ? 265 : defaultReach;
        const maxStrength = isAddToBag ? 11 : defaultStrength;

        if (distance >= reach) {
          target.style.transform = '';
          return;
        }

        // Smoothly taper the attraction as the pointer gets farther away.
        const influence = 1 - distance / reach;
        const strength = influence * influence * maxStrength;
        target.style.transform = `translate(${(dx / Math.max(distance, 1) * strength).toFixed(2)}px, ${(dy / Math.max(distance, 1) * strength).toFixed(2)}px)`;
      });
    });
  }, { passive: true });

  window.addEventListener('blur', () => {
    if (frame) cancelAnimationFrame(frame);
    targets.forEach(target => { target.style.transform = ''; });
  });
})();

// Subtle, one-time scroll reveals for a polished editorial feel.
// Elements stay hidden only until they approach the viewport; no large or bouncy motion.
(() => {
  const revealGroups = [
    [".intro > .section-kicker", "reveal-from-left"],
    [".intro h2", "reveal-from-left"],
    [".intro-description", "reveal-from-right"],
    [".shop-heading", "reveal-from-left"],
    [".shop-controls", "reveal-from-up"],
    [".product-card", "reveal-from-up"],
    [".shipping-band > :first-child", "reveal-from-left"],
    [".shipping-band > :nth-child(2)", "reveal-from-right"],
    [".shipping-band > .button", "reveal-from-up"],
    [".feature-photo", "reveal-from-left"],
    [".feature-copy", "reveal-from-right"],
    [".contact-inner > :first-child", "reveal-from-left"],
    [".contact-right", "reveal-from-right"]
  ];
  revealGroups.forEach(([selector, direction]) => {
    document.querySelectorAll(selector).forEach((element, index) => {
      element.classList.add("reveal-on-scroll", direction);
      if (element.matches(".product-card")) {
        element.style.setProperty("--reveal-delay", `${(index % 3) * 75}ms`);
      }
    });
  });

  const targets = document.querySelectorAll(".reveal-on-scroll");
  if (!("IntersectionObserver" in window)) {
    targets.forEach(element => element.classList.add("is-in-view"));
    return;
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in-view");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: "0px 0px -5% 0px" });
  targets.forEach(element => observer.observe(element));
})();
/* Open product images in a full-screen viewer */
(function () {
    let lightbox = document.querySelector(".image-lightbox");

    if (!lightbox) {
        lightbox = document.createElement("div");
        lightbox.className = "image-lightbox";
        lightbox.setAttribute("role", "dialog");
        lightbox.setAttribute("aria-modal", "true");
        lightbox.setAttribute("aria-label", "Enlarged product image");

        lightbox.innerHTML = `
            <button class="image-lightbox-close"
                    type="button"
                    aria-label="Close image">&times;</button>
            <img src="" alt="Enlarged product">
        `;

        document.body.appendChild(lightbox);
    }

    const largeImage = lightbox.querySelector("img");
    const closeButton = lightbox.querySelector(".image-lightbox-close");

    function closeLightbox() {
        lightbox.classList.remove("is-open");
        largeImage.src = "";
        document.body.style.overflow = "";
    }

    document.addEventListener("click", function (event) {
        const imageLink = event.target.closest(".product-image");

        if (!imageLink) return;

        const productImage = imageLink.querySelector("img");

        if (!productImage) return;

        event.preventDefault();

        largeImage.src = productImage.currentSrc || productImage.src;
        largeImage.alt = productImage.alt || "Enlarged product image";

        lightbox.classList.add("is-open");
        document.body.style.overflow = "hidden";
    });

    closeButton.addEventListener("click", closeLightbox);

    lightbox.addEventListener("click", function (event) {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
            closeLightbox();
        }
    });
})();





document.addEventListener("DOMContentLoaded", function () {
    const garage = document.getElementById("dbpCustomizer");

    if (!garage || garage.dataset.initialized === "true") return;
    garage.dataset.initialized = "true";

    const scene = document.getElementById("dbpGarageScene");
    const plateInput = document.getElementById("dbpPlateInput");
    const svgPlate = document.getElementById("dbpSvgPlate");
    const status = document.getElementById("dbpSceneStatus");
    const glowButton = document.getElementById("dbpGlowToggle");
    const lightsButton = document.getElementById("dbpLightsToggle");

    function updateStatus(message) {
        if (status) status.textContent = message;
    }

    // PAINT COLOURS
    garage.querySelectorAll(".dbp-paint").forEach(function (button) {
        button.addEventListener("click", function () {
            garage.style.setProperty("--dbp-car-color", button.dataset.color);

            garage.querySelectorAll(".dbp-paint").forEach(function (item) {
                const selected = item === button;
                item.classList.toggle("active", selected);
                item.setAttribute("aria-pressed", String(selected));
            });

            updateStatus("PAINT UPDATED");
        });
    });

    // WHEEL STYLES
    garage.querySelectorAll(".dbp-option[data-wheel]").forEach(function (button) {
        button.addEventListener("click", function () {
            garage.dataset.wheel = button.dataset.wheel;

            garage.querySelectorAll(".dbp-option[data-wheel]").forEach(function (item) {
                const selected = item === button;
                item.classList.toggle("active", selected);
                item.setAttribute("aria-pressed", String(selected));
            });

            updateStatus("WHEELS: " + button.dataset.wheel.toUpperCase());
        });
    });

    // NUMBER PLATE
    if (plateInput && svgPlate) {
        plateInput.addEventListener("input", function () {
            const value = plateInput.value.trim().slice(0, 10);
            svgPlate.textContent = value || "DBP";
            updateStatus("PLATE UPDATED");
        });
    }

    // NEON UNDERGLOW
    if (glowButton) {
        glowButton.addEventListener("click", function () {
            const enabled = garage.classList.toggle("dbp-glow-on");
            glowButton.setAttribute("aria-pressed", String(enabled));
            updateStatus(enabled ? "NEON ACTIVATED" : "NEON OFF");
        });
    }

    // GARAGE LIGHTING
    if (lightsButton && scene) {
        lightsButton.addEventListener("click", function () {
            const enabled = scene.classList.toggle("dbp-lights-on");
            lightsButton.setAttribute("aria-pressed", String(enabled));
            updateStatus(enabled ? "GARAGE LIGHTS ON" : "LIGHTS READY");
        });
    }

    // RESET
    const resetButton = document.getElementById("dbpReset");

    if (resetButton) {
        resetButton.addEventListener("click", function () {
            garage.style.setProperty("--dbp-car-color", "#c7c7c7");
            garage.dataset.wheel = "sport";
            garage.classList.remove("dbp-glow-on");

            if (scene) scene.classList.remove("dbp-lights-on");

            if (plateInput) plateInput.value = "DBP 0575";
            if (svgPlate) svgPlate.textContent = "0575";

            garage.querySelectorAll(".dbp-paint").forEach(function (button) {
                const selected = button.dataset.color === "#c7c7c7";
                button.classList.toggle("active", selected);
                button.setAttribute("aria-pressed", String(selected));
            });

            garage.querySelectorAll(".dbp-option[data-wheel]").forEach(function (button) {
                const selected = button.dataset.wheel === "sport";
                button.classList.toggle("active", selected);
                button.setAttribute("aria-pressed", String(selected));
            });

            if (glowButton) glowButton.setAttribute("aria-pressed", "false");
            if (lightsButton) lightsButton.setAttribute("aria-pressed", "false");

            updateStatus("BUILD RESET");
        });
    }

    console.log("DBP car customizer initialized successfully.");
});

/* ==========================================
   DBP CUSTOMS — CINEMATIC CUSTOMIZER LOGIC
   Add after the existing customizer JavaScript
   ========================================== */

document.addEventListener("DOMContentLoaded", function () {
  const garage = document.getElementById("dbpCustomizer");
  if (!garage || garage.dataset.cinematicInitialized === "true") return;

  garage.dataset.cinematicInitialized = "true";

  const scene = document.getElementById("dbpGarageScene");
  const plateInput = document.getElementById("dbpPlateInput");
  const glowButton = document.getElementById("dbpGlowToggle");
  const lightsButton = document.getElementById("dbpLightsToggle");
  const resetButton = document.getElementById("dbpReset");

  const percentText = document.getElementById("dbpBuildPercent");
  const progressFill = document.getElementById("dbpProgressFill");
  const paintStat = document.getElementById("dbpStatPaint");
  const wheelsStat = document.getElementById("dbpStatWheels");
  const neonStat = document.getElementById("dbpStatNeon");
  const lightsStat = document.getElementById("dbpStatLights");

  const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  function animateClass(element, className, duration) {
    if (!element || reducedMotion) return;

    element.classList.remove(className);

    // Restart the CSS animation.
    void element.offsetWidth;

    element.classList.add(className);

    window.setTimeout(function () {
      element.classList.remove(className);
    }, duration);
  }

  function getSelectedPaint() {
    const selected = garage.querySelector(".dbp-paint.active");
    return selected ? selected.dataset.color : "#c7c7c7";
  }

  function getPaintName(color) {
    const names = {
      "#c7c7c7": "SILVER",
      "#ffffff": "WHITE",
      "#080808": "BLACK",
      "#e51f38": "RED",
      "#164b9b": "BLUE",
      "#16834a": "GREEN",
      "#d6a62e": "GOLD",
      "#7c7c7c": "GREY"
    };

    return names[String(color).toLowerCase()] || "CUSTOM";
  }

  function updateStat(element, value) {
    if (!element) return;

    if (element.textContent !== value) {
      element.textContent = value;
      element.classList.remove("dbp-stat-updated");
      void element.offsetWidth;
      element.classList.add("dbp-stat-updated");

      window.setTimeout(function () {
        element.classList.remove("dbp-stat-updated");
      }, 650);
    }
  }

  function updateBuildStats() {
    const paint = getSelectedPaint();
    const wheelButton = garage.querySelector(
      ".dbp-option[data-wheel].active"
    );

    const wheel = wheelButton
      ? wheelButton.dataset.wheel.toUpperCase()
      : (garage.dataset.wheel || "sport").toUpperCase();

    const neonOn = garage.classList.contains("dbp-glow-on");
    const lightsOn = !!(
      scene && scene.classList.contains("dbp-lights-on")
    );

    if (paintStat) updateStat(paintStat, getPaintName(paint));
    if (wheelsStat) updateStat(wheelsStat, wheel);
    if (neonStat) updateStat(neonStat, neonOn ? "ON" : "OFF");
    if (lightsStat) updateStat(lightsStat, lightsOn ? "ON" : "OFF");

    // Four base elements: paint, wheels, neon, and lighting.
    // Number plate customization adds a fifth element.
    let completed = 2;
    if (neonOn) completed++;
    if (lightsOn) completed++;

    if (plateInput && plateInput.value.trim()) completed++;

    const total = 5;
    const percentage = Math.round((completed / total) * 100);

    if (percentText) {
      percentText.textContent = percentage + "% COMPLETE";
    }

    if (progressFill) {
      progressFill.style.width = percentage + "%";
    }
  }

  // Cinematic first appearance.
  requestAnimationFrame(function () {
    garage.classList.add("dbp-starting");

    window.setTimeout(function () {
      garage.classList.remove("dbp-starting");
      garage.classList.add("dbp-cinematic-ready");
    }, reducedMotion ? 0 : 1300);
  });

  // Sweep overhead lighting when the lights turn on.
  if (lightsButton && scene) {
    lightsButton.addEventListener("click", function () {
      window.setTimeout(function () {
        if (scene.classList.contains("dbp-lights-on")) {
          animateClass(scene, "dbp-beam-active", 1350);
        }
        updateBuildStats();
      }, 0);
    });
  }

  // Extra glow transition and statistics.
  if (glowButton) {
    glowButton.addEventListener("click", function () {
      window.setTimeout(updateBuildStats, 0);
    });
  }

  // Paint transition and glossy sweep.
  garage.querySelectorAll(".dbp-paint").forEach(function (button) {
    button.addEventListener("click", function () {
      animateClass(garage, "dbp-paint-changing", 650);

      if (scene) {
        animateClass(scene, "dbp-paint-sweep", 1100);
      }

      window.setTimeout(updateBuildStats, 0);
    });
  });

  // Wheel selection flash.
  garage.querySelectorAll(".dbp-option[data-wheel]").forEach(
    function (button) {
      button.addEventListener("click", function () {
        animateClass(garage, "dbp-wheel-changing", 600);
        window.setTimeout(updateBuildStats, 0);
      });
    }
  );

  // Keep statistics updated while editing the number plate.
  if (plateInput) {
    plateInput.addEventListener("input", updateBuildStats);
  }

  // Reset animation. Existing reset code still handles the actual values.
  if (resetButton) {
    resetButton.addEventListener("click", function () {
      if (scene) {
        animateClass(scene, "dbp-beam-active", 1350);
      }

      window.setTimeout(updateBuildStats, 50);
    });
  }

  updateBuildStats();

  console.log("DBP cinematic upgrade initialized.");
});

/* =====================================
   DBP CUSTOMS — SHOWCASE + CONFIGURATOR
===================================== */

(() => {
  function initDBPConfiguratorPage() {
    const customizer = document.getElementById("dbpCustomizer");
    const scene = document.getElementById("dbpGarageScene");

    if (!customizer || !scene) return;
    if (document.getElementById("dbpConfigOverlay")) return;

    const originalParent = customizer.parentElement;
    if (!originalParent) return;

    // Compact teaser displayed on the main website
    const teaser = document.createElement("section");
    teaser.className = "dbp-mini-showcase";
    teaser.innerHTML = `
      <div class="dbp-mini-copy">
        <p class="dbp-mini-kicker">DBP CUSTOMS / YOUR BUILD</p>
        <h3>MAKE IT<br>YOUR OWN.</h3>
        <p class="dbp-mini-description">
          Your colour. Your wheels. Your signature.
        </p>
        <button class="dbp-customize-open" type="button">
          CUSTOMIZE YOUR CAR <span aria-hidden="true">↗</span>
        </button>
      </div>
      <div class="dbp-mini-car" aria-hidden="true"></div>
    `;

    // Reuse the existing SVG car for the small animated preview
    const carSVG = customizer.querySelector(".dbp-car-svg");
    const preview = teaser.querySelector(".dbp-mini-car");

    if (carSVG && preview) {
      const clone = carSVG.cloneNode(true);
      clone.removeAttribute("id");
      clone.querySelectorAll("[id]").forEach(el => el.removeAttribute("id"));
      preview.appendChild(clone);
    }

    // Full-screen overlay with a visible website behind it
    const overlay = document.createElement("div");
    overlay.className = "dbp-config-overlay";
    overlay.id = "dbpConfigOverlay";
    overlay.setAttribute("aria-hidden", "true");

    overlay.innerHTML = `
      <div class="dbp-config-window" role="dialog"
           aria-modal="true" aria-label="Customize your car">
        <header class="dbp-config-header">
          <p class="dbp-config-brand">DBP <span>CUSTOMS</span> / CONFIGURATOR</p>
          <button class="dbp-config-close" type="button"
                  aria-label="Close customizer">×</button>
        </header>
        <div class="dbp-config-content"></div>
      </div>
    `;

    const content = overlay.querySelector(".dbp-config-content");
    const openButton = teaser.querySelector(".dbp-customize-open");
    const closeButton = overlay.querySelector(".dbp-config-close");

    // Put the real customizer in the overlay without cloning its controls
    content.appendChild(customizer);

    // Insert the compact preview where the original customizer was
    originalParent.insertBefore(teaser, originalParent.firstChild);
    document.body.appendChild(overlay);

    let previousFocus = null;

    function openConfigurator() {
      previousFocus = document.activeElement;
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      document.body.style.overflow = "hidden";
      closeButton.focus();
    }

    function closeConfigurator() {
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";

      if (previousFocus) previousFocus.focus();
    }

    openButton.addEventListener("click", openConfigurator);
    closeButton.addEventListener("click", closeConfigurator);

    // Clicking the dark background closes the overlay
    overlay.addEventListener("click", event => {
      if (event.target === overlay) closeConfigurator();
    });

    // Escape key closes it
    document.addEventListener("keydown", event => {
      if (event.key === "Escape" && overlay.classList.contains("is-open")) {
        closeConfigurator();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initDBPConfiguratorPage);
  } else {
    initDBPConfiguratorPage();
  }
})();


