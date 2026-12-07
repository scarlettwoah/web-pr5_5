'use strict';

const cartButton = document.querySelector('#cart-button');
const modal = document.querySelector('.modal');
const close = document.querySelector('.close');

const buttonAuth = document.querySelector('.button-auth');
const modalAuth = document.querySelector('.modal-auth');
const closeAuth = document.querySelector('.close-auth');
const logInForm = document.querySelector('#logInForm');
const loginInput = document.querySelector('#login');
const passwordInput = document.querySelector('#password');
const userName = document.querySelector('.user-name');
const buttonOut = document.querySelector('.button-out');

const cardsRestaurants = document.querySelector('.cards-restaurants');
const containerPromo = document.querySelector('.container-promo');
const restaurants = document.querySelector('.restaurants');
const menu = document.querySelector('.menu');
const logo = document.querySelector('.logo');
const cardsMenu = document.querySelector('.cards-menu');
const restaurantTitle = document.querySelector('.restaurant-title');
const rating = document.querySelector('.menu .rating');
const minPrice = document.querySelector('.menu .price');
const category = document.querySelector('.menu .category');

let login = localStorage.getItem('gloDelivery');

const getData = async function (url) {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Помилка за адресою ${url}, статус помилки ${response.status}`);
    }
    return await response.json();
};

const toggleModal = () => {
    modal.classList.toggle('is-open');

    if (modal.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
};

const toggleModalAuth = () => {
    loginInput.style.border = '';
    passwordInput.style.border = '';
    modalAuth.classList.toggle('is-open');

    if (modalAuth.classList.contains('is-open')) {
        disableScroll();
    } else {
        enableScroll();
    }
};

const returnMain = () => {
    containerPromo.classList.remove('hide');
    restaurants.classList.remove('hide');
    menu.classList.add('hide');
};

const authorized = () => {
    const logOut = () => {
        login = null;
        localStorage.removeItem('gloDelivery');
        buttonAuth.style.display = '';
        userName.style.display = '';
        buttonOut.style.display = '';
        userName.textContent = '';
        logInForm.reset();
        buttonOut.removeEventListener('click', logOut);
        returnMain();
        checkAuth();
    };

    userName.textContent = login;
    buttonAuth.style.display = 'none';
    userName.style.display = 'inline';
    buttonOut.style.display = 'flex';
    buttonOut.addEventListener('click', logOut);
};

const notAuthorized = () => {
    const logIn = (event) => {
        event.preventDefault();

        const loginValue = loginInput.value.trim();
        const passwordValue = passwordInput.value.trim();

        if (!loginValue) {
            loginInput.style.border = '2px solid red';
            loginInput.value = '';
        } else {
            loginInput.style.border = '';
        }

        if (!passwordValue) {
            passwordInput.style.border = '2px solid red';
            passwordInput.value = '';
        } else {
            passwordInput.style.border = '';
        }

        if (loginValue && passwordValue) {
            login = loginValue;
            localStorage.setItem('gloDelivery', login);
            toggleModalAuth();
            buttonAuth.removeEventListener('click', toggleModalAuth);
            closeAuth.removeEventListener('click', toggleModalAuth);
            logInForm.removeEventListener('submit', logIn);
            logInForm.reset();
            checkAuth();
        }
    };

    buttonAuth.addEventListener('click', toggleModalAuth);
    closeAuth.addEventListener('click', toggleModalAuth);
    logInForm.addEventListener('submit', logIn);
};

const checkAuth = () => {
    if (login) {
        authorized();
    } else {
        notAuthorized();
    }
};

const createCardRestaurant = ({
    image,
    kitchen,
    name,
    price,
    products,
    stars,
    time_of_delivery: timeOfDelivery,
}) => {
    const card = `
        <a class="card card-restaurant" data-products="${products}" data-name="${name}" data-stars="${stars}" data-price="${price}" data-kitchen="${kitchen}">
            <img src="${image}" alt="${name}" class="card-image" />
            <div class="card-text">
                <div class="card-heading">
                    <h3 class="card-title">${name}</h3>
                    <span class="card-tag tag">${timeOfDelivery} хв</span>
                </div>
                <div class="card-info">
                    <div class="rating">${stars}</div>
                    <div class="price">Від ${price} ₴</div>
                    <div class="category">${kitchen}</div>
                </div>
            </div>
        </a>
    `;

    cardsRestaurants.insertAdjacentHTML('beforeend', card);
};

const createCardGood = ({ description, id, image, name, price }) => {
    const card = document.createElement('div');
    card.className = 'card';
    card.id = id;

    card.insertAdjacentHTML('beforeend', `
        <img src="${image}" alt="${name}" class="card-image" />
        <div class="card-text">
            <div class="card-heading">
                <h3 class="card-title card-title-reg">${name}</h3>
            </div>
            <div class="card-info">
                <div class="ingredients">${description}</div>
            </div>
            <div class="card-buttons">
                <button class="button button-primary button-add-cart">
                    <span class="button-card-text">У кошик</span>
                    <span class="button-cart-svg"></span>
                </button>
                <strong class="card-price-bold">${price} ₴</strong>
            </div>
        </div>
    `);

    cardsMenu.insertAdjacentElement('beforeend', card);
};

const openGoods = (event) => {
    const target = event.target;
    const restaurant = target.closest('.card-restaurant');

    if (restaurant) {
        if (login) {
            const { products, name, stars, price, kitchen } = restaurant.dataset;

            cardsMenu.textContent = '';
            containerPromo.classList.add('hide');
            restaurants.classList.add('hide');
            menu.classList.remove('hide');

            restaurantTitle.textContent = name;
            rating.textContent = stars;
            minPrice.textContent = `Від ${price} ₴`;
            category.textContent = kitchen;

            getData(`./db/${products}`).then((data) => {
                data.forEach(createCardGood);
            });
        } else {
            toggleModalAuth();
        }
    }
};

loginInput.addEventListener('input', () => {
    loginInput.style.border = '';
});

passwordInput.addEventListener('input', () => {
    passwordInput.style.border = '';
});

modalAuth.addEventListener('click', (event) => {
    if (event.target.classList.contains('is-open')) {
        toggleModalAuth();
    }
});

modal.addEventListener('click', (event) => {
    if (event.target.classList.contains('is-open')) {
        toggleModal();
    }
});

cartButton.addEventListener('click', toggleModal);
close.addEventListener('click', toggleModal);

cardsRestaurants.addEventListener('click', openGoods);
logo.addEventListener('click', returnMain);

checkAuth();

getData('./db/partners.json').then((data) => {
    data.forEach(createCardRestaurant);
});
