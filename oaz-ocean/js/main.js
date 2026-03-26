// ============================================
// Океанский Альянс Защиты (ОАЗ)
// Основной JavaScript файл
// ============================================

// Глобальное состояние приложения
const AppState = {
    currentUser: JSON.parse(localStorage.getItem('currentUser')) || null,
    currentSlide: 0,
    selectedProjects: [],
    currentCategory: 'news'
};

// ============================================
// ИНИЦИАЛИЗАЦИЯ
// ============================================
document.addEventListener('DOMContentLoaded', function() {
    initNavigation();
    initSlider();
    initDonatePage();
    initCatalogSwipe();
    updateAuthUI();
});

// ============================================
// НАВИГАЦИЯ
// ============================================
function initNavigation() {
    // Обновляем активный пункт меню
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href')?.includes(currentPage)) {
            link.classList.add('active');
        }
    });
}

function updateAuthUI() {
    const authNav = document.getElementById('authNav');
    if (!authNav) return;
    
    if (AppState.currentUser) {
        const isAdmin = AppState.currentUser.role === 'admin';
        const profileLink = isAdmin ? 'admin.html' : 'profile.html';
        authNav.innerHTML = `
            <a class="nav-link" href="${profileLink}">
                <i class="fas fa-user"></i> ${AppState.currentUser.first_name}
            </a>
            <a class="nav-link" href="#" onclick="logout(); return false;">
                <i class="fas fa-sign-out-alt"></i> Выход
            </a>
        `;
    } else {
        authNav.innerHTML = `
            <a class="nav-link" href="login.html">
                <i class="fas fa-sign-in-alt"></i> Вход/Регистрация
            </a>
        `;
    }
}

function logout() {
    localStorage.removeItem('currentUser');
    AppState.currentUser = null;
    window.location.href = 'index.html';
}

// ============================================
// СЛАЙДЕР
// ============================================
function initSlider() {
    const slider = document.querySelector('.news-slider');
    if (!slider) return;
    
    const slides = slider.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    const prevBtn = document.querySelector('.slider-arrow.prev');
    const nextBtn = document.querySelector('.slider-arrow.next');
    
    if (!slides.length) return;
    
    function showSlide(index) {
        AppState.currentSlide = index;
        slider.style.transform = `translateX(-${index * 100}%)`;
        
        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
        });
    }
    
    function nextSlide() {
        showSlide((AppState.currentSlide + 1) % slides.length);
    }
    
    function prevSlide() {
        showSlide((AppState.currentSlide - 1 + slides.length) % slides.length);
    }
    
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    
    dots.forEach((dot, index) => {
        dot.addEventListener('click', () => showSlide(index));
    });
    
    // Автоматическое перелистывание
    setInterval(nextSlide, 5000);
}

// ============================================
// КАТАЛОГ - СВАЙП МЕЖДУ КАТЕГОРИЯМИ
// ============================================
function initCatalogSwipe() {
    const catalogSection = document.querySelector('.catalog-section');
    if (!catalogSection) return;
    
    const tabs = document.querySelectorAll('.category-tab');
    const newsGrid = document.getElementById('newsGrid');
    
    let touchStartX = 0;
    let touchEndX = 0;
    
    const categories = ['news', 'work', 'help'];
    let currentIndex = 0;
    
    function switchCategory(category) {
        AppState.currentCategory = category;
        currentIndex = categories.indexOf(category);
        
        tabs.forEach(tab => {
            tab.classList.toggle('active', tab.dataset.category === category);
        });
        
        loadNews(category);
    }
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            switchCategory(tab.dataset.category);
        });
    });
    
    // Свайп
    catalogSection.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
    });
    
    catalogSection.addEventListener('touchend', (e) => {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });
    
    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;
        
        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0 && currentIndex < categories.length - 1) {
                // Свайп влево - следующая категория
                switchCategory(categories[currentIndex + 1]);
            } else if (diff < 0 && currentIndex > 0) {
                // Свайп вправо - предыдущая категория
                switchCategory(categories[currentIndex - 1]);
            }
        }
    }
    
    // Загрузка новостей
    function loadNews(category) {
        if (!newsGrid) return;
        
        const newsData = getNewsByCategory(category);
        newsGrid.innerHTML = newsData.map(news => `
            <div class="news-card">
                <img src="${news.image}" alt="${news.title}" class="news-card-image">
                <div class="news-card-content">
                    <h3 class="news-card-title">${news.title}</h3>
                    <p class="news-card-desc">${news.description}</p>
                    <a href="card.html?id=${news.id}" class="news-card-btn">Подробнее</a>
                </div>
            </div>
        `).join('');
    }
    
    // Загружаем начальную категорию
    loadNews('news');
}

