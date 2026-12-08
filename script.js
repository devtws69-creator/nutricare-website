
document.addEventListener("DOMContentLoaded", () => {

  // GOOGLE SHEETS CONNECTION
  const GOOGLE_SCRIPT_URL =
    "https://script.google.com/macros/s/AKfycbyfX2nDpKjVBkPlSHi1AClxPVd6MaUPy640gICYpOcmGStNpTT0YTok2dipmAUbMv1t/exec";

  // PAGE LOADER
  const pageLoader = document.getElementById("pageLoader");

  window.addEventListener("load", () => {
    if (pageLoader) {
      pageLoader.classList.add("hide");
    }
  });

  // SAFETY: HIDE LOADER AFTER 1.5 SECONDS
  setTimeout(() => {
    if (pageLoader) {
      pageLoader.classList.add("hide");
    }
  }, 1500);

  // CURRENT YEAR
  const year = document.getElementById("currentYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // MOBILE MENU
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navMenu");

  function closeMenu() {
    if (menuToggle && navMenu) {
      menuToggle.classList.remove("active");
      navMenu.classList.remove("active");
      menuToggle.setAttribute("aria-expanded", "false");
    }
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
      const isOpen = navMenu.classList.toggle("active");

      menuToggle.classList.toggle("active", isOpen);
      menuToggle.setAttribute("aria-expanded", String(isOpen));
    });

    navMenu.querySelectorAll(".nav-link, .nav-cta").forEach(link => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", event => {
      if (
        !menuToggle.contains(event.target) &&
        !navMenu.contains(event.target)
      ) {
        closeMenu();
      }
    });
  }

  // HEADER SCROLL EFFECT
  const header = document.getElementById("header");

  function handleScroll() {
    if (header) {
      header.classList.toggle("scrolled", window.scrollY > 30);
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", window.scrollY > 450);
    }
  }

  // BACK TO TOP
  const backToTop = document.getElementById("backToTop");

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth"
      });
    });
  }

  // SERVICE CATEGORY TABS
  const serviceTabs = document.querySelectorAll(".service-tab");
  const serviceCards = document.querySelectorAll(".service-card");

  serviceTabs.forEach(tab => {
    tab.addEventListener("click", () => {
      const filter = tab.dataset.filter;

      serviceTabs.forEach(item => {
        const active = item === tab;
        item.classList.toggle("active", active);
        item.setAttribute("aria-pressed", String(active));
      });

      serviceCards.forEach(card => {
        const category = card.dataset.category;

        card.hidden = !(
          filter === "all" || category === filter
        );
      });
    });
  });

  // FAQ ACCORDION
  document.querySelectorAll(".faq-item").forEach(item => {
    const question = item.querySelector(".faq-question");

    if (!question) return;

    question.addEventListener("click", () => {
      const wasActive = item.classList.contains("active");

      document.querySelectorAll(".faq-item").forEach(faq => {
        faq.classList.remove("active");

        const faqButton = faq.querySelector(".faq-question");
        const icon = faq.querySelector(".faq-toggle");

        if (faqButton) {
          faqButton.setAttribute("aria-expanded", "false");
        }

        if (icon) {
          icon.textContent = "+";
        }
      });

      if (!wasActive) {
        item.classList.add("active");
        question.setAttribute("aria-expanded", "true");

        const icon = item.querySelector(".faq-toggle");

        if (icon) {
          icon.textContent = "−";
        }
      }
    });
  });

  // TESTIMONIAL SLIDER
  const track = document.querySelector(".testimonial-track");
  const cards = document.querySelectorAll(".testimonial-card");
  const prevButton = document.querySelector(".slider-arrow.prev");
  const nextButton = document.querySelector(".slider-arrow.next");
  const dotsContainer = document.querySelector(".slider-dots");

  if (track && cards.length > 0) {
    let currentSlide = 0;

    if (dotsContainer) {
      dotsContainer.innerHTML = "";

      cards.forEach((card, index) => {
        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "slider-dot";
        dot.setAttribute(
          "aria-label",
          "Go to testimonial " + (index + 1)
        );

        dot.addEventListener("click", () => {
          currentSlide = index;
          updateSlider();
        });

        dotsContainer.appendChild(dot);
      });
    }

    function updateSlider() {
      track.style.transform =
        `translateX(-${currentSlide * 100}%)`;

      if (dotsContainer) {
        dotsContainer.querySelectorAll(".slider-dot").forEach(
          (dot, index) => {
            dot.classList.toggle("active", index === currentSlide);
          }
        );
      }
    }

    if (prevButton) {
      prevButton.addEventListener("click", () => {
        currentSlide =
          (currentSlide - 1 + cards.length) % cards.length;

        updateSlider();
      });
    }

    if (nextButton) {
      nextButton.addEventListener("click", () => {
        currentSlide = (currentSlide + 1) % cards.length;
        updateSlider();
      });
    }

    updateSlider();
  }

  // VIDEO PLAY BUTTON
  const video = document.querySelector(".nutrition-video");
  const videoOverlay = document.querySelector(".video-overlay");
  const videoPlayButton = document.querySelector(".video-play-btn");

  if (video && videoOverlay && videoPlayButton) {
    videoPlayButton.addEventListener("click", async () => {
      try {
        await video.play();
        videoOverlay.classList.add("hidden");
      } catch (error) {
        console.error("Video could not play:", error);
      }
    });

    video.addEventListener("pause", () => {
      videoOverlay.classList.remove("hidden");
    });

    video.addEventListener("ended", () => {
      videoOverlay.classList.remove("hidden");
    });
  }

  // BOOKING FORM - GOOGLE SHEETS + THANK YOU SCREEN
  const bookingForm = document.getElementById("bookingForm");
  const formMessage = document.getElementById("formMessage");
  const thankYouCard = document.getElementById("thankYouCard");

  if (bookingForm) {
    bookingForm.addEventListener("submit", async event => {
      event.preventDefault();

      const name =
        document.getElementById("name")?.value.trim() || "";

      const phone =
        document.getElementById("phone")?.value.trim() || "";

      const email =
        document.getElementById("email")?.value.trim() || "";

      const service =
        document.getElementById("service")?.value || "";

      const date =
        document.getElementById("date")?.value || "";

      const message =
        document.getElementById("message")?.value.trim() || "";

      const consent = document.getElementById("consent");

      const phoneDigits = phone.replace(/\D/g, "");

      // NAME VALIDATION
      if (name.length < 2) {
        alert("Please enter your full name.");
        document.getElementById("name")?.focus();
        return;
      }

      // PHONE VALIDATION
      if (phoneDigits.length < 10 || phoneDigits.length > 15) {
        alert("Please enter a valid phone number.");
        document.getElementById("phone")?.focus();
        return;
      }

      // EMAIL VALIDATION
      if (
        email &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      ) {
        alert("Please enter a valid email address.");
        document.getElementById("email")?.focus();
        return;
      }

      // SERVICE VALIDATION
      if (!service) {
        alert("Please select a service.");
        document.getElementById("service")?.focus();
        return;
      }

      // CONSENT VALIDATION
      if (consent && !consent.checked) {
        alert("Please accept the consent checkbox.");
        consent.focus();
        return;
      }

      const submitButton = bookingForm.querySelector(
        'button[type="submit"]'
      );

      const originalButtonHTML = submitButton
        ? submitButton.innerHTML
        : "";

      if (submitButton) {
        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";
      }

      if (formMessage) {
        formMessage.textContent = "Submitting your enquiry...";
        formMessage.style.color = "#159e98";
      }

      const enquiryData = {
        name,
        phone,
        email,
        service,
        date,
        message
      };

      try {
        await fetch(GOOGLE_SCRIPT_URL, {
          method: "POST",
          mode: "no-cors",
          headers: {
            "Content-Type": "text/plain;charset=utf-8"
          },
          body: JSON.stringify(enquiryData)
        });

        // SHOW THANK YOU SCREEN
        bookingForm.hidden = true;

        if (formMessage) {
          formMessage.textContent = "";
        }

        if (thankYouCard) {
          thankYouCard.hidden = false;
          thankYouCard.scrollIntoView({
            behavior: "smooth",
            block: "center"
          });
        }

      } catch (error) {
        console.error("Enquiry submission error:", error);

        if (formMessage) {
          formMessage.textContent =
            "Something went wrong. Please try again or contact us on WhatsApp.";

          formMessage.style.color = "#d33";
        }

        if (submitButton) {
          submitButton.disabled = false;
          submitButton.innerHTML = originalButtonHTML;
        }
      }
    });
  }

  // IMAGE ERROR HANDLING
  document.querySelectorAll("img").forEach(img => {
    img.addEventListener("error", () => {
      img.style.backgroundColor = "#e8f5f2";
      img.style.opacity = "0.5";
    });
  });

});
