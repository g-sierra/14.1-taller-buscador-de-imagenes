const searchInput = document.querySelector("#inputBuscar");
const searchBtn = document.querySelector("#btnBuscar");
const cardContainer = document.querySelector("#contenedor");

const API_URL = "https://images-api.nasa.gov/";

const fetchData = async (query) => {
  try {
    const res = await fetch(`${API_URL}search?q=${encodeURIComponent(query)}`);

    if (!res.ok) {
      throw new Error(`Error HTTP: ${res.status}`);
    }

    return await res.json();
  } catch (err) {
    throw new Error(err.message);
  }
};

const getProcessedItem = ({ data, links }) => {
  const [
    {
      title = "Sin título",
      description: desc = "Sin descripción",
      date_created: date = "",
    },
  ] = data;
  const [{ href: image = "" } = {}] = links || [];

  return { image, title, desc, date };
};

const getDataFromQuery = async (query) => {
  const data = await fetchData(query);
  return data.collection.items.map(getProcessedItem);
};

const createCardElement = (itemObj) => {
  const { image, title, desc, date } = itemObj;
  const dateObj = new Date(date);
  const localeDate = isNaN(dateObj)
    ? "Fecha desconocida"
    : dateObj.toLocaleString();

  const card = document.createElement("div");
  card.className = "card shadow";
  card.innerHTML = `
    <img src="${image}" class="card-img-top img-fluid" alt="${title}" loading="lazy">
    <div class="card-body">
      <h5 class="card-title">${title}</h5>
      <p class="card-text">${desc}</p>
    </div>
    <div class="card-footer">
      <div class="text-muted fs-6">${localeDate}</div>
    </div>
  `;

  return card;
};

const showMessage = (text) => {
  cardContainer.innerHTML = "";

  const message = document.createElement("p");
  message.className = "message text-center";
  message.textContent = text;

  cardContainer.append(message);
};

const renderCards = (itemsArr) => {
  cardContainer.innerHTML = "";

  const fragment = document.createDocumentFragment();
  itemsArr.forEach((item) => fragment.append(createCardElement(item)));

  cardContainer.append(fragment);
};

const handleSearch = async () => {
  const query = searchInput.value.trim();
  if (!query) {
    showMessage("Por favor ingrese un término de búsqueda");
    return;
  }

  searchBtn.disabled = true;
  showMessage("Cargando...");

  try {
    const items = await getDataFromQuery(query);

    if (items.length === 0) {
      showMessage("No se encontraron imágenes");
      return;
    }

    renderCards(items);
  } catch (err) {
    console.error("Error en la búsqueda:", err);
    showMessage(
      "Ocurrió un error al cargar las imágenes. Por favor, intente más tarde.",
    );
  } finally {
    searchBtn.disabled = false;
  }
};

const main = () => {
  searchBtn.addEventListener("click", handleSearch);
};

document.addEventListener("DOMContentLoaded", main);
