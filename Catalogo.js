

// Catalogo.js - VERSIÓN CORREGIDA SIN BUGS
const SELECTORS = {
    cards: '.card',
    modal: '#modal',
    modalImg: '#modalImg',
    modalTitle: '#modalTitle',
    modalAuthor: '#modalAuthor',
    modalYear: '#modalYear',
    modalPrice: '#modalPrice',
    modalVideo: '#modalVideo',
    closeModal: '#closeModal',
    showMoreBtns: '.show-more',
    goBackBtns: '.go-back',
    genreSections: '.genre-section',
    addCart: '#addCart',
    buyNow: '#buyNow',
    menuLinks: '#miniMenu a'
};

const elements = {
    cards: document.querySelectorAll(SELECTORS.cards),
    modal: document.querySelector(SELECTORS.modal),
    modalImg: document.querySelector(SELECTORS.modalImg),
    modalTitle: document.querySelector(SELECTORS.modalTitle),
    modalAuthor: document.querySelector(SELECTORS.modalAuthor),
    modalYear: document.querySelector(SELECTORS.modalYear),
    modalPrice: document.querySelector(SELECTORS.modalPrice),
    modalVideo: document.querySelector(SELECTORS.modalVideo),
    closeModal: document.querySelector(SELECTORS.closeModal),
    showMoreBtns: document.querySelectorAll(SELECTORS.showMoreBtns),
    goBackBtns: document.querySelectorAll(SELECTORS.goBackBtns),
    genreSections: document.querySelectorAll(SELECTORS.genreSections),
    addCart: document.querySelector(SELECTORS.addCart),
    buyNow: document.querySelector(SELECTORS.buyNow),
    menuLinks: document.querySelectorAll(SELECTORS.menuLinks)
};

// 🔹 APLICAR TEMA AL CARGAR (PERSISTENCIA)
function aplicarTemaCatalogo() {
    const temaGuardado = localStorage.getItem("theme");
    const body = document.body;
    const themeToggle = document.querySelector(".theme-toggle");
    const sun = themeToggle?.querySelector(".sun");
    const moon = themeToggle?.querySelector(".moon");
    
    if (temaGuardado === "light") {
        body.classList.add("light-mode");
        if (sun) sun.style.display = "none";
        if (moon) moon.style.display = "inline";
    } else {
        body.classList.remove("light-mode");
        if (sun) sun.style.display = "inline";
        if (moon) moon.style.display = "none";
    }
    console.log('🎨 Tema aplicado en catálogo:', temaGuardado || 'dark');
}

// 🔹 CONFIGURAR BOTÓN DE TEMA EN CATÁLOGO
function configurarTemaCatalogo() {
    const themeToggle = document.querySelector(".theme-toggle");
    const body = document.body;
    const sun = themeToggle?.querySelector(".sun");
    const moon = themeToggle?.querySelector(".moon");

    if (themeToggle) {
        themeToggle.onclick = () => {
            const isLight = !body.classList.contains("light-mode");
            
            if (isLight) {
                body.classList.add("light-mode");
                if (sun) sun.style.display = "none";
                if (moon) moon.style.display = "inline";
            } else {
                body.classList.remove("light-mode");
                if (sun) sun.style.display = "inline";
                if (moon) moon.style.display = "none";
            }
            
            // Guardar preferencia (esto persiste entre páginas)
            localStorage.setItem("theme", isLight ? "light" : "dark");
            console.log('🔄 Tema cambiado a:', isLight ? 'light' : 'dark');
        };
    }
}

// ==============================
// MANEJO DE PARÁMETROS URL PARA ABRIR SECCIONES
// ==============================
const URLSectionManager = {
    init() {
        this.processURLParams();
    },

    processURLParams() {
        const urlParams = new URLSearchParams(window.location.search);
        const sectionParam = urlParams.get('section');
        const highlightParam = urlParams.get('highlight');

        if (sectionParam) {
            setTimeout(() => {
                this.openSection(sectionParam, highlightParam);
            }, 500);
        }
    },

    openSection(sectionName, highlightMovie = null) {
        const section = document.getElementById(sectionName);
        if (!section) {
            console.log('❌ Sección no encontrada:', sectionName);
            return;
        }

        document.querySelectorAll('.genre-section').forEach(sec => {
            sec.style.display = 'none';
        });

        section.style.display = 'block';

        const cards = section.querySelectorAll('.card');
        cards.forEach(card => {
            card.classList.remove('hidden');
        });

        const showMoreBtn = section.querySelector('.show-more');
        const goBackBtn = section.querySelector('.go-back');
        
        if (showMoreBtn) showMoreBtn.classList.add('hidden');
        if (goBackBtn) goBackBtn.classList.remove('hidden');

        window.scrollTo({
            top: section.offsetTop - 80,
            behavior: 'smooth'
        });

        if (highlightMovie) {
            this.highlightMovie(section, highlightMovie);
        }

        console.log('✅ Sección abierta:', sectionName);
    },

    highlightMovie(section, movieTitle) {
        const cards = section.querySelectorAll('.card');
        cards.forEach(card => {
            if (card.dataset.title === decodeURIComponent(movieTitle)) {
                card.style.animation = 'pulseHighlight 2s ease-in-out';
                card.style.boxShadow = '0 0 25px rgba(0, 123, 255, 0.6)';
                
                setTimeout(() => {
                    card.scrollIntoView({ 
                        behavior: 'smooth', 
                        block: 'center' 
                    });
                }, 800);
            }
        });
    }
};

