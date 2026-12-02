'use strict';

document.documentElement.classList.add('js-ready');

const $ = (selector, root = document) =>
    root.querySelector(selector);

const $$ = (selector, root = document) => 
    [...root.querySelector(selector)];

const page = document.body.dataset.page;

const notify = (message) => {
    const toast = $('#toast');

    if(!toast) return;

    toast.textContent = message;
    toast.classList.add('show');

    clearTimeout(window.toastTimeout);

    window.toastTimeout = setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
};

