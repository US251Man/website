async function fetchData() {
  try {
    const response = await fetch("https://dummyjson.com/products");
    if (response.ok === false) {
      console.log("Something went wrong with the fetch!");
      return;
    }
    const data = await response.json();
    localStorage.setItem("products", JSON.stringify(data.products));
    getMYdata();
    displayFavoritesList();
  } catch (error) {
    console.error("The fetch failed completely:", error);
    if (localStorage.getItem("products")) {
      getMYdata();
      displayFavoritesList();
    }
  }
}

function getMYdata() {
  const container = document.getElementById("userCard");
  let getMyData = localStorage.getItem("products");
  if (!getMyData || !container) {
    return;
  }

  const convertedData = JSON.parse(getMyData);
  container.innerHTML = "";

  for (let i = 0; i < convertedData.length; i++) {
    const product = convertedData[i];
    let roundDiscount = Math.round(product.discountPercentage);

    let heartClass = "favouriteClicked";
    if (favorites.indexOf(product.id) !== -1) {
      heartClass = "favouriteClicked active";
    }

    let productHTML = `
      <div class="productCard">
        <span class="discount">-${roundDiscount}% OFF</span>
        <div class="${heartClass}" onclick="favourite(${product.id}, this)">
          <i class="fa-solid fa-heart"></i>
        </div>
        <img src="${product.images[0]}" alt="${product.title}">
        <h3>${product.title}</h3>
        <div class="productInfo">
          <span class="category-tag">${product.category}</span>
          <div class="mega-row">
            <p class="price">$${product.price}</p>
            <p class="rating">
              <i class="fa-solid fa-star" style="color: #ffc107;"></i> ${product.rating}
            </p>
          </div>
        </div>
        <button class="cartButton" onclick="cartButton(${product.id})">Add to cart</button>
      </div>
    `;
    container.innerHTML = container.innerHTML + productHTML;
  }
}

let cartItems = [];
if (localStorage.getItem("cartItems")) {
  cartItems = JSON.parse(localStorage.getItem("cartItems"));
}

const cartContainer = document.getElementById("sideResult");

function cartButton(productId) {
  const getMyData = localStorage.getItem("products");
  if (!getMyData) return;

  const allProducts = JSON.parse(getMyData);

  let chosenProduct = null;
  for (let i = 0; i < allProducts.length; i++) {
    if (allProducts[i].id === productId) {
      chosenProduct = Object.assign({}, allProducts[i]);
      break;
    }
  }

  if (chosenProduct) {
    let existingItem = null;
    for (let i = 0; i < cartItems.length; i++) {
      if (cartItems[i].id === productId) {
        existingItem = cartItems[i];
        break;
      }
    }

    if (existingItem) {
      existingItem.quantity += 1;
      alert(
        chosenProduct.title +
          " has been added to cart before. Quantity increased!",
      );
    } else {
      chosenProduct.quantity = 1;
      cartItems.push(chosenProduct);
      alert(chosenProduct.title + " added to cart!");
    }

    localStorage.setItem("cartItems", JSON.stringify(cartItems));
    updateBadge();
    cartCard();
  }
}

function cartCard() {
  if (!cartContainer) return;
  cartContainer.innerHTML = "";

  let grandTotal = 0;

  for (let i = 0; i < cartItems.length; i++) {
    const newItem = cartItems[i];
    let itemTotalPrice = newItem.price * newItem.quantity;
    grandTotal += itemTotalPrice;

    let itemImageSrc = Array.isArray(newItem.images)
      ? newItem.images[0]
      : newItem.images;

    let cartItemHTML = `
      <div style="display: flex; align-items: center; margin-bottom: 15px; border-bottom: 1px solid #aaa; padding-bottom: 10px;">
        <img src="${itemImageSrc}" style="width: 50px; height: 50px; object-fit: contain; margin-right: 10px;">
        
        <div style="flex-grow: 1;">
          <h4 style="margin: 0; font-size: 16px;">${newItem.title}</h4>
          <p style="margin: 5px 0 0 0; font-size: 14px; color: green;">$${newItem.price} x ${newItem.quantity}</p>
          <p style="margin: 2px 0 0 0; font-size: 12px; color: #555;">Subtotal: $${Math.round(itemTotalPrice)}</p>
        </div>

        <div style="display:flex; font-size:15px; gap:8px; align-items: center;">
          <button onclick="changeQuantity(${i}, -1)" style="cursor:pointer; padding: 2px 6px;"><i class="fa-solid fa-minus"></i></button>
          <span>${newItem.quantity}</span>
          <button onclick="changeQuantity(${i}, 1)" style="cursor:pointer; padding: 2px 8px;"><i class="fa-solid fa-plus"></i></button>
          
          <button onclick="removeCartItem(${i})" style="cursor:pointer; border:none; background:transparent;font-size:20px; margin-left: 7px; color: red;">
            <i class="fa-solid fa-trash"></i>
          </button>
        </div>
      </div>
    `;
    cartContainer.innerHTML += cartItemHTML;
  }

  if (cartItems.length > 0) {
    cartContainer.innerHTML += `
      <div style="margin-top: 20px; font-weight: bold; font-size: 18px;
       text-align: left; padding-top: 10px; border-top: 2px solid #333;">
        Grand Total: $${Math.round(grandTotal)}
      </div>
    `;
  } else {
    cartContainer.innerHTML =
      "<p style='text-align:center; color:#777;'>Your cart is empty.</p>";
  }
}