// ==============================
// GESTOR DE BÚSQUEDA EN TIEMPO REAL
// ==============================
const SearchManager = {
    init() {
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.oninput = (e) => this.filterCards(e.target.value);
            this.processURLSearchParam();
            console.log('🔍 Búsqueda en tiempo real activada');
        }
    },
    
    processURLSearchParam() {
        const urlParams = new URLSearchParams(window.location.search);
        const searchParam = urlParams.get('search');
        if (searchParam) {
            const searchInput = document.querySelector('.search-input');
            if (searchInput) {
                searchInput.value = searchParam;
                this.filterCards(searchParam);
            }
        }
    },
    
    filterCards(searchTerm) {
        const cards = document.querySelectorAll('.card');
        let resultsCount = 0;
        const genreSections = document.querySelectorAll('.genre-section');
        
        cards.forEach(card => {
            const title = card.dataset.title?.toLowerCase() || '';
            const author = card.dataset.author?.toLowerCase() || '';
            const genre = card.closest('.genre-section')?.getAttribute('data-genre') || '';
            const search = searchTerm.toLowerCase().trim();
            
            if (!search) {
                card.style.display = 'block';
                card.classList.remove('search-hidden');
                resultsCount++;
                return;
            }
            
            const matches = title.startsWith(search) || 
                           author.startsWith(search) || 
                           genre.startsWith(search);
            
            if (matches) {
                card.style.display = 'block';
                card.classList.remove('search-hidden');
                resultsCount++;
                this.highlightMatch(card, search);
            } else {
                card.style.display = 'none';
                card.classList.add('search-hidden');
            }
        });
        
        genreSections.forEach(section => {
            const visibleCards = section.querySelectorAll('.card:not([style*="display: none"])');
            if (visibleCards.length > 0) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
        
        this.showResultsCount(resultsCount, cards.length, searchTerm);
    },
    
    highlightMatch(card, searchTerm) {
        card.style.transform = 'scale(1.02)';
        card.style.boxShadow = '0 8px 25px rgba(0, 123, 255, 0.4)';
        setTimeout(() => {
            if (card.style.display !== 'none') {
                card.style.transform = 'scale(1)';
                card.style.boxShadow = '0 8px 20px rgba(230, 57, 70, 0.3)';
            }
        }, 1000);
    },
    
    showResultsCount(found, total, searchTerm) {
        let counter = document.querySelector('.search-results-counter');
        if (!counter && searchTerm) {
            counter = document.createElement('div');
            counter.className = 'search-results-counter';
            document.body.appendChild(counter);
        }
        
        if (counter) {
            if (searchTerm) {
                counter.textContent = `${found} de ${total} resultados que empiezan con "${searchTerm}"`;
                counter.style.display = 'block';
                
                if (!counter.querySelector('.clear-search')) {
                    const clearBtn = document.createElement('button');
                    clearBtn.className = 'clear-search';
                    clearBtn.textContent = '×';
                    clearBtn.title = 'Limpiar búsqueda';
                    clearBtn.onclick = () => {
                        const searchInput = document.querySelector('.search-input');
                        if (searchInput) {
                            searchInput.value = '';
                            this.filterCards('');
                        }
                        window.history.replaceState({}, '', window.location.pathname);
                    };
                    counter.appendChild(clearBtn);
                }
            } else {
                counter.style.display = 'none';
            }
        }
    }
};

// ==============================
// FUNCIONES DE MODAL
// ==============================
const ModalManager = {
    async open(card) {
        const tieneSesion = await this.verificarSesion();
        if (!tieneSesion) {
            this.mostrarModalLoginRequerido();
            return;
        }

        const cardData = this.extractCardData(card);
        this.populateModal(cardData);
        
        if (!elements.modal.open) {
            elements.modal.showModal();
        }
    },

    async verificarSesion() {
        try {
            if (window.supabase) {
                const { data: { user }, error } = await window.supabase.auth.getUser();
                if (error) {
                    console.error('Error verificando sesión:', error);
                    return false;
                }
                return !!user;
            }
            return false;
        } catch (error) {
            console.error('Error inesperado verificando sesión:', error);
            return false;
        }
    },

    mostrarModalLoginRequerido() {
        const loginModal = document.createElement('dialog');
        loginModal.className = 'modal login-required-modal improved-modal';
        loginModal.innerHTML = `
            <div class="modal-content improved-modal-content">
                <div class="modal-header">
                    <div class="modal-icon">🔐</div>
                    <h2 class="modal-title">Iniciar Sesión Requerido</h2>
                </div>
                <div class="modal-body">
                    <p class="modal-message">Para ver los detalles de las películas y realizar compras, necesitas iniciar sesión.</p>
                </div>
                <div class="modal-footer improved-modal-footer">
                    <button id="btnIniciarSesion" class="btn-primary improved-btn-primary">Iniciar Sesión</button>
                    <button id="btnCerrarLoginModal" class="btn-secondary improved-btn-secondary">Cerrar</button>
                </div>
            </div>
        `;

        document.body.appendChild(loginModal);
        loginModal.showModal();

        loginModal.querySelector('#btnIniciarSesion').onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.mostrarModalAuth();
            loginModal.close();
            setTimeout(() => loginModal.remove(), 300);
        };

        loginModal.querySelector('#btnCerrarLoginModal').onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            loginModal.close();
            setTimeout(() => loginModal.remove(), 300);
        };

        loginModal.onclick = (e) => {
            if (e.target === loginModal) {
                loginModal.close();
                setTimeout(() => loginModal.remove(), 300);
            }
        };
    },

    mostrarModalAuth() {
        const event = new CustomEvent('abrirModalAuth');
        document.dispatchEvent(event);
    },

    extractCardData(card) {
        return {
            img: card.dataset.img || card.querySelector('img').src,
            title: card.dataset.title || 'Sin título',
            author: card.dataset.author || 'Desconocido',
            year: card.dataset.year || '----',
            price: card.dataset.price || '0.00',
            video: card.dataset.video || ''
        };
    },

    populateModal(data) {
        elements.modalImg.src = data.img;
        elements.modalTitle.textContent = data.title;
        elements.modalAuthor.textContent = data.author;
        elements.modalYear.textContent = data.year;
        elements.modalPrice.textContent = data.price;
        elements.modalVideo.src = data.video;
    },

    close() {
        if (elements.modal.open) {
            elements.modal.close();
            elements.modalVideo.src = '';
        }
    }
};

