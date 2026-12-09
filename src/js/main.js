const header = document.querySelector('header');

const menuBtn = document.getElementById('menu-btn');
const navLinks = document.getElementById('header-nav-links');
const links = navLinks ? navLinks.querySelectorAll('a') : [];

const langbtns = document.querySelectorAll("[data-language]");
const textsToChange = document.querySelectorAll("[data-section]");
const portfolioDataPath = new URL('../data/', document.currentScript.src);
let portfolioTranslations;
let latestLanguageRequest = 0;

const changeLanguage = async (language) => {
    const request = ++latestLanguageRequest;

    try {
        const response = await fetch(new URL(`${language}.json`, portfolioDataPath));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (request !== latestLanguageRequest && portfolioTranslations) return;

        textsToChange.forEach((element) => {
            const translation = data[element.dataset.section]?.[element.dataset.value];
            if (translation) element.innerHTML = translation;
        });

        document.documentElement.lang = language;
        langbtns.forEach((button) => {
            if (button.hasAttribute('aria-pressed')) {
                button.setAttribute('aria-pressed', String(button.dataset.language === language));
            }
        });
        portfolioTranslations = data;
        document.dispatchEvent(new Event('portfolio:languagechange'));
    } catch (error) {
        console.error('Could not load portfolio translations.', error);
    }
};

if(menuBtn && navLinks){
    menuBtn.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        if(navLinks.classList.contains('active')){
            menuBtn.innerHTML = '×';
            menuBtn.setAttribute('aria-expanded', 'true');
        } else {
            menuBtn.innerHTML = '☰';
            menuBtn.setAttribute('aria-expanded', 'false');
        }
    });
}

links.forEach(link => {
    link.addEventListener('click', () => {
        navLinks.classList.remove('active');
        menuBtn.innerHTML = '☰';
        menuBtn.setAttribute('aria-expanded', 'false')
    })
});

langbtns.forEach((button) => {
    button.addEventListener("click", () =>{
        localStorage.setItem('portfolioLanguage', button.dataset.language);
        changeLanguage(button.dataset.language);
    })
})

const initialPortfolioLanguage = changeLanguage(localStorage.getItem('portfolioLanguage') === 'en' ? 'en' : 'es');

if(header){
    window.addEventListener("scroll",() => {
        header.classList.toggle("scrolled", window.scrollY > 0);
    });
}
