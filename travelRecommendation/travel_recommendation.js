let travelData = null;

const imageOverrides = {
  "Sydney, Australia": "https://images.unsplash.com/photo-1523482580672-f109ba8cb9be?auto=format&fit=crop&w=900&q=80",
  "Melbourne, Australia": "https://images.unsplash.com/photo-1545044846-351ba102b6d5?auto=format&fit=crop&w=900&q=80",
  "Tokyo, Japan": "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=900&q=80",
  "Kyoto, Japan": "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=900&q=80",
  "Rio de Janeiro, Brazil": "https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=900&q=80",
  "São Paulo, Brazil": "https://images.unsplash.com/photo-1571068316344-75bc76f77890?auto=format&fit=crop&w=900&q=80",
  "Angkor Wat, Cambodia": "https://images.unsplash.com/photo-1563492065599-3520f775eeed?auto=format&fit=crop&w=900&q=80",
  "Taj Mahal, India": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=900&q=80",
  "Bora Bora, French Polynesia": "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=900&q=80",
  "Copacabana Beach, Brazil": "https://images.unsplash.com/photo-1484291470158-b8f8d608850d?auto=format&fit=crop&w=900&q=80"
};

async function loadTravelData() {
  try {
    const response = await fetch("travel_recommendation_api.json");
    if (!response.ok) throw new Error(`Could not load recommendations (${response.status})`);
    travelData = await response.json();
    console.log("Travel recommendation data:", travelData);
  } catch (error) {
    console.error(error);
  }
}

function showPage(pageName) {
  document.querySelectorAll(".page").forEach((page) => {
    page.classList.toggle("active", page.dataset.pageSection === pageName);
  });

  document.querySelectorAll("[data-page]").forEach((link) => {
    if (link.matches(".nav-links a")) {
      link.classList.toggle("active", link.dataset.page === pageName);
    }
  });

  document.getElementById("searchControls").classList.toggle("hidden", pageName !== "home");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function clearResults() {
  document.getElementById("results").innerHTML = "";
  document.getElementById("searchInput").value = "";
}

function renderRecommendations(items) {
  const results = document.getElementById("results");

  if (!items.length) {
    results.innerHTML = '<p class="empty-message">No recommendations found. Try beach, temple, or a country name.</p>';
    return;
  }

  results.innerHTML = items.map((item) => {
    const imageUrl = imageOverrides[item.name] || item.imageUrl;
    return `
      <article class="result-card">
        <img src="${imageUrl}" alt="${item.name}">
        <div>
          <h3>${item.name}</h3>
          <p>${item.description}</p>
        </div>
      </article>
    `;
  }).join("");
}

function searchRecommendations() {
  if (!travelData) {
    renderRecommendations([]);
    return;
  }

  const keyword = document.getElementById("searchInput").value
    .toLowerCase()
    .trim();

  if (!keyword) {
    renderRecommendations([]);
    return;
  }

  if (["beach", "beaches"].includes(keyword)) {
    renderRecommendations(travelData.beaches);
    return;
  }

  if (["temple", "temples"].includes(keyword)) {
    renderRecommendations(travelData.temples);
    return;
  }

  if (["country", "countries"].includes(keyword)) {
    const countryCities = travelData.countries.flatMap((country) => country.cities);
    renderRecommendations(countryCities);
    return;
  }

  const matchingCountry = travelData.countries.find((country) =>
    country.name.toLowerCase().includes(keyword) ||
    keyword.includes(country.name.toLowerCase())
  );

  if (matchingCountry) {
    renderRecommendations(matchingCountry.cities);
  } else {
    renderRecommendations([]);
  }
}

document.querySelectorAll("[data-page]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const pageName = link.dataset.page;
    if (pageName) {
      window.location.hash = pageName;
      showPage(pageName);
    }
  });
});

document.getElementById("searchButton").addEventListener("click", searchRecommendations);
document.getElementById("resetButton").addEventListener("click", clearResults);
document.getElementById("searchInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") searchRecommendations();
});

document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  alert("Thank you! Your message has been submitted.");
  event.currentTarget.reset();
});

window.addEventListener("hashchange", () => {
  const pageName = window.location.hash.replace("#", "") || "home";
  showPage(["home", "about", "contact"].includes(pageName) ? pageName : "home");
});

const initialPage = window.location.hash.replace("#", "") || "home";
showPage(["home", "about", "contact"].includes(initialPage) ? initialPage : "home");
loadTravelData();