// ==============================
// FUNCIONES DE GESTIÓN DE CONTENIDO
// ==============================
const ContentManager = {
    showMore(btn) {
        const section = btn.closest('.genre-section');
        const hiddenCards = section.querySelectorAll('.card.hidden');
        hiddenCards.forEach(card => card.classList.remove('hidden'));
        btn.classList.add('hidden');
        const goBackBtn = section.querySelector('.go-back');
        goBackBtn.classList.remove('hidden');
        this.hideOtherSections(section);
    },

    goBack(btn) {
        elements.genreSections.forEach(section => {
            section.style.display = 'block';
            const cards = section.querySelectorAll('.card');
            cards.forEach((card, index) => {
                if (index >= 3) card.classList.add('hidden');
            });
            const showMoreBtn = section.querySelector('.show-more');
            const goBackBtn = section.querySelector('.go-back');
            if (showMoreBtn) showMoreBtn.classList.remove('hidden');
            if (goBackBtn) goBackBtn.classList.add('hidden');
        });
    },

    hideOtherSections(currentSection) {
        elements.genreSections.forEach(section => {
            if (section !== currentSection) {
                section.style.display = 'none';
            }
        });
    },

    initCardsVisibility() {
        elements.genreSections.forEach(section => {
            const cards = section.querySelectorAll('.card');
            cards.forEach((card, index) => {
                if (index >= 3) {
                    card.classList.add('hidden');
                }
            });
        });
    }
};