function getNewsByCategory(category) {
    const allNews = [
        { id: 1, title: 'Очистка побережья', description: 'Масштабная акция по очистке берегов Балтийского моря', image: 'https://images.unsplash.com/photo-1618477461853-5f8dd68aa395?w=400', category: 'news' },
        { id: 2, title: 'Спасение тюленей', description: 'Операция по спасению пострадавших тюленей', image: 'https://images.unsplash.com/photo-1579165466741-7f35a4755657?w=400', category: 'news' },
        { id: 3, title: 'Исследование кораллов', description: 'Экспедиция по изучению коралловых рифов', image: 'https://images.unsplash.com/photo-1546026423-cc4642628d2b?w=400', category: 'news' },
        { id: 4, title: 'Собрано 500 кг мусора', description: 'Волонтеры собрали 500 кг пластика на побережье', image: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=400', category: 'work' },
        { id: 5, title: 'Спасены 12 тюленей', description: 'В этом месяце мы спасли 12 тюленей', image: 'https://images.unsplash.com/photo-1579165466741-7f35a4755657?w=400', category: 'work' },
        { id: 6, title: 'Нужна помощь волонтеров', description: 'Приглашаем волонтеров на очистку пляжа', image: 'https://images.unsplash.com/photo-1618477461853-5f8dd68aa395?w=400', category: 'help' },
    ];
    
    return allNews.filter(news => news.category === category);
}

// ============================================
// СТРАНИЦА КАРТОЧКИ
// ============================================
function loadCardDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const cardId = urlParams.get('id');
    
    if (!cardId) return;
    
    const cardData = getCardById(parseInt(cardId));
    if (!cardData) return;
    
    const imageEl = document.getElementById('cardImage');
    const titleEl = document.getElementById('cardTitle');
    const contentEl = document.getElementById('cardContent');
    
    if (imageEl) imageEl.src = cardData.image;
    if (titleEl) titleEl.textContent = cardData.title;
    if (contentEl) contentEl.textContent = cardData.content;
    
    // Загружаем комментарии
    loadComments(parseInt(cardId));
}

