(() => {
  const experts = {
    alexander: { name: "Alexander Vance", role: "Design Director", image: "images/Alexander Vance.jpg" },
    clara: { name: "Clara Santoso", role: "Brand Strategist", image: "images/Clara Santoso.jpg" },
    julian: { name: "Julian Rasyid", role: "3D & Motion Artist", image: "images/Julian Rasyid.jpg" },
    marcus: { name: "Marcus Wijaya", role: "Creative Technologist", image: "images/Marcus Wijaya.jpg" },
    nadira: { name: "Nadira Kencana", role: "UI/UX Architect", image: "images/Nadira Kencana.jpg" },
    saskia: { name: "Saskia Putri", role: "Interaction Designer", image: "images/Saskia Putri.jpg" },
  };
  const params = new URLSearchParams(window.location.search);
  const expertId = params.get("expert") || sessionStorage.getItem("visiora:paymentExpert");
  const expert = Object.prototype.hasOwnProperty.call(experts, expertId)
    ? experts[expertId]
    : null;

  if (!expert) {
    return;
  }

  sessionStorage.setItem("visiora:paymentExpert", expertId);

  document.querySelectorAll("[data-checkout-expert-name]").forEach((element) => {
    element.textContent = expert.name;
  });
  document.querySelectorAll("[data-checkout-expert-role]").forEach((element) => {
    element.textContent = expert.role;
  });

  const initials = expert.name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
  document.querySelectorAll("[data-checkout-expert-initials]").forEach((element) => {
    element.textContent = initials;
  });

  document.querySelectorAll("[data-checkout-expert-photo]").forEach((element) => {
    const image = document.createElement("img");
    image.src = expert.image;
    image.alt = expert.name;
    image.addEventListener("error", () => {
      element.textContent = initials;
    }, { once: true });
    element.replaceChildren(image);
  });
})();