// ==============================
// FUNCIONES DE NAVEGACIÓN
// ==============================
const NavigationManager = {
    initMenuLinks() {
        elements.menuLinks.forEach(link => {
            link.onclick = (e) => this.handleMenuClick(e);
        });
        window.addEventListener('scroll', () => this.handleScroll());
    },

    handleMenuClick(event) {
        event.preventDefault();
        const targetId = event.currentTarget.getAttribute('href').substring(1);
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
            window.scrollTo({
                top: targetSection.offsetTop - 100,
                behavior: 'smooth'
            });
        }
    },

    handleScroll() {
        let currentSection = '';
        const scrollPosition = window.pageYOffset + 150;
        
        elements.genreSections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            if (scrollPosition >= sectionTop && 
                scrollPosition < sectionTop + sectionHeight) {
                currentSection = section.getAttribute('data-genre');
            }
        });
        
        NavigationManager.updateActiveMenuLink(currentSection);
    },

    updateActiveMenuLink(currentSection) {
        elements.menuLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSection}`) {
                link.classList.add('active');
            }
        });
    }
};

// ==============================
// FUNCIONES DE INTERACCIÓN DE USUARIO
// ==============================
const UserInteractionManager = {
    initActionButtons() {
        this.cleanupActionButtons();
        
        if (elements.addCart) {
            elements.addCart.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.accionProtegida('carrito');
            };
        }
        if (elements.buyNow) {
            elements.buyNow.onclick = (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.comprarAhora();
            };
        }
    },

    cleanupActionButtons() {
        [elements.addCart, elements.buyNow].forEach(btn => {
            if (btn) {
                const newBtn = btn.cloneNode(true);
                btn.parentNode.replaceChild(newBtn, btn);
                if (btn === elements.addCart) elements.addCart = newBtn;
                if (btn === elements.buyNow) elements.buyNow = newBtn;
            }
        });
    },

    async accionProtegida(accion) {
        const tieneSesion = await this.verificarSesion();
        
        if (!tieneSesion) {
            this.mostrarModalLoginRequerido(accion);
            return;
        }

        switch (accion) {
            case 'carrito':
                await this.agregarAlCarritoDesdeModal();
                break;
            case 'compra':
                this.comprarAhora();
                break;
        }
    },

    async verificarSesion() {
        try {
            if (window.supabase) {
                const { data: { user }, error } = await window.supabase.auth.getUser();
                if (error) {
                    console.error('Error verificando sesión:', error);
                    return false;
                }
                return !!user;
            }
            return false;
        } catch (error) {
            console.error('Error inesperado verificando sesión:', error);
            return false;
        }
    },

    mostrarModalLoginRequerido(accion) {
        const acciones = {
            'carrito': 'añadir al carrito', 
            'compra': 'realizar compras'
        };

        const loginModal = document.createElement('dialog');
        loginModal.className = 'modal login-required-modal improved-modal';
        loginModal.innerHTML = `
            <div class="modal-content improved-modal-content">
                <div class="modal-header">
                    <div class="modal-icon">🔐</div>
                    <h2 class="modal-title">Acción Requiere Sesión</h2>
                </div>
                <div class="modal-body">
                    <p class="modal-message">Para ${acciones[accion]}, necesitas iniciar sesión en tu cuenta.</p>
                </div>
                <div class="modal-footer improved-modal-footer">
                    <button id="btnIniciarSesionAccion" class="btn-primary improved-btn-primary">Iniciar Sesión</button>
                    <button id="btnCerrarAccionModal" class="btn-secondary improved-btn-secondary">Cancelar</button>
                </div>
            </div>
        `;

        document.body.appendChild(loginModal);
        loginModal.showModal();

        loginModal.querySelector('#btnIniciarSesionAccion').onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.mostrarModalAuth();
            loginModal.close();
            setTimeout(() => loginModal.remove(), 300);
        };

        loginModal.querySelector('#btnCerrarAccionModal').onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            loginModal.close();
            setTimeout(() => loginModal.remove(), 300);
        };

        loginModal.onclick = (e) => {
            if (e.target === loginModal) {
                loginModal.close();
                setTimeout(() => loginModal.remove(), 300);
            }
        };
    },

    mostrarModalAuth() {
        const event = new CustomEvent('abrirModalAuth');
        document.dispatchEvent(event);
    },

    async agregarAlCarritoDesdeModal() {
        const tieneSesion = await this.verificarSesion();
        
        if (!tieneSesion) {
            this.mostrarModalLoginRequerido('carrito');
            return;
        }

        const peliculaData = {
            title: elements.modalTitle.textContent,
            price: parseFloat(elements.modalPrice.textContent),
            img: elements.modalImg.src,
            author: elements.modalAuthor.textContent,
            year: elements.modalYear.textContent
        };

        const event = new CustomEvent('agregarAlCarrito', { detail: peliculaData });
        document.dispatchEvent(event);
        
        this.mostrarNotificacionSobreModal('✅ Añadido al carrito 🛒', 'exito');
        
        setTimeout(() => {
            ModalManager.close();
        }, 1000);
    },

    async comprarAhora() {
        const tieneSesion = await this.verificarSesion();
        
        if (!tieneSesion) {
            this.mostrarModalLoginRequerido('compra');
            return;
        }

        try {
            const { data: { user } } = await supabase.auth.getUser();
            
            const peliculaData = {
                title: elements.modalTitle.textContent,
                price: parseFloat(elements.modalPrice.textContent),
                img: elements.modalImg.src,
                author: elements.modalAuthor.textContent,
                year: elements.modalYear.textContent
            };

            const total = peliculaData.price;
            
            console.log('🛒 Procesando compra individual:', peliculaData);

            const { data, error } = await supabase
                .from('pedidos')
                .insert([
                    {
                        user_id: user.id,
                        username: user.email.split('@')[0],
                        tipo_pedido: 'carrito',
                        productos: [peliculaData],
                        estado: 'pendiente',
                        fecha_hora: new Date().toISOString()
                    }
                ])
                .select()

            if (error) {
                console.error('❌ Error detallado de Supabase:', error);
                throw error;
            }

            console.log('✅ Pedido individual guardado:', data);
            
            ModalManager.close();
            
            if (data && data[0]) {
                const pedidoId = data[0].id;
                if (window.wilcashSystem && window.wilcashSystem.mostrarModalPago) {
                    window.wilcashSystem.mostrarModalPago(pedidoId, total);
                    this.mostrarNotificacion('🎉 ¡Compra realizada! Genera tu código de pago', 'exito');
                } else {
                    this.mostrarNotificacion('🎉 ¡Compra realizada! Estado: Pendiente', 'exito');
                }
            }
            
        } catch (error) {
            console.error('❌ Error al procesar compra individual:', error);
            this.mostrarNotificacion('❌ Error al procesar compra: ' + error.message, 'error');
        }
    },

    mostrarNotificacionSobreModal(mensaje, tipo = 'info') {
        // Remover notificaciones existentes primero
        const notificacionesExistentes = document.querySelectorAll('.notificacion-sobre-modal');
        notificacionesExistentes.forEach(notif => notif.remove());

        const notificacion = document.createElement('div');
        notificacion.className = `notificacion-sobre-modal ${tipo}`;
        notificacion.innerHTML = `
            <div class="notificacion-contenido">
                <span class="notificacion-icono">${tipo === 'exito' ? '✅' : '⚠️'}</span>
                <span class="notificacion-texto">${mensaje}</span>
            </div>
        `;

        notificacion.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: ${tipo === 'exito' ? '#00b894' : tipo === 'error' ? '#e63946' : '#007bff'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            z-index: 10002;
            font-family: 'Poppins', sans-serif;
            font-weight: 600;
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
            animation: slideInNotification 0.3s ease;
            border: 2px solid ${tipo === 'exito' ? '#00a085' : tipo === 'error' ? '#c1121f' : '#0056b3'};
        `;

        document.body.appendChild(notificacion);

        setTimeout(() => {
            if (notificacion.parentNode) {
                notificacion.style.animation = 'slideOutNotification 0.3s ease';
                setTimeout(() => {
                    if (notificacion.parentNode) {
                        notificacion.parentNode.removeChild(notificacion);
                    }
                }, 300);
            }
        }, 3000);

        notificacion.onclick = () => {
            notificacion.style.animation = 'slideOutNotification 0.3s ease';
            setTimeout(() => {
                if (notificacion.parentNode) {
                    notificacion.parentNode.removeChild(notificacion);
                }
            }, 300);
        };
    },

    mostrarNotificacion(mensaje, tipo = 'info') {
        if (window.sistemaAuth && window.sistemaAuth.mostrarNotificacion) {
            window.sistemaAuth.mostrarNotificacion(mensaje, tipo);
        } else {
            const notificacion = document.createElement('div');
            notificacion.className = `notificacion-simple ${tipo}`;
            notificacion.textContent = mensaje;
            notificacion.style.cssText = `
                position: fixed;
                top: 100px;
                right: 20px;
                background: ${tipo === 'exito' ? '#00b894' : tipo === 'error' ? '#e63946' : '#007bff'};
                color: white;
                padding: 12px 20px;
                border-radius: 8px;
                z-index: 10002;
                font-family: 'Poppins', sans-serif;
            `;
            document.body.appendChild(notificacion);
            
            setTimeout(() => {
                if (notificacion.parentNode) {
                    notificacion.parentNode.removeChild(notificacion);
                }
            }, 3000);
        }
    }
};

