(function () {
  const root = document.documentElement;
  const langBtn = document.getElementById("lang-toggle");
  let lang = localStorage.getItem("sxq_acad_lang") || "en";

  function setLang(next) {
    lang = next;
    localStorage.setItem("sxq_acad_lang", lang);
    root.setAttribute("lang", lang === "zh" ? "zh-CN" : "en");
    document.querySelectorAll("[data-en][data-zh]").forEach((el) => {
      el.innerHTML = lang === "zh" ? el.getAttribute("data-zh") : el.getAttribute("data-en");
    });
    if (langBtn) {
      langBtn.textContent = lang === "en" ? "中文" : "English";
    }
    document.title = lang === "en" ? "Xiaoqiang Shi (施晓强)" : "施晓强 (Xiaoqiang Shi)";
  }

  if (langBtn) {
    langBtn.addEventListener("click", () => setLang(lang === "en" ? "zh" : "en"));
  }
  setLang(lang);

  // Toggle inline BibTeX block (classic academic homepage pattern)
  document.querySelectorAll("[data-bib-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-bib-toggle");
      const box = document.getElementById(id);
      if (box) box.classList.toggle("open");
    });
  });

  // Image zoom lightbox
  const lightbox = document.getElementById("lightbox");
  const lightboxImg = document.getElementById("lightbox-img");
  document.querySelectorAll(".paper-thumb img").forEach((img) => {
    img.addEventListener("click", () => {
      lightboxImg.src = img.src;
      lightbox.classList.add("open");
    });
  });
  if (lightbox) {
    lightbox.addEventListener("click", () => lightbox.classList.remove("open"));
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") lightbox.classList.remove("open");
    });
  }
})();