function getCardById(id) {
    const cards = [
        { id: 1, title: 'Очистка побережья', content: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry\'s standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged.', image: 'https://images.unsplash.com/photo-1618477461853-5f8dd68aa395?w=800' },
        { id: 2, title: 'Спасение тюленей', content: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry\'s standard dummy text ever since the 1500s.', image: 'https://images.unsplash.com/photo-1579165466741-7f35a4755657?w=800' },
        { id: 3, title: 'Исследование кораллов', content: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry\'s standard dummy text ever since the 1500s.', image: 'https://images.unsplash.com/photo-1546026423-cc4642628d2b?w=800' },
        { id: 4, title: 'Собрано 500 кг мусора', content: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.', image: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=800' },
        { id: 5, title: 'Спасены 12 тюленей', content: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.', image: 'https://images.unsplash.com/photo-1579165466741-7f35a4755657?w=800' },
        { id: 6, title: 'Нужна помощь волонтеров', content: 'Lorem Ipsum is simply dummy text of the printing and typesetting industry.', image: 'https://images.unsplash.com/photo-1618477461853-5f8dd68aa395?w=800' },
    ];
    
    return cards.find(c => c.id === id);
}

function loadComments(newsId) {
    const commentsList = document.getElementById('commentsList');
    const commentForm = document.getElementById('commentForm');
    const loginPrompt = document.getElementById('loginPrompt');
    
    if (!commentsList) return;
    
    // Показываем форму или приглашение войти
    if (AppState.currentUser) {
        if (commentForm) commentForm.classList.remove('hidden');
        if (loginPrompt) loginPrompt.classList.add('hidden');
    } else {
        if (commentForm) commentForm.classList.add('hidden');
        if (loginPrompt) loginPrompt.classList.remove('hidden');
    }
    
    // Загружаем комментарии из localStorage
    const comments = JSON.parse(localStorage.getItem(`comments_${newsId}`) || '[]');
    
    if (comments.length === 0) {
        commentsList.innerHTML = '<p class="text-center">Пока нет комментариев. Будьте первым!</p>';
        return;
    }
    
    commentsList.innerHTML = comments.map(comment => `
        <div class="comment-item">
            <div class="comment-author">${comment.author}</div>
            <div class="comment-date">${comment.date}</div>
            <div class="comment-text">${comment.text}</div>
        </div>
    `).join('');
}

function addComment(event) {
    event.preventDefault();
    
    if (!AppState.currentUser) {
        alert('Пожалуйста, войдите в систему, чтобы оставить комментарий');
        return;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const newsId = urlParams.get('id');
    
    const textarea = document.getElementById('commentText');
    const text = textarea.value.trim();
    
    if (!text) return;
    
    const comments = JSON.parse(localStorage.getItem(`comments_${newsId}`) || '[]');
    comments.push({
        author: `${AppState.currentUser.first_name} ${AppState.currentUser.last_name}`,
        text: text,
        date: new Date().toLocaleString('ru-RU')
    });
    
    localStorage.setItem(`comments_${newsId}`, JSON.stringify(comments));
    textarea.value = '';
    loadComments(parseInt(newsId));
}

// ============================================
// СТРАНИЦА ДОНАТОВ
// ============================================
function initDonatePage() {
    const projectsContainer = document.getElementById('projectsContainer');
    if (!projectsContainer) return;
    
    const projects = [
        { id: 1, name: 'Ежегодная очистка океана', image: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=400', amount: 2500 },
        { id: 2, name: 'Спасение морских животных', image: 'https://images.unsplash.com/photo-1579165466741-7f35a4755657?w=400', amount: 3000 },
        { id: 3, name: 'Восстановление кораллов', image: 'https://images.unsplash.com/photo-1546026423-cc4642628d2b?w=400', amount: 2500 },
        { id: 4, name: 'Образовательные программы', image: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=400', amount: 2000 },
    ];
    
    projectsContainer.innerHTML = projects.map(project => `
        <div class="project-item" data-id="${project.id}" data-amount="${project.amount}" onclick="toggleProject(this)">
            <img src="${project.image}" alt="${project.name}">
            <div class="project-item-overlay">${project.name}</div>
            <div class="project-checkbox">✓</div>
        </div>
    `).join('');
}

function toggleProject(element) {
    const id = parseInt(element.dataset.id);
    const amount = parseInt(element.dataset.amount);
    
    element.classList.toggle('selected');
    
    if (element.classList.contains('selected')) {
        AppState.selectedProjects.push({ id, amount });
    } else {
        AppState.selectedProjects = AppState.selectedProjects.filter(p => p.id !== id);
    }
    
    updateDonateSummary();
}

function selectAllProjects() {
    const projects = document.querySelectorAll('.project-item');
    const allSelected = AppState.selectedProjects.length === projects.length;
    
    projects.forEach(project => {
        if (allSelected) {
            project.classList.remove('selected');
        } else {
            project.classList.add('selected');
        }
    });
    
    if (allSelected) {
        AppState.selectedProjects = [];
    } else {
        AppState.selectedProjects = Array.from(projects).map(p => ({
            id: parseInt(p.dataset.id),
            amount: parseInt(p.dataset.amount)
        }));
    }
    
    updateDonateSummary();
}

function updateDonateSummary() {
    const totalAmount = AppState.selectedProjects.reduce((sum, p) => sum + p.amount, 0);
    const summaryElement = document.getElementById('donateAmount');
    if (summaryElement) {
        summaryElement.textContent = totalAmount.toLocaleString('ru-RU');
    }
}

function processPayment() {
    if (AppState.selectedProjects.length === 0) {
        alert('Пожалуйста, выберите хотя бы один проект');
        return;
    }
    
    const totalAmount = AppState.selectedProjects.reduce((sum, p) => sum + p.amount, 0);
    alert(`Спасибо за ваше пожертвование!\nСумма: ${totalAmount.toLocaleString('ru-RU')} руб.\n\nПроекты: ${AppState.selectedProjects.length}`);
    
    // Сохраняем донат в истории
    if (AppState.currentUser) {
        const donations = JSON.parse(localStorage.getItem(`donations_${AppState.currentUser.id}`) || '[]');
        donations.push({
            date: new Date().toISOString(),
            amount: totalAmount,
            projects: AppState.selectedProjects.length
        });
        localStorage.setItem(`donations_${AppState.currentUser.id}`, JSON.stringify(donations));
    }
    
    // Сбрасываем выбор
    AppState.selectedProjects = [];
    document.querySelectorAll('.project-item').forEach(p => p.classList.remove('selected'));
    updateDonateSummary();
}

// ============================================
// АУТЕНТИФИКАЦИЯ
// ============================================
function register(event) {
    event.preventDefault();
    
    const firstName = document.getElementById('firstName').value;
    const lastName = document.getElementById('lastName').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const isVolunteer = document.getElementById('isVolunteer').checked;
    const isDonor = document.getElementById('isDonor').checked;
    
    if (!firstName || !lastName || !email || !password) {
        alert('Пожалуйста, заполните все поля');
        return;
    }
    
    // Определяем роль
    let role = 'user';
    if (isVolunteer && isDonor) {
        role = 'volunteer_donor';
    } else if (isVolunteer) {
        role = 'volunteer';
    } else if (isDonor) {
        role = 'donor';
    }
    
    // Проверяем, не существует ли пользователь
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    if (users.find(u => u.email === email)) {
        alert('Пользователь с таким email уже существует');
        return;
    }
    
    // Создаем пользователя
    const user = {
        id: Date.now(),
        first_name: firstName,
        last_name: lastName,
        email: email,
        password: password,
        role: role
    };
    
    users.push(user);
    localStorage.setItem('users', JSON.stringify(users));
    
    // Авторизуем пользователя
    AppState.currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    alert('Регистрация успешна!');
    window.location.href = 'profile.html';
}

function login(event) {
    event.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Проверка администратора
    if (email === 'admin@oaz-ocean.ru' && password === 'admin123') {
        const admin = {
            id: 1,
            first_name: 'Админ',
            last_name: 'Администратор',
            email: email,
            role: 'admin'
        };
        AppState.currentUser = admin;
        localStorage.setItem('currentUser', JSON.stringify(admin));
        window.location.href = 'admin.html';
        return;
    }
    
    // Проверка обычного пользователя
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const user = users.find(u => u.email === email && u.password === password);
    
    if (!user) {
        alert('Неверный email или пароль');
        return;
    }
    
    AppState.currentUser = user;
    localStorage.setItem('currentUser', JSON.stringify(user));
    
    window.location.href = 'profile.html';
}

// ============================================
// ЛИЧНЫЙ КАБИНЕТ
// ============================================
function initProfile() {
    if (!AppState.currentUser) {
        window.location.href = 'login.html';
        return;
    }
    
    const profileName = document.getElementById('profileName');
    if (profileName) {
        profileName.textContent = `${AppState.currentUser.first_name} ${AppState.currentUser.last_name}`;
    }
    
    // Загружаем данные книжки волонтера
    loadVolunteerBook();
    
    // Загружаем данные книжки благотворителя
    loadDonorBook();
}

function switchBook(bookType) {
    const volunteerBook = document.getElementById('volunteerBook');
    const donorBook = document.getElementById('donorBook');
    const volunteerTab = document.getElementById('volunteerTab');
    const donorTab = document.getElementById('donorTab');
    
    if (bookType === 'volunteer') {
        volunteerBook.classList.remove('hidden');
        donorBook.classList.add('hidden');
        volunteerTab.classList.add('active');
        donorTab.classList.remove('active');
    } else {
        volunteerBook.classList.add('hidden');
        donorBook.classList.remove('hidden');
        volunteerTab.classList.remove('active');
        donorTab.classList.add('active');
    }
}

function loadVolunteerBook() {
    const projectsList = document.getElementById('volunteerProjects');
    const totalProjects = document.getElementById('volunteerTotalProjects');
    const totalHours = document.getElementById('volunteerTotalHours');
    
    if (!projectsList) return;
    
    // Получаем данные из localStorage
    const volunteerData = JSON.parse(localStorage.getItem(`volunteer_${AppState.currentUser?.id}`) || '{"projects": [], "hours": 0}');
    
    const projects = [
        { name: 'Очистка побережья', image: 'https://images.unsplash.com/photo-1618477461853-5f8dd68aa395?w=200' },
        { name: 'Спасение тюленей', image: 'https://images.unsplash.com/photo-1579165466741-7f35a4755657?w=200' },
    ];
    
    projectsList.innerHTML = projects.map(p => `
        <div class="project-card">
            <img src="${p.image}" alt="${p.name}">
            <div>${p.name}</div>
        </div>
    `).join('');
    
    if (totalProjects) totalProjects.textContent = volunteerData.projects?.length || 13;
    if (totalHours) totalHours.textContent = volunteerData.hours || 56;
}

function loadDonorBook() {
    const projectsList = document.getElementById('donorProjects');
    const totalProjects = document.getElementById('donorTotalProjects');
    const totalAmount = document.getElementById('donorTotalAmount');
    
    if (!projectsList) return;
    
    const donations = JSON.parse(localStorage.getItem(`donations_${AppState.currentUser?.id}`) || '[]');
    
    const projects = [
        { name: 'Очистка океана', image: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?w=200' },
        { name: 'Спасение животных', image: 'https://images.unsplash.com/photo-1579165466741-7f35a4755657?w=200' },
    ];
    
    projectsList.innerHTML = projects.map(p => `
        <div class="project-card">
            <img src="${p.image}" alt="${p.name}">
            <div>${p.name}</div>
        </div>
    `).join('');
    
    const totalDonated = donations.reduce((sum, d) => sum + (d.amount || 0), 0);
    
    if (totalProjects) totalProjects.textContent = donations.length || 13;
    if (totalAmount) totalAmount.textContent = (totalDonated / 1000 || 60).toFixed(0);
}

// ============================================
// АДМИНИСТРАТОР
// ============================================
function initAdmin() {
    if (!AppState.currentUser || AppState.currentUser.role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
}

// ============================================
// УПРАВЛЕНИЕ НОВОСТЯМИ
// ============================================
function initNewsManage() {
    if (!AppState.currentUser || AppState.currentUser.role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
    
    loadManageNews();
}

function loadManageNews() {
    const container = document.getElementById('manageList');
    if (!container) return;
    
    const news = JSON.parse(localStorage.getItem('admin_news') || JSON.stringify([
        { id: 1, title: 'Очистка побережья', description: 'Масштабная акция по очистке берегов', category: 'news' },
        { id: 2, title: 'Спасение тюленей', description: 'Операция по спасению тюленей', category: 'news' },
    ]));
    
    container.innerHTML = news.map(item => `
        <div class="manage-card">
            <div class="manage-card-info">
                <h4>${item.title}</h4>
                <p>${item.description}</p>
            </div>
            <div class="manage-card-actions">
                <button class="btn-edit" onclick="editNews(${item.id})">Ред</button>
                <button class="btn-delete" onclick="deleteNews(${item.id})">Удалить</button>
            </div>
        </div>
    `).join('');
}

function openNewsModal() {
    document.getElementById('newsModal').classList.add('active');
}

function closeNewsModal() {
    document.getElementById('newsModal').classList.remove('active');
    document.getElementById('newsForm').reset();
    document.getElementById('newsId').value = '';
}

function saveNews(event) {
    event.preventDefault();
    
    const id = document.getElementById('newsId').value;
    const title = document.getElementById('newsTitle').value;
    const description = document.getElementById('newsDesc').value;
    const content = document.getElementById('newsContent').value;
    const category = document.getElementById('newsCategory').value;
    
    let news = JSON.parse(localStorage.getItem('admin_news') || '[]');
    
    if (id) {
        // Редактирование
        const index = news.findIndex(n => n.id === parseInt(id));
        if (index !== -1) {
            news[index] = { ...news[index], title, description, content, category };
        }
    } else {
        // Добавление
        news.push({
            id: Date.now(),
            title,
            description,
            content,
            category
        });
    }
    
    localStorage.setItem('admin_news', JSON.stringify(news));
    closeNewsModal();
    loadManageNews();
}

function editNews(id) {
    const news = JSON.parse(localStorage.getItem('admin_news') || '[]');
    const item = news.find(n => n.id === id);
    
    if (item) {
        document.getElementById('newsId').value = item.id;
        document.getElementById('newsTitle').value = item.title;
        document.getElementById('newsDesc').value = item.description;
        document.getElementById('newsContent').value = item.content || '';
        document.getElementById('newsCategory').value = item.category;
        openNewsModal();
    }
}

function deleteNews(id) {
    if (!confirm('Вы уверены, что хотите удалить эту новость?')) return;
    
    let news = JSON.parse(localStorage.getItem('admin_news') || '[]');
    news = news.filter(n => n.id !== id);
    localStorage.setItem('admin_news', JSON.stringify(news));
    loadManageNews();
}

// ============================================
// УПРАВЛЕНИЕ ПРОЕКТАМИ ДОНАТОВ
// ============================================
function initProjectsManage() {
    if (!AppState.currentUser || AppState.currentUser.role !== 'admin') {
        window.location.href = 'login.html';
        return;
    }
    
    loadManageProjects();
}

function loadManageProjects() {
    const container = document.getElementById('manageList');
    if (!container) return;
    
    const projects = JSON.parse(localStorage.getItem('admin_projects') || JSON.stringify([
        { id: 1, name: 'Ежегодная очистка океана', description: 'Проект по очистке океана', amount: 2500 },
        { id: 2, name: 'Спасение морских животных', description: 'Реабилитация животных', amount: 3000 },
    ]));
    
    container.innerHTML = projects.map(item => `
        <div class="manage-card">
            <div class="manage-card-info">
                <h4>${item.name}</h4>
                <p>${item.description} - ${item.amount} руб.</p>
            </div>
            <div class="manage-card-actions">
                <button class="btn-edit" onclick="editProject(${item.id})">Ред</button>
                <button class="btn-delete" onclick="deleteProject(${item.id})">Удалить</button>
            </div>
        </div>
    `).join('');
}

function openProjectModal() {
    document.getElementById('projectModal').classList.add('active');
}

function closeProjectModal() {
    document.getElementById('projectModal').classList.remove('active');
    document.getElementById('projectForm').reset();
    document.getElementById('projectId').value = '';
}

function saveProject(event) {
    event.preventDefault();
    
    const id = document.getElementById('projectId').value;
    const name = document.getElementById('projectName').value;
    const description = document.getElementById('projectDesc').value;
    const amount = parseInt(document.getElementById('projectAmount').value);
    
    let projects = JSON.parse(localStorage.getItem('admin_projects') || '[]');
    
    if (id) {
        const index = projects.findIndex(p => p.id === parseInt(id));
        if (index !== -1) {
            projects[index] = { ...projects[index], name, description, amount };
        }
    } else {
        projects.push({
            id: Date.now(),
            name,
            description,
            amount
        });
    }
    
    localStorage.setItem('admin_projects', JSON.stringify(projects));
    closeProjectModal();
    loadManageProjects();
}

function editProject(id) {
    const projects = JSON.parse(localStorage.getItem('admin_projects') || '[]');
    const item = projects.find(p => p.id === id);
    
    if (item) {
        document.getElementById('projectId').value = item.id;
        document.getElementById('projectName').value = item.name;
        document.getElementById('projectDesc').value = item.description;
        document.getElementById('projectAmount').value = item.amount;
        openProjectModal();
    }
}

function deleteProject(id) {
    if (!confirm('Вы уверены, что хотите удалить этот проект?')) return;
    
    let projects = JSON.parse(localStorage.getItem('admin_projects') || '[]');
    projects = projects.filter(p => p.id !== id);
    localStorage.setItem('admin_projects', JSON.stringify(projects));
    loadManageProjects();
}