// ==============================
// VERIFICACIÓN DE CONTEXTO
// ==============================
const ContextManager = {
    isUserInteracting: false,
    
    init() {
        document.addEventListener('click', (e) => {
            this.isUserInteracting = true;
        });
        document.addEventListener('keydown', (e) => {
            this.isUserInteracting = true;
        });
    },
    
    shouldExecuteAction() {
        return this.isUserInteracting;
    }
};

// ==============================
// INICIALIZACIÓN DE EVENT LISTENERS
// ==============================
const EventManager = {
    init() {
        this.cleanupExistingListeners();
        this.initCardEvents();
        this.initModalEvents();
        this.initButtonEvents();
        this.initNavigation();
        this.initUserInteractions();
        this.initCardsVisibility();
        this.initSearch();
        ContextManager.init();
    },

    cleanupExistingListeners() {
        elements.cards.forEach(card => {
            const newCard = card.cloneNode(true);
            card.parentNode.replaceChild(newCard, card);
        });
        elements.cards = document.querySelectorAll(SELECTORS.cards);
        
        elements.showMoreBtns.forEach(btn => {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
        });
        elements.goBackBtns.forEach(btn => {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
        });
        
        elements.showMoreBtns = document.querySelectorAll(SELECTORS.showMoreBtns);
        elements.goBackBtns = document.querySelectorAll(SELECTORS.goBackBtns);
    },

    initCardEvents() {
        // Usar event delegation para evitar múltiples listeners
        document.addEventListener('click', (e) => {
            const card = e.target.closest('.card');
            if (card) {
                e.preventDefault();
                e.stopPropagation();
                ModalManager.open(card);
            }
        });
        
        document.addEventListener('dblclick', async (e) => {
            const card = e.target.closest('.card');
            if (card) {
                e.preventDefault();
                e.stopPropagation();
                
                const tieneSesion = await UserInteractionManager.verificarSesion();
                
                if (!tieneSesion) {
                    UserInteractionManager.mostrarModalLoginRequerido('compra');
                    return;
                }

                try {
                    const { data: { user } } = await supabase.auth.getUser();
                    
                    const peliculaData = {
                        title: card.dataset.title || 'Sin título',
                        price: parseFloat(card.dataset.price || '0'),
                        img: card.dataset.img || card.querySelector('img').src,
                        author: card.dataset.author || 'Desconocido',
                        year: card.dataset.year || '----'
                    };

                    const total = peliculaData.price;
                    
                    console.log('🛒 Procesando compra rápida:', peliculaData);

                    const { data, error } = await supabase
                        .from('pedidos')
                        .insert([
                            {
                                user_id: user.id,
                                username: user.email.split('@')[0],
                                tipo_pedido: 'carrito',
                                productos: [peliculaData],
                                estado: 'pendiente',
                                fecha_hora: new Date().toISOString()
                            }
                        ])
                        .select()

                    if (error) {
                        console.error('❌ Error detallado de Supabase:', error);
                        throw error;
                    }

                    console.log('✅ Pedido rápido guardado:', data);
                    
                    if (data && data[0]) {
                        const pedidoId = data[0].id;
                        if (window.wilcashSystem && window.wilcashSystem.mostrarModalPago) {
                            window.wilcashSystem.mostrarModalPago(pedidoId, total);
                            UserInteractionManager.mostrarNotificacion('🎉 ¡Compra rápida realizada! Genera tu código de pago', 'exito');
                        } else {
                            UserInteractionManager.mostrarNotificacion('🎉 ¡Compra rápida realizada! Estado: Pendiente', 'exito');
                        }
                    }
                    
                } catch (error) {
                    console.error('❌ Error al procesar compra rápida:', error);
                    UserInteractionManager.mostrarNotificacion('❌ Error al procesar compra rápida: ' + error.message, 'error');
                }
            }
        });
    },

    initModalEvents() {
        elements.closeModal.onclick = (e) => {
            e.preventDefault();
            e.stopPropagation();
            ModalManager.close();
        };
        
        elements.modal.onclick = (event) => {
            if (event.target === elements.modal) {
                ModalManager.close();
            }
        };
    },

    initButtonEvents() {
        // Usar event delegation para botones "Ver más" y "Volver"
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('show-more')) {
                e.preventDefault();
                e.stopPropagation();
                ContentManager.showMore(e.target);
            }

            if (e.target.classList.contains('go-back')) {
                e.preventDefault();
                e.stopPropagation();
                ContentManager.goBack(e.target);
            }
        });
    },

    initNavigation() {
        NavigationManager.initMenuLinks();
    },

    initUserInteractions() {
        UserInteractionManager.initActionButtons();
    },

    initCardsVisibility() {
        ContentManager.initCardsVisibility();
    },

    initSearch() {
        SearchManager.init();
    }
};

