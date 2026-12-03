'use strict';

document.documentElement.classList.add('js-ready');

const $ = (selector, root = document) =>
    root.querySelector(selector);

const $$ = (selector, root = document) => 
    [...root.querySelectorAll(selector)];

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

// highlight active nav link

$$('[data-nav]').forEach(link => {
    if (link.dataset.nav === page) {
        link.classList.add('active')
    }
});

// mobile nav toggle 

const navToggle = $('.nav-toggle');

navToggle?.addEventListener('click', () => {
    const nav = $('.nav-links');

    const open = nav.classList.toggle('open');

    navToggle.setAttribute(
        'aria-expanded',
        String(open)
    );

    navToggle.textContent = open ? '✕' : '☰';
});


// reveal animations

const revealItems = $$('.reveal');

if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');

                    observer.unobserve(entry.target);
                }
            });
        },
        { threshold: 0.08}
    );

    revealItems.forEach(item => {
        observer.observe(item);
    });
} else {
    revealItems.forEach(item => {
        item.classList.add('visible');
    })
}


// hero slider

const slides = $$('.hero-slide');

if (slides.length) {
     
    let current = 0;
    let timer;

    //display selected slide

    const show = (index) => {
        current = (index + slides.length) % slides.length;

        slides.forEach((slide, i) => {
            slide.classList.toggle('active', i === current);

            slide.setAttribute(
                'aria-hidden', 
                String(i !== current)
            );
        });

        // update dots

        $$('[data-dot]').forEach((button, i) => {
            button.classList.toggle(
                'active',
                i === current
            );
        });

        //update slide counter

        $('.slide-counter').textContent = 
        `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;

    };

    //automatic slider

    const reset = () => {
        clearInterval(timer);

        timer = setInterval(() => {
            show(current + 1);
        }, 6500);
    };

    //previous /next buttons

    $$('[data-slide]').forEach(button => {
        button.addEventListener('click', () => {
            show(
                current + (
                    button.dataset.slide === 'next' ? 1 : -1
                )
            );

            reset();
        });
    });

    //slider dots

    $$('[data-dot]').forEach(button => {
        button.addEventListener('click', () => {
            show(Number(button.dataset.dot));

            reset();
        });
    });

    reset();

    //pause slider when tab is hidden

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            clearInterval(timer);
        } else {
            reset();
        }
    });
}


/* favorites and menu filtering*/

//read data from localStorage dsafely

const safeRead = (key, fallback) => {
    try{
        return JSON.parse(localStorage.getItem(key)) ?? fallback;
    } catch {
        return fallback;
    }
};

//load saved favorites

let favorites = safeRead('luna_favorites', []);

if (!Array.isArray(favorites)) {
    favorites = [];
}

const menuCards = $$('.dish-cards');

if (menuCards.length) {

    let filter = 'All';
    let search = '';
    let onlyFavorites = false;

    //update menu cards

    const update = () => {

        let shown = 0;

        menuCards.forEach(card => {
            const favoriteButton = card.querySelector('[data-favorite]');

            const name = favoriteButton.dataset.favorite;

            const matches = 
                (filter ==='All'|| card.dataset.category === filter) &&
                card.dataset.name.includes(search) &&
                (!onlyFavorites || favorites.includes(name));

            card.hidden = !matches;

            if (matches) {
                shown++;
            }

            const liked = favorites.includes(name);

            const heart = $('.favorite-btn', card);

            heart.classList.toggle('is-favorite', liked);

            heart.textContent = liked ? 'Saved' : 'Save';

            heart.setAttribute('aria-pressed', String(liked));

            $('.dish-action', card).firstChild.textContent = liked ? 'Remove from favorites' : 'Savw to favorites';



        });

        //update menu information

        $('#menu-count').textContent = `Showing ${shown} of ${menuCards.length} dishes`;

        $('#favorite-count').textContent = favorites.length;

        $('#empty-menu').hidden = shown !== 0;

        $('#show-favorites').classList.toggle('selected', onlyFavorites);
    };

    //category filters 

    $$('[data-filter]').forEach(button => {
        button.addEventListener('click', () => {
            filter = button.dataset.filter;

            $$('[data-filter]').forEach(item => {
                item.classList.toggle('selected', item === button);
            });

            update();
        });
    });

    //search dishes

    $('#dish-search').addEventListener('input', event => {
        search = event.target.value.trim().toLowerCase();

        update();
    });

    //add or remove favs

    $$('[data-favorites]').forEach(button => {
        button.addEventListener('click', () => {
            const name = button.dataset.favorite;

            if(favorites.includes(name)) {
                favorites = favorites.filter(item => item !== name);
            } else {
                favorites = [...favorites, name];
            }

            localStorage.setItem('luna_favorites', JSON.stringify(favorites));

            notify(
                favorites.includes(name) ? `${name} saved to your favorites` : `${name} removed from favorites`
            );

            update();
        });
    });

    //show only favs
    
    $('#show-favorites').addEventListener('click', () => {

        onlyFavorites = !onlyFavorites;

        update();

    });

    //clear all filters

    $('#clear-menu').addEventListener('click', () => {
        filter = 'All';
        search = '';
        onlyFavorites = false;

        $('#dish-search').value = '';

        $$('[data-filter]').forEach(button => {
            button.classList.toggle('selected', button.dataset.filter === 'All');
        });

        update();
    });

    update();

}


/* newsletter form */

$$('.newsletter').forEach(form => {
    form.addEventListener('submit', event => {
        event.preventDefault();

        const field = $('input', form);

        if(field.checkValidity()) {

            form.nextElementSibling.textContent = 'Thank you! This is a demo subscription.';

            field.value = '';
        } else {
            field.reportValidity();
        }
    });
});

/* password visibility */

$$('.password-toggle').forEach(button => {
    button.addEventListener('click', () => {

        const input = $('input', button.parentElement);

        const visible = input.type === 'password';

        input.type = visible ? 'text' : 'password';

        button.textContent = visible ? 'Hide' : 'Show';

        button.setAttribute('aria-label', visible ? 'Hide password' : 'Show password');
    });
});

/* authentication helpers */

//display validation error

const error = (input, message) => {
    input.classList.toggle('invalid', !!message);

    const element = input.closest('.field')?.querySelector('.field-error');

    if (element) {
        element.textContent = message;
    }

    return !message;
};

//validate email

const validEmail = email =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// Display authentication message

const setMessage =(form,message , success = false) =>{
    
    const element = $('.auth-message', form);

    element.textContent = message;

    element.className =
       'auth-message ' + (success ? 'success' : 'error');
}

//* registration form * 

const register = $('#register-form');
 
if(register){

    const password = $('#register-password');

    //password strenght checker

    const strength = ()=>{

        const value = password.value;

        const score = [
            value.length >= 8,
            /[a-z]/i.test(value),
            /[0-9]/.test(value),
            /[^a-z0-9]/i.test(value),
        ].filter(Boolean).length;

        const bar =$('#strength-bar');

        bar.style.width = (score * 25) + '%';

         bar.style.background =[
            '#ddd',
            '#c94c45',
            '#d5a145',
            '#7c9c65',
            '#286e51'
         ][score];

         $('#strength-label').textContent =
         value 
         ?['Very weak','Weak', 'Fair','Good', 'Strong'][score]+'password'
         :'Use 8+ charchaters , including a number and a lerrer.';

    };

         password.addEventListener('input', strength);

         //registration submission

         register.addEventListener('submit', event => {
              event.preventDefault()

              const first = $('#first-name');
              const last = $('#last-name');
              const email = $('#register-email');
              const confirm = $('#confirm-password');

              let ok = true;

              //validate first name

              ok=error(
                first,
                first.value.trim().length < 2
                ? 'Enter at least 2 characters'
                : ''
              ) && ok;

              //validate last name

              ok=error(
                last,
                last.value.trim().length <2 
                ? 'Enter at least 2 characters'
                : ''
              ) && ok ;

              //validate email
              ok = error(
                email,
                !validEmail(email.value.trim())
                ? 'Enter a valid email address'
                : ''
              ) && ok;

              //validate password

               ok=error(
               password,
               password.value.length < 8 ||
               !/[a-z]/i.test(password.value) ||
               !/[0-9]/.test(password.value) 
                         ? 'Use at least 8 charachters,a letter , and a number.'
                         :''
              )&& ok ;

              //confrim password

              ok=error(
                confirm,
                confirm.value  !== password.value
                ? 'Password do not match.'
                :''
              )&& ok;

              //accept terms
              if (!$('#terms').checked){

                setMessage(
                    register,
                    'Please accept the demo account notice.'
                );
                ok = false;
              }

              if (!ok) return;
              
              // check existing accounts

              const accounts = safeRead('luna_demo_accounts',[]);
              if (
                accounts.some(account =>
                    account.email === email.value.trim().toLowerCase()
                )
              ){

                setMessage(
                    register,
                    'This demo email is already register . Please sign.'
                );
                return;
              }

              // save new account

              accounts.push({
                first: first.value.trim(),
                last:last.value.trim(),
                    email: email.value.trim().toLowerCase(),
                    password:password.value
          } );

          localStorage.setItem(
            'luna_demo_accounts',
            JSON.stringify(accounts)
          );
          
          //save current user

          localStorage.setItem(
            'luna_current_user',
            JSON.stringify({
                first:first.value.trim(),
                email:email.value.trim().toLowerCase()
            })
          );
          //success message

          setMessage(
            register,
            `Benvenuto,${first.value.trim()}! Your demo account is ready. Rediceting to the menu...`,
            true
          );

          register.reset();

          strength();
          // redirect to the menu

          setTimeout(()=>{
            location.href = 'menu.html';
          },1600);
              

         });
}

         //*login form*

         const login = $('#login-form');
         if(login){
            // load remeberead email

            const saved = localStorage.getItem('luna_remember_email');

            if(saved){
                $('#login-email').value = saved;
            }
            //login submission

            login.addEventListener('submit',event =>{
                event.preventDefault();
                const email = $('#login-email');
                const password = $('#login-password');
                let ok =true;

                //validate email

                ok=error(
                    email,
                    !validEmail(email.value.trim())
                    ?'Please enter a valid email.'
                    :''
                )&&ok;

                //validate password

                ok= error(
                    password,
                    password.value.trim().length === 0
                    ?
                    'please enter your password'
                    :''
                )&& ok;


                if (!ok) return ;
                // find matching account

                const accounts =safeRead('luna_demo_accounts',[]);
                const user = accounts.find(accounts =>
                    accounts.email === email.value.trim().toLowerCase()&&
                    accounts.password === password.value
                );

                if(!user){
                    setMessage(
                        login,
                        'we could not find a matching demo account.please check your details or register.'
                    );
                    return;
                }
                //remeber email
                 if($('#remember-me').checked){
                    localStorage.setItem(
                        'luna_remember_email',
                        email.value.trim()
                    );

                 } else{
                    localStorage.removeItem('luna_remember_email');
                 }

                 //save current user

                 localStorage.setItem(
                    'luna_current_user',
                    JSON.stringify({
                        first: user.first,
                        email: user.email
                    })

                 );

                 //success message

                 setMessage(
                    login,
                `Welcome back, ${user.first}! Taking you to the menu...`,
                true
                 );

                 //redirect to menu

                 setTimeout(() =>{
                    location.href ='menu.html'
                 },1300);




            });

            //forgot password

            $('#forgot-password')?addEventListener('click', () =>
                notify(
                    'Demo project: password recovery requires a real backend. Please register a new demo account.'
                )
            );
        
         };
  