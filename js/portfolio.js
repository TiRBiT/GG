const portfolioItems = [
    {
        id: 1,
        image: 'https://cdn-st3.vigbo.com/u6258/7695/blog/993843/1171367/75896970/1000-AMF-1d6cf6b56ab57cc806907919cb1bf646.jpg',
        category: 'portrait',
        title: 'Индивидуальный портрет',
        description: 'Студийная портретная съемка с профессиональным светом'
    },
    {
        id: 2,
        image: 'https://the-wedding.ru/upload/photo/CompanyWeddingOrganizer/1069/foto_045.jpg', 
        category: 'wedding',
        title: 'Свадебная церемония',
        description: 'Торжественная церемония в красивом месте'
    },
    {
        id: 3,
        image: 'https://blog.alexandersakulin.com/storage/app/media/gallery/_Fashion/Alpaca-2020/04_dec_20-Alp-h_0065-r-1800-opt.jpg', 
        category: 'commercial',
        title: 'Фото для бренда',
        description: 'Коммерческая съемка для fashion-бренда'
    },
    {
        id: 4,
        image: 'https://primeclass.io/journal/ru/content/images/2021/04/portfolio-modeli-image.jpg', 
        category: 'portrait',
        title: 'Модельное портфолио',
        description: 'Создание профессионального портфолио для модели'
    },
    {
        id: 5,
        image: 'https://lh5.googleusercontent.com/proxy/WBeILpcj0Zx-ptlswsez_Wt9TlK2W1H6bmps0accsz8j5aE5FMbgKudA8JHgoRcHLqc5QPmVuiqsbXaUorjV9N_7JZdthyQjToA', 
        category: 'family',
        title: 'Семейная фотосессия',
        description: 'Теплые семейные фотографии в студии'
    },
    {
        id: 6,
        image: 'https://i.pinimg.com/736x/22/1c/13/221c136d3a6b6fad8d416fc4a9d8eacd.jpg', 
        category: 'wedding',
        title: 'Love Story',
        description: 'Романтическая съемка пары в парке'
    },
    {
        id: 7,
        image: 'https://alexandersakulin.com/wp-content/uploads/2022/05/11-aug_21-Valet-113420-rf2-2000_60p.jpg',
        category: 'commercial',
        title: 'Корпоративный портрет',
        description: 'Профессиональные фото для компании'
    },
    {
        id: 8,
        image: 'https://i0.wp.com/elenadremova.ru/wordpress/wp-content/uploads/2016/08/IMG_3905-1s.jpg?w=569&h=385', 
        category: 'family',
        title: 'Детская фотосессия',
        description: 'Яркие и эмоциональные детские фотографии'
    },
    {
        id: 9,
        image: 'https://lh5.googleusercontent.com/wo1wtQjUCMCfsh0as7tp1N37x-VEDV2y5ZvSmglNJrP_hq11FJkI6eObK-LywXKg_lEN0NN-shEEuCVMyOvDLgrs3UcB2_IBOWQxFD0bDzPGRCBYjT7tgq4C2e-vzNZhWAqbZRLkWEPA99E8xw', 
        category: 'portrait',
        title: 'Мужской портрет',
        description: 'Стильная портретная съемка в студии'
    }
];

class Portfolio {
    constructor() {
        this.currentFilter = 'all';
        this.currentIndex = 0;
        this.filteredItems = [];
        this.init();
    }

    init() {
        this.renderPortfolio();
        this.bindEvents();
    }

    renderPortfolio() {
        const grid = document.getElementById('portfolio-grid');
        
        this.filteredItems = this.currentFilter === 'all' 
            ? portfolioItems 
            : portfolioItems.filter(item => item.category === this.currentFilter);

        if (this.filteredItems.length === 0) {
            grid.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-images"></i>
                    <h3>Работы не найдены</h3>
                    <p>Попробуйте выбрать другую категорию</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = this.filteredItems.map(item => `
            <div class="portfolio-item" data-category="${item.category}" data-id="${item.id}">
                <img src="${item.image}" alt="${item.title}" loading="lazy">
                <div class="portfolio-overlay">
                    <span class="portfolio-category">${this.getCategoryName(item.category)}</span>
                    <h3 class="portfolio-title">${item.title}</h3>
                    <p class="portfolio-description">${item.description}</p>
                </div>
            </div>
        `).join('');

        document.querySelectorAll('.portfolio-item').forEach((item, index) => {
            item.addEventListener('click', () => {
                this.openLightbox(index);
            });
        });
    }

    getCategoryName(category) {
        const categories = {
            'portrait': 'Портреты',
            'wedding': 'Свадьбы',
            'commercial': 'Коммерческие',
            'family': 'Семейные'
        };
        return categories[category] || category;
    }

    bindEvents() {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                
                this.currentFilter = e.target.dataset.filter;
                this.renderPortfolio();
            });
        });

        const lightbox = document.getElementById('lightbox');
        const lightboxClose = document.querySelector('.lightbox-close');
        const lightboxPrev = document.querySelector('.lightbox-prev');
        const lightboxNext = document.querySelector('.lightbox-next');

        lightboxClose.addEventListener('click', () => this.closeLightbox());
        lightboxPrev.addEventListener('click', () => this.navigateLightbox(-1));
        lightboxNext.addEventListener('click', () => this.navigateLightbox(1));

        lightbox.addEventListener('click', (e) => {
            if (e.target === lightbox) {
                this.closeLightbox();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (!lightbox.classList.contains('active')) return;
            
            switch(e.key) {
                case 'Escape':
                    this.closeLightbox();
                    break;
                case 'ArrowLeft':
                    this.navigateLightbox(-1);
                    break;
                case 'ArrowRight':
                    this.navigateLightbox(1);
                    break;
            }
        });
    }

    openLightbox(index) {
        this.currentIndex = index;
        const item = this.filteredItems[index];
        const lightbox = document.getElementById('lightbox');
        const lightboxImage = document.querySelector('.lightbox-image');
        const lightboxCaption = document.querySelector('.lightbox-caption');

        lightboxImage.src = item.image;
        lightboxImage.alt = item.title;
        lightboxCaption.textContent = `${item.title} - ${item.description}`;

        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    closeLightbox() {
        const lightbox = document.getElementById('lightbox');
        lightbox.classList.remove('active');
        document.body.style.overflow = 'auto';
    }

    navigateLightbox(direction) {
        this.currentIndex += direction;
        
        if (this.currentIndex < 0) {
            this.currentIndex = this.filteredItems.length - 1;
        } else if (this.currentIndex >= this.filteredItems.length) {
            this.currentIndex = 0;
        }

        this.openLightbox(this.currentIndex);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new Portfolio();
});