// ==============================
// ESTILOS DINÁMICOS
// ==============================
const DynamicStyles = {
    inject() {
        const style = document.createElement('style');
        style.textContent = `
            @keyframes pulseHighlight {
                0% { transform: scale(1); box-shadow: 0 0 0px rgba(0, 123, 255, 0.6); }
                50% { transform: scale(1.05); box-shadow: 0 0 30px rgba(0, 123, 255, 0.8); }
                100% { transform: scale(1); box-shadow: 0 0 0px rgba(0, 123, 255, 0.6); }
            }

            .card {
                position: relative;
                cursor: pointer;
                transition: all 0.3s ease;
            }

            .card:active {
                transform: scale(0.98);
            }

            .card.compra-rapida-activa {
                animation: pulseCompra 0.5s ease;
                box-shadow: 0 0 25px rgba(0, 255, 136, 0.5);
            }

            @keyframes pulseCompra {
                0% { transform: scale(1); }
                50% { transform: scale(1.05); }
                100% { transform: scale(1); }
            }

            .card::after {
                content: "Doble click para compra rápida";
                position: absolute;
                bottom: -30px;
                left: 50%;
                transform: translateX(-50%);
                background: linear-gradient(135deg, #007bff, #0056b3);
                color: white;
                padding: 6px 10px;
                font-size: 0.7rem;
                border-radius: 6px;
                opacity: 0;
                transition: opacity 0.3s ease;
                pointer-events: none;
                white-space: nowrap;
                z-index: 10;
                font-weight: 600;
            }

            .card:hover::after {
                opacity: 1;
            }

            #buyNow {
                background: #e63946 !important;
                font-weight: bold;
                position: relative;
                overflow: hidden;
            }

            #buyNow:hover {
                background: #c1121f !important;
                transform: translateY(-2px);
                box-shadow: 0 5px 15px rgba(230, 57, 70, 0.4);
            }

            #buyNow:active {
                transform: translateY(0);
            }

            #buyNow.procesando {
                background: #666 !important;
                cursor: not-allowed;
            }

            #buyNow.procesando::after {
                content: "";
                position: absolute;
                top: 50%;
                left: 50%;
                width: 20px;
                height: 20px;
                margin: -10px 0 0 -10px;
                border: 2px solid transparent;
                border-top: 2px solid white;
                border-radius: 50%;
                animation: spin 1s linear infinite;
            }

            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }

            .notificacion-sobre-modal {
                z-index: 10002 !important;
            }

            .notificacion-contenido {
                display: flex;
                align-items: center;
                gap: 10px;
            }

            .notificacion-icono {
                font-size: 1.2rem;
            }

            .notificacion-texto {
                font-weight: 600;
            }

            @keyframes slideInNotification {
                from {
                    transform: translateX(400px) scale(0.8);
                    opacity: 0;
                }
                to {
                    transform: translateX(0) scale(1);
                    opacity: 1;
                }
            }

            @keyframes slideOutNotification {
                from {
                    transform: translateX(0) scale(1);
                    opacity: 1;
                }
                to {
                    transform: translateX(400px) scale(0.8);
                    opacity: 0;
                }
            }
        `;
        document.head.appendChild(style);
    }
};

