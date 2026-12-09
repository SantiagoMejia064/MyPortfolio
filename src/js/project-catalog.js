async function initializeProjectCatalog() {
    const panel = document.getElementById('catalog-filters');
    const filterForm = document.getElementById('catalog-filter-form');
    const categoryOptions = document.getElementById('catalog-category-options');
    const yearOptions = document.getElementById('catalog-year-options');
    const technologyOptions = document.getElementById('catalog-technology-options');
    const grid = document.getElementById('catalog-grid');
    const template = document.getElementById('catalog-card-template');
    const count = document.getElementById('catalog-count');
    const empty = document.getElementById('catalog-empty');
    const loading = document.getElementById('catalog-loading');
    const errorMessage = document.getElementById('catalog-error');
    const desktopFilters = window.matchMedia('(min-width: 768px)');

    loading.hidden = false;

    function addOption(container, name, value, labelText, checked = false) {
        const label = document.createElement('label');
        const input = document.createElement('input');
        const text = document.createElement('span');
        const isCategory = name === 'category';

        input.type = isCategory ? 'radio' : 'checkbox';
        input.name = name;
        input.value = value;
        input.defaultChecked = checked;
        if (isCategory) input.className = 'visually-hidden';
        text.textContent = labelText;
        label.append(input);
        if (!isCategory) {
            const checkmark = document.createElement('span');
            checkmark.className = 'catalog-checkmark';
            checkmark.setAttribute('aria-hidden', 'true');
            label.append(checkmark);
        }
        label.append(text);
        container.append(label);

        return text;
    }

    async function getProjects() {
        const response = await fetch(new URL('projects.json', portfolioDataPath));
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        return response.json();
    }

    try {
        const [projects] = await Promise.all([getProjects(), initialPortfolioLanguage]);
        if (!portfolioTranslations) throw new Error('Missing translations');

        projects.sort((first, second) => second.year - first.year || first.order - second.order);

        const categoryLabels = Object.entries(portfolioTranslations.catalogCategories).map(([key, label]) => ({
            key,
            text: addOption(categoryOptions, 'category', key, label, key === 'all'),
        }));

        const years = new Set(projects.map((project) => project.year));
        years.forEach((year) => addOption(yearOptions, 'year', year, year));

        const technologies = [...new Set(projects.flatMap((project) => project.technologies))];
        technologies.sort((first, second) => first.localeCompare(second));
        technologies.forEach((technology) => addOption(technologyOptions, 'technology', technology, technology));

        const cards = projects.map((project) => {
            const card = template.content.firstElementChild.cloneNode(true);
            const image = card.querySelector('.catalog-card-image');
            const title = card.querySelector('.catalog-card-title');
            const description = card.querySelector('.catalog-card-description');
            const category = card.querySelector('.catalog-card-category');
            const year = card.querySelector('.catalog-card-year');

            card.href = project.href;
            title.id = `catalog-title-${project.id}`;
            card.setAttribute('aria-labelledby', title.id);
            image.src = project.image;
            year.dateTime = String(project.year);
            year.textContent = project.year;
            grid.append(card);

            return { project, card, image, title, description, category };
        });

        function updateResults() {
            const filters = new FormData(filterForm);
            const category = filters.get('category');
            const selectedYears = filters.getAll('year').map(Number);
            const selectedTechnologies = filters.getAll('technology');
            let visible = 0;

            cards.forEach(({ project, card }) => {
                const matchesCategory = category === 'all' || project.categories.includes(category);
                const matchesYear = !selectedYears.length || selectedYears.includes(project.year);
                const matchesTechnology = !selectedTechnologies.length
                    || project.technologies.some((technology) => selectedTechnologies.includes(technology));
                card.hidden = !(matchesCategory && matchesYear && matchesTechnology);
                if (!card.hidden) visible++;
            });

            const { countOne, countOther } = portfolioTranslations.catalog;
            count.textContent = visible === 1 ? countOne : countOther.replace('{count}', visible);
            empty.hidden = visible !== 0;
        }

        function translateCatalog() {
            const categories = portfolioTranslations.catalogCategories;
            categoryLabels.forEach(({ key, text }) => { text.textContent = categories[key]; });

            cards.forEach(({ project, image, title, description, category }) => {
                const text = portfolioTranslations[project.translationKey];
                title.textContent = text.title;
                image.alt = text.coverAlt;
                description.textContent = text.catalogSummary ?? text.summary;
                category.textContent = project.categories.map((key) => categories[key]).join(' · ');
            });

            updateResults();
        }

        function updatePanel() {
            panel.open = desktopFilters.matches;
        }

        filterForm.addEventListener('change', updateResults);
        document.getElementById('catalog-clear').addEventListener('click', () => {
            filterForm.reset();
            updateResults();
        });
        document.addEventListener('portfolio:languagechange', translateCatalog);
        desktopFilters.addEventListener('change', updatePanel);

        updatePanel();
        translateCatalog();
        panel.hidden = false;
        count.hidden = false;
    } catch (error) {
        grid.replaceChildren();
        errorMessage.hidden = false;
        console.error('Could not load the project catalog.', error);
    } finally {
        loading.hidden = true;
    }
}

initializeProjectCatalog();