function changeQuantity(index, amount) {
  cartItems[index].quantity += amount;

  if (cartItems[index].quantity < 1) {
    removeCartItem(index);
    return;
  }

  localStorage.setItem("cartItems", JSON.stringify(cartItems));
  updateBadge();
  cartCard();
}

function removeCartItem(index) {
  cartItems.splice(index, 1);
  localStorage.setItem("cartItems", JSON.stringify(cartItems));
  updateBadge();
  cartCard();
}

function updateBadge() {
  const badgeElement = document.getElementById("badge");
  if (badgeElement) {
    let totalCount = 0;
    for (let i = 0; i < cartItems.length; i++) {
      totalCount += cartItems[i].quantity;
    }
    badgeElement.innerHTML = totalCount;
  }
}

let favorites = [];
if (localStorage.getItem("userFavorites")) {
  favorites = JSON.parse(localStorage.getItem("userFavorites"));
}

function favourite(productId, element) {
  const getMyData = localStorage.getItem("products");
  if (!getMyData) return;

  const allProducts = JSON.parse(getMyData);
  let productTitle = "Product";

  for (let i = 0; i < allProducts.length; i++) {
    if (allProducts[i].id === productId) {
      productTitle = allProducts[i].title;
      break;
    }
  }

  let targetIndex = favorites.indexOf(productId);

  if (targetIndex === -1) {
    favorites.push(productId);
    if (element) element.classList.add("active");
    alert(productTitle + " is added to favourite");
  } else {
    favorites.splice(targetIndex, 1);
    if (element) element.classList.remove("active");
    alert(productTitle + "is deleted from favourite");
  }

  localStorage.setItem("userFavorites", JSON.stringify(favorites));

  getMYdata();
  displayFavoritesList();
}

function displayFavoritesList() {
  const listContainer = document.getElementById("mylist");
  if (!listContainer) return;

  listContainer.innerHTML = "";

  const getMyData = localStorage.getItem("products");
  if (!getMyData || favorites.length === 0) {
    listContainer.innerHTML =
      "<p style='text-align:center; color:#777; width:100%;'>No favorite items added yet.</p>";
    return;
  }

  const allProducts = JSON.parse(getMyData);

  for (let i = 0; i < favorites.length; i++) {
    let favId = favorites[i];

    for (let i = 0; i < allProducts.length; i++) {
      if (allProducts[i].id === favId) {
        const product = allProducts[i];
        let roundDiscount = Math.round(product.discountPercentage);

        let favCardHTML = `
          <div class="productCard">
            <span class="discount">-${roundDiscount}% OFF</span>
            <div class="favouriteClicked active" onclick="favourite(${product.id}, this)">
              <i class="fa-solid fa-heart"></i>
            </div>
            <img src="${product.images[0]}" alt="${product.title}">
            <h3>${product.title}</h3>
            <div class="productInfo">
              <span class="category-tag">${product.category}</span>
              <div class="mega-row">
                <p class="price">$${product.price}</p>
                <p class="rating">
                  <i class="fa-solid fa-star" style="color: #ffc107;"></i> ${product.rating}
                </p>
              </div>
            </div>
            <button class="cartButton" onclick="cartButton(${product.id})">Add to cart</button>
          </div>
        `;

        listContainer.innerHTML += favCardHTML;
        break;
      }
    }
  }
}

function reveal() {
  const logs = document.getElementById("logs");
  if (logs) {
    logs.classList.toggle("visible");
  }
}

function navActive(clickedLink) {
  const allLinks = document.querySelectorAll("#logs a");
  allLinks.forEach(function (singleLink) {
    singleLink.classList.remove("active");
  });
  clickedLink.classList.add("active");
}

function showSideBar() {
  const show = document.getElementById("mySidenav");
  if (!show) return;
  if (show.style.width === "400px") {
    show.style.width = "0px";
  } else {
    show.style.width = "400px";
  }

  // let x = document.getElementById("closeBtn");

}


fetchData();
updateBadge();
cartCard();

const firstNavLink = document.querySelector("#logs a");
if (firstNavLink) {
  navActive(firstNavLink);
}
