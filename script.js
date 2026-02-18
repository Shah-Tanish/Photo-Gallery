const gallery = document.getElementById("gallery");
const loader = document.getElementById("loader");
const sentinel = document.getElementById("sentinel");
const search = document.getElementById("search");
const buttons = document.querySelectorAll(".filters button");

const modal = document.getElementById("modal");
const modalImg = document.getElementById("modalImg");
const modalCaption = document.getElementById("modalCaption");
const closeBtn = document.querySelector(".close");

let allPhotos = [];        // ✅ SOURCE OF TRUTH
let page = 1;
let isLoading = false;
let activeFilter = "all";

/* =========================
   FAKE API
========================= */
function fetchPhotos(count = 12) {
  const categories = ["nature", "city", "people"];
  return Array.from({ length: count }, (_, i) => ({
    id: `${page}-${i}`,
    src: `https://picsum.photos/seed/${page}-${i}/600/900`,
    category: categories[i % 3],
    caption: `${categories[i % 3]} photography`
  }));
}

/* =========================
   RENDER
========================= */
function renderPhotos(list) {
  gallery.innerHTML = "";

  list.forEach(photo => {
    const card = document.createElement("div");
    card.className = `card ${photo.category}`;

    card.innerHTML = `
      <img loading="lazy" src="${photo.src}">
      <div class="overlay"></div>
      <span>${photo.caption}</span>
    `;

    card.onclick = () => openModal(photo);
    gallery.appendChild(card);
  });

  gsap.from(".card", {
    opacity: 0,
    y: 30,
    stagger: 0.04,
    duration: 0.5,
    ease: "power2.out"
  });
}

/* =========================
   APPLY SEARCH + FILTER
========================= */
function applyFilters() {
  const query = search.value.toLowerCase();

  const filtered = allPhotos.filter(p => {
    const matchesFilter =
      activeFilter === "all" || p.category === activeFilter;

    const matchesSearch =
      p.caption.toLowerCase().includes(query) ||
      p.category.includes(query);

    return matchesFilter && matchesSearch;
  });

  renderPhotos(filtered);
}

/* =========================
   LOAD MORE (SAFE)
========================= */
function loadMore() {
  if (isLoading) return;
  isLoading = true;

  loader.style.display = "block";

  setTimeout(() => {
    const newPhotos = fetchPhotos();
    allPhotos = [...allPhotos, ...newPhotos];
    page++;
    isLoading = false;
    loader.style.display = "none";
    applyFilters();
  }, 700);
}

/* =========================
   INFINITE SCROLL (FIXED)
========================= */
const observer = new IntersectionObserver(
  entries => {
    if (entries[0].isIntersecting) {
      loadMore();
    }
  },
  { rootMargin: "500px" }
);

observer.observe(sentinel);

/* =========================
   UI EVENTS
========================= */
buttons.forEach(btn => {
  btn.onclick = () => {
    buttons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    applyFilters();
  };
});

search.addEventListener("input", applyFilters);

/* =========================
   MODAL
========================= */
function openModal(photo) {
  modal.style.display = "flex";
  modalImg.src = photo.src;
  modalCaption.textContent = photo.caption;

  gsap.from(modalImg, { scale: 0.85, opacity: 0, duration: 0.35 });
}

function closeModal() {
  modal.style.display = "none";
}

closeBtn.onclick = closeModal;

modal.onclick = e => {
  if (e.target === modal) closeModal();
};

document.addEventListener("keydown", e => {
  if (e.key === "Escape") closeModal();
});

/* =========================
   INIT
========================= */
loadMore();
