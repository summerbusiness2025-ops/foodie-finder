// ===================== TAB SWITCHING =====================
const tabs = document.querySelectorAll("header nav button");
const tabContents = document.querySelectorAll(".tab");

tabs.forEach(button => {
  button.addEventListener("click", () => {
    tabs.forEach(btn => btn.classList.remove("active"));
    tabContents.forEach(tab => tab.classList.remove("active"));

    button.classList.add("active");
    const tabId = button.getAttribute("data-tab");
    document.getElementById(tabId).classList.add("active");

    if (tabId === "favorites") loadFavorites();
  });
});

// ===================== SEARCH FUNCTION =====================
document.getElementById("searchBtn").addEventListener("click", async () => {
  const ingredient = document.getElementById("ingredient").value.trim();
  const results = document.getElementById("results");

  if (!ingredient) {
    results.innerHTML = "<p>Please enter an ingredient.</p>";
    return;
  }

  results.innerHTML = `<p>🔍 Finding recipes with <strong>${ingredient}</strong>...</p>`;

  try {
    const response = await fetch(
      `https://www.themealdb.com/api/json/v1/1/filter.php?i=${ingredient}`
    );
    const data = await response.json();

    if (!data.meals) {
      results.innerHTML = `<p>No recipes found for <strong>${ingredient}</strong>.</p>`;
      return;
    }

    results.innerHTML = data.meals
      .map(
        meal => `
        <div class="recipe-card">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
          <h3>${meal.strMeal}</h3>
          <div class="btn-row">
            <button onclick="viewRecipe('${meal.idMeal}')">View Recipe</button>
            <button onclick="toggleFavorite('${meal.idMeal}', '${meal.strMeal}', '${meal.strMealThumb}')">❤️</button>
          </div>
        </div>
      `
      )
      .join("");
  } catch (error) {
    console.error(error);
    results.innerHTML = `<p>⚠️ Error fetching recipes. Please try again later.</p>`;
  }
});

// ===================== VIEW RECIPE DETAILS =====================
async function viewRecipe(mealId) {
  const response = await fetch(
    `https://www.themealdb.com/api/json/v1/1/lookup.php?i=${mealId}`
  );
  const data = await response.json();
  const meal = data.meals[0];

  // Collect ingredients + measurements dynamically
  let ingredients = "";
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim() !== "") {
      ingredients += `<li>${measure ? measure : ""} ${ingredient}</li>`;
    }
  }

  const modal = document.createElement("div");
  modal.classList.add("modal");
  modal.innerHTML = `
    <div class="modal-content">
      <span class="close-btn">&times;</span>
      <h2>${meal.strMeal}</h2>
      <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
      <h3>Category: ${meal.strCategory}</h3>
      <h4>Ingredients:</h4>
      <ul>${ingredients}</ul>
      <h4>Instructions:</h4>
      <p>${meal.strInstructions.replace(/\r\n/g, "<br>")}</p>
    </div>
  `;
  document.body.appendChild(modal);
  modal.querySelector(".close-btn").addEventListener("click", () => modal.remove());
}

// ===================== FAVORITES MANAGEMENT =====================
function getFavorites() {
  return JSON.parse(localStorage.getItem("favorites")) || [];
}

function saveFavorites(favorites) {
  localStorage.setItem("favorites", JSON.stringify(favorites));
}

function toggleFavorite(id, name, thumb) {
  let favorites = getFavorites();
  const exists = favorites.some(fav => fav.id === id);

  if (exists) {
    favorites = favorites.filter(fav => fav.id !== id);
    alert(`${name} removed from favorites.`);
  } else {
    favorites.push({ id, name, thumb });
    alert(`${name} added to favorites!`);
  }

  saveFavorites(favorites);
  loadFavorites();
}

function loadFavorites() {
  const favContainer = document.getElementById("fav-list");
  const favorites = getFavorites();

  if (favorites.length === 0) {
    favContainer.innerHTML = "<p>No favorites yet! ❤️</p>";
    return;
  }

  favContainer.innerHTML = favorites
    .map(
      fav => `
      <div class="recipe-card">
        <img src="${fav.thumb}" alt="${fav.name}">
        <h3>${fav.name}</h3>
        <div class="btn-row">
          <button onclick="viewRecipe('${fav.id}')">View Recipe</button>
          <button onclick="toggleFavorite('${fav.id}', '${fav.name}', '${fav.thumb}')">❌ Remove</button>
        </div>
      </div>
    `
    )
    .join("");
}

// ===================== RECIPE CATEGORIES =====================
async function loadCategories() {
  const categoryContainer = document.getElementById("category-list");
  categoryContainer.innerHTML = "<p>Loading categories...</p>";

  try {
    const res = await fetch("https://www.themealdb.com/api/json/v1/1/categories.php");
    const data = await res.json();
    categoryContainer.innerHTML = data.categories
      .map(
        cat => `
        <button class="category-btn" onclick="viewCategory('${cat.strCategory}')">
          <img src="${cat.strCategoryThumb}" alt="${cat.strCategory}">
          <span>${cat.strCategory}</span>
        </button>
      `
      )
      .join("");
  } catch (err) {
    console.error(err);
    categoryContainer.innerHTML = "<p>Failed to load categories.</p>";
  }
}

async function viewCategory(category) {
  const categoryResults = document.getElementById("category-results");
  categoryResults.innerHTML = `<p>Loading ${category} recipes...</p>`;

  try {
    const res = await fetch(`https://www.themealdb.com/api/json/v1/1/filter.php?c=${category}`);
    const data = await res.json();

    categoryResults.innerHTML = data.meals
      .map(
        meal => `
        <div class="recipe-card">
          <img src="${meal.strMealThumb}" alt="${meal.strMeal}">
          <h3>${meal.strMeal}</h3>
          <div class="btn-row">
            <button onclick="viewRecipe('${meal.idMeal}')">View Recipe</button>
            <button onclick="toggleFavorite('${meal.idMeal}', '${meal.strMeal}', '${meal.strMealThumb}')">❤️</button>
          </div>
        </div>
      `
      )
      .join("");
  } catch (err) {
    console.error(err);
    categoryResults.innerHTML = "<p>Failed to load category recipes.</p>";
  }
}

// Load categories automatically when app starts
loadCategories();

// Created by Daivik Chhaya 2025 //