// ==============================
// INICIALIZACIÓN DE LA APLICACIÓN
// ==============================
class CatalogApp {
    constructor() {
        this.init();
    }

    init() {
        // PRIMERO aplicar el tema (PERSISTENCIA)
        aplicarTemaCatalogo();
        configurarTemaCatalogo();
        
        if (this.essentialElementsExist()) {
            DynamicStyles.inject();
            EventManager.init();
            URLSectionManager.init();
            this.log('Catálogo inicializado correctamente 🎬');
        } else {
            this.log('Error: Faltan elementos esenciales en el DOM', 'error');
        }
    }

    essentialElementsExist() {
        return elements.modal && elements.cards.length > 0;
    }

    log(message, type = 'info') {
        const styles = {
            info: 'color: #007bff; font-weight: bold;',
            error: 'color: #e63946; font-weight: bold;',
            success: 'color: #28a745; font-weight: bold;'
        };
        console.log(`%c${message}`, styles[type]);
    }
    // 🔹 EN EL MÉTODO cargarContenidoInicial() DE ContenidoDinamicoManager
cargarContenidoInicial() {
    const urlParams = new URLSearchParams(window.location.search);
    const tipoParam = urlParams.get('tipo');
    const sectionParam = urlParams.get('section');
    const highlightParam = urlParams.get('highlight');
    const expandParam = urlParams.get('expand');
    
    if (tipoParam && ['peliculas', 'series', 'animes'].includes(tipoParam)) {
        this.cambiarContenido(tipoParam);
        
        // 🆕 NUEVO: Si hay parámetros de sección y highlight, expandir esa sección
        if (sectionParam && highlightParam && expandParam === 'true') {
            setTimeout(() => {
                this.expandirSeccionYMostrarTarjeta(sectionParam, highlightParam);
            }, 800);
        }
    } else {
        // Por defecto mostrar películas
        this.mostrarPeliculas();
    }
}

// 🆕 MÉTODO MEJORADO: Expandir sección específica y mostrar tarjeta destacada CON SCROLL EXACTO
expandirSeccionYMostrarTarjeta(sectionId, title) {
    console.log(`🎯 Expandir sección: ${sectionId}, Destacar: ${title}`);
    
    const seccion = document.getElementById(sectionId);
    if (seccion) {
        // Expandir la sección (mostrar todas las tarjetas)
        const showMoreBtn = seccion.querySelector('.show-more');
        const goBackBtn = seccion.querySelector('.go-back');
        const hiddenCards = seccion.querySelectorAll('.card.hidden');
        
        if (hiddenCards.length > 0 && showMoreBtn) {
            console.log(`📂 Expandiendo sección: ${hiddenCards.length} tarjetas ocultas`);
            hiddenCards.forEach(card => card.classList.remove('hidden'));
            showMoreBtn.classList.add('hidden');
            if (goBackBtn) goBackBtn.classList.remove('hidden');
        }
        
        // Ocultar otras secciones
        this.ocultarOtrasSecciones(seccion);
        
        // 🆕 ESPERAR A QUE LAS TARJETAS SE RENDERICEN COMPLETAMENTE
        setTimeout(() => {
            this.destacarYScrollTarjeta(seccion, title);
        }, 600);
    } else {
        console.error(`❌ No se encontró la sección: ${sectionId}`);
        
        // 🆕 INTENTAR BUSCAR EN ANIMES SI NO ENCUENTRA LA SECCIÓN
        if (sectionId === 'animes') {
            this.expandirAnimesYMostrarTarjeta(title);
        }
    }
}

// 🆕 NUEVO MÉTODO: Expandir sección de animes y mostrar tarjeta
expandirAnimesYMostrarTarjeta(title) {
    console.log(`🎯 Buscando en animes: ${title}`);
    
    const animesSection = document.querySelector('.animes-section');
    if (animesSection) {
        // Expandir animes (mostrar todas las tarjetas)
        const btnVerMas = document.getElementById('btnVerMasAnimes');
        const btnVolver = document.getElementById('btnVolverAnimes');
        const container = document.getElementById('animesContainer');
        
        if (container) {
            const hiddenCards = container.querySelectorAll('.card.hidden');
            if (hiddenCards.length > 0 && btnVerMas) {
                console.log(`📂 Expandiendo animes: ${hiddenCards.length} tarjetas ocultas`);
                hiddenCards.forEach(card => card.classList.remove('hidden'));
                btnVerMas.classList.add('hidden');
                if (btnVolver) btnVolver.classList.remove('hidden');
            }
            
            // Ocultar otras secciones
            this.ocultarOtrasSecciones(animesSection);
            
            // Esperar y destacar
            setTimeout(() => {
                this.destacarYScrollTarjeta(animesSection, title);
            }, 600);
        }
    }
}

// 🆕 NUEVO MÉTODO: Destacar tarjeta y hacer scroll exacto
destacarYScrollTarjeta(seccion, title) {
    console.log(`🎯 Buscando tarjeta: "${title}"`);
    
    const cards = seccion.querySelectorAll('.card');
    let tarjetaEncontrada = null;
    
    // Buscar la tarjeta exacta
    cards.forEach(card => {
        if (card.dataset.title === title) {
            tarjetaEncontrada = card;
        }
    });
    
    if (tarjetaEncontrada) {
        console.log(`✅ Tarjeta encontrada en posición ${Array.from(cards).indexOf(tarjetaEncontrada) + 1} de ${cards.length}`);
        
        // 🎯 DESTACAR LA TARJETA
        tarjetaEncontrada.style.transform = 'scale(1.05)';
        tarjetaEncontrada.style.boxShadow = '0 0 25px rgba(230, 57, 70, 0.8)';
        tarjetaEncontrada.style.border = '3px solid #e63946';
        tarjetaEncontrada.style.zIndex = '100';
        tarjetaEncontrada.style.transition = 'all 0.4s ease';
        
        // 🎯 SCROLL EXACTO A LA TARJETA
        setTimeout(() => {
            const tarjetaRect = tarjetaEncontrada.getBoundingClientRect();
            const seccionRect = seccion.getBoundingClientRect();
            const offset = 100; // Espacio adicional arriba
            
            // Calcular posición exacta para el scroll
            const scrollY = window.scrollY + tarjetaRect.top - offset;
            
            window.scrollTo({
                top: scrollY,
                behavior: 'smooth'
            });
            
            console.log(`🎯 Scroll realizado a posición: ${scrollY}px`);
            
            // 🎯 EFECTO DE PULSO PARA MEJOR VISUALIZACIÓN
            setTimeout(() => {
                tarjetaEncontrada.style.transform = 'scale(1.08)';
                setTimeout(() => {
                    tarjetaEncontrada.style.transform = 'scale(1.05)';
                }, 200);
            }, 800);
            
        }, 300);
        
    } else {
        console.warn(`⚠️ No se encontró la tarjeta: "${title}"`);
        console.log('📋 Tarjetas disponibles:', Array.from(cards).map(c => c.dataset.title));
        
        // 🆕 INTENTAR BUSCAR CON COINCIDENCIA PARCIAL
        this.buscarCoincidenciaParcial(seccion, title);
    }
}

// 🆕 NUEVO MÉTODO: Buscar coincidencia parcial si no encuentra exacta
buscarCoincidenciaParcial(seccion, title) {
    const cards = seccion.querySelectorAll('.card');
    let tarjetaCercana = null;
    
    cards.forEach(card => {
        const cardTitle = card.dataset.title.toLowerCase();
        const searchTitle = title.toLowerCase();
        
        // Buscar coincidencia parcial
        if (cardTitle.includes(searchTitle) || searchTitle.includes(cardTitle)) {
            tarjetaCercana = card;
        }
    });
    
    if (tarjetaCercana) {
        console.log(`🔍 Encontrada coincidencia parcial: "${tarjetaCercana.dataset.title}"`);
        this.destacarYScrollTarjeta(seccion, tarjetaCercana.dataset.title);
    } else {
        console.error(`❌ No se encontró ninguna coincidencia para: "${title}"`);
        
        // 🆕 MOSTRAR TODAS LAS TARJETAS DISPONIBLES EN CONSOLA
        const availableTitles = Array.from(cards).map(card => card.dataset.title);
        console.log('📋 Todas las tarjetas disponibles en esta sección:', availableTitles);
    }
}

// 🔹 ACTUALIZAR EL MÉTODO cargarContenidoInicial PARA MEJOR DETECCIÓN
cargarContenidoInicial() {
    const urlParams = new URLSearchParams(window.location.search);
    const tipoParam = urlParams.get('tipo');
    const sectionParam = urlParams.get('section');
    const highlightParam = urlParams.get('highlight');
    const expandParam = urlParams.get('expand');
    
    console.log('🔍 Parámetros URL:', { tipoParam, sectionParam, highlightParam, expandParam });
    
    if (tipoParam && ['peliculas', 'series', 'animes'].includes(tipoParam)) {
        this.cambiarContenido(tipoParam);
        
        // 🆕 MEJORADO: Esperar a que el contenido se cargue completamente
        if (sectionParam && highlightParam && expandParam === 'true') {
            console.log('🚀 Iniciando navegación exacta...');
            setTimeout(() => {
                this.expandirSeccionYMostrarTarjeta(sectionParam, highlightParam);
            }, 1000);
        }
    } else {
        // Por defecto mostrar películas
        this.mostrarPeliculas();
    }
}
}

// ==============================
// INICIALIZACIÓN AL CARGAR EL DOM
// ==============================
document.addEventListener('DOMContentLoaded', () => {
    new CatalogApp();
});

window.addEventListener('error', (event) => {
    console.error('Error en el catálogo:', event.error);
});


