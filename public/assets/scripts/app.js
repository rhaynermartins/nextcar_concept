const API_BASE_URL = 'http://localhost:3000';

function getUsuarioLogado() {
    const userStr = sessionStorage.getItem('usuario_logado');
    return userStr ? JSON.parse(userStr) : null;
}

function salvarSessao(usuario) {
    sessionStorage.setItem('usuario_logado', JSON.stringify(usuario));
}

function logout() {
    sessionStorage.removeItem('usuario_logado');
    window.location.href = 'index.html';
}

function isUserAdmin() {
    const user = getUsuarioLogado();
    return user && user.admin === true;
}

const siteData = {
    navLinks: [
        { texto: "Home", url: "index.html" },
        { texto: "Vistorias", url: "#" },
        { texto: "Tabela FIPE", url: "#" },
        { texto: "Notícias", url: "#" }
    ],
    sidebarLinks: [
        { texto: "Home", url: "index.html" },
        { texto: "Calendário", url: "calendario.html" },
        { texto: "Meus Favoritos", url: "favoritos.html", requireLogin: true },
        { texto: "Categorias", url: "#", isTitle: true },
        { texto: "SUV", url: "#" },
        { texto: "Sedan", url: "#" },
        { texto: "Hatch", url: "#" },
        { texto: "Adicionar Novo Carro", url: "cadastro_carros.html", requireAdmin: true }
    ],
    footerInfo: {
        social: [
            { nome: "Facebook", url: "#" },
            { nome: "Instagram", url: "#" },
            { nome: "Twitter", url: "#" }
        ],
        copyright: "&copy; 2025 - NextCar Concept"
    },
    infoAluno: {
        nome: "Rhayner Martins",
        curso: "Ciência da Computação",
        turma: "Manhã",
        sobre: [
            "Este projeto foi desenvolvido como parte da disciplina de Desenvolvimento de Interfaces Web. O objetivo foi criar um catálogo de veículos interativo, para ajudar o usuário na pré-compra, aplicando conceitos de HTML semântico, CSS com Flexbox/Grid para responsividade e manipulação do DOM com JavaScript.",
            "A aplicação permite visualizar carros em destaque, filtrar por categorias e ver detalhes específicos de cada veículo, incluindo uma ficha técnica completa."
        ],
        redesSociais: {
            facebook: "https://facebook.com",
            twitter: "https://twitter.com"
        }
    }
};

function renderHeader() {
    const headerContainer = document.getElementById('header-container');
    if (!headerContainer) return;

    const navLinksHTML = siteData.navLinks.map(link => `<a href="${link.url}">${link.texto}</a>`).join('');
    const user = getUsuarioLogado();

    let loginAreaHTML = '';
    if (user) {
        loginAreaHTML = `
            <div style="display: flex; align-items: center; gap: 10px;">
                <span style="color: #fff;">Olá, <strong>${user.nome}</strong></span>
                <button onclick="logout()" class="btn btn-sm btn-outline-danger">Sair</button>
            </div>
        `;
    } else {
        loginAreaHTML = `
            <a href="login.html" class="btn btn-sm btn-primary">Login / Cadastro</a>
        `;
    }

    headerContainer.innerHTML = `
    <div class="logo">
      <a href="index.html"><img src="assets/imagens/logo-fundo.png" alt="Logo"></a>
    </div>
    <nav class="nav-top">${navLinksHTML}</nav>
    <div class="login-area">
      ${loginAreaHTML}
    </div>
  `;
}

function renderSidebar(showFilter = false) {
    const sidebarContainer = document.getElementById('sidebar-container');
    if (!sidebarContainer) return;

    const user = getUsuarioLogado();
    const isAdmin = isUserAdmin();

    let sidebarHTML = '<ul class="list-unstyled">';

    siteData.sidebarLinks.forEach(link => {
        if (link.requireAdmin && !isAdmin) return;
        if (link.requireLogin && !user) return;

        if (link.isTitle) {
            sidebarHTML += `<li class="sidebar-title">${link.texto}</li>`;
            
            if (showFilter && link.texto === "Categorias") {
                sidebarHTML += `
                    <li>
                        <button class="btn-filtro-sidebar" data-bs-toggle="modal" data-bs-target="#modalFiltro">
                            <i class="bi bi-funnel"></i> Adicionar Filtro
                        </button>
                    </li>
                `;
            }
        } else {
            sidebarHTML += `<li><a href="${link.url}">${link.texto}</a></li>`;
        }
    });

    sidebarHTML += '</ul>';
    sidebarContainer.innerHTML = sidebarHTML;
}

function renderFilterModal() {
    if (document.getElementById('modalFiltro')) return;

    const modalHTML = `
        <div class="modal fade" id="modalFiltro" tabindex="-1" aria-hidden="true">
            <div class="modal-dialog modal-dialog-centered">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title fw-bold"><i class="bi bi-sliders me-2"></i>Filtrar Veículos</h5>
                        <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
                    </div>
                    <div class="modal-body">
                        <form id="form-filtro-modal">
                            <div class="mb-3">
                                <label class="form-label text-secondary small fw-bold">Preço Mínimo</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-dark border-secondary text-white">R$</span>
                                    <input type="number" id="min-preco" class="form-control" placeholder="0">
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label text-secondary small fw-bold">Preço Máximo</label>
                                <div class="input-group">
                                    <span class="input-group-text bg-dark border-secondary text-white">R$</span>
                                    <input type="number" id="max-preco" class="form-control" placeholder="Sem limite">
                                </div>
                            </div>
                            <div class="mb-3">
                                <label class="form-label text-secondary small fw-bold">Marca ou Modelo</label>
                                <input type="text" id="filtro-marca" class="form-control" placeholder="Ex: Honda, Sedan...">
                            </div>
                        </form>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-outline-secondary" id="btn-limpar-filtro">Limpar</button>
                        <button type="button" class="btn btn-primary" data-bs-dismiss="modal" id="btn-aplicar-filtro">Ver Resultados</button>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    document.getElementById('btn-aplicar-filtro').addEventListener('click', () => { renderCarGrid(); });
    
    document.getElementById('btn-limpar-filtro').addEventListener('click', () => {
        document.getElementById('form-filtro-modal').reset();
        const mainSearch = document.getElementById('input-pesquisa');
        if (mainSearch) mainSearch.value = '';
        renderCarGrid();
    });
}

function renderFooter() {
    const footerContainer = document.getElementById('footer-container');
    if (!footerContainer) return;
    const socialLinksHTML = siteData.footerInfo.social.map(link => `<a href="${link.url}">${link.nome}</a>`).join(' | ');
    footerContainer.innerHTML = `<p>Siga-nos nas redes sociais:</p><p>${socialLinksHTML}</p><p>${siteData.footerInfo.copyright}</p>`;
}

function renderInfoAluno() {
    const container = document.getElementById('aluno-info-container');
    if (!container) return;
    const { infoAluno } = siteData;
    
    const paragrafosSobre = infoAluno.sobre.map(p => `<p class="text-secondary">${p}</p>`).join('');
    
    container.innerHTML = `
        <div class="mt-5 pt-4 border-top border-secondary">
            <h2 class="mb-4 fw-bold text-white">Informações do Aluno</h2>
            <div class="row">
                <div class="col-md-8 text-white-50">
                    <h5 class="text-primary fw-bold mb-3">Sobre</h5>
                    ${paragrafosSobre}
                </div>
                <div class="col-md-4 text-white">
                    <h5 class="text-primary fw-bold mb-3">Autoria</h5>
                    <div class="d-flex align-items-start mb-4">
                        <div class="me-3"><i class="bi bi-person-fill text-secondary" style="font-size: 3.5rem;"></i></div>
                        <div>
                            <p class="mb-1"><strong>Aluno:</strong> ${infoAluno.nome}</p>
                            <p class="mb-1"><strong>Curso:</strong> ${infoAluno.curso}</p>
                            <p class="mb-1"><strong>Turma:</strong> ${infoAluno.turma}</p>
                        </div>
                    </div>
                    
                    <h5 class="text-primary fw-bold mb-2">Redes Sociais</h5>
                    <div class="d-flex gap-3">
                        <a href="${infoAluno.redesSociais.facebook}" target="_blank" class="text-white text-decoration-none">
                            <i class="bi bi-facebook fs-3"></i>
                        </a>
                        <a href="${infoAluno.redesSociais.twitter}" target="_blank" class="text-white text-decoration-none">
                            <i class="bi bi-twitter fs-3"></i>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;
}


async function realizarLogin(e) {
    e.preventDefault();
    const loginInput = document.getElementById('login-user').value;
    const passInput = document.getElementById('login-pass').value;

    try {
        const res = await fetch(`${API_BASE_URL}/usuarios`);
        const usuarios = await res.json();
        
        const usuarioEncontrado = usuarios.find(u => u.login === loginInput && u.senha === passInput);

        if (usuarioEncontrado) {
            salvarSessao(usuarioEncontrado);
            alert(`Bem-vindo, ${usuarioEncontrado.nome}!`);
            window.location.href = 'index.html';
        } else {
            alert("Login ou senha inválidos!");
        }
    } catch (err) {
        console.error(err);
        alert("Erro ao conectar com servidor.");
    }
}

async function realizarCadastro(e) {
    e.preventDefault();
    const novoUsuario = {
        nome: document.getElementById('reg-nome').value,
        email: document.getElementById('reg-email').value,
        login: document.getElementById('reg-user').value,
        senha: document.getElementById('reg-pass').value,
        admin: false,
        favoritos: []
    };

    try {
        await fetch(`${API_BASE_URL}/usuarios`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify(novoUsuario)
        });
        alert("Cadastro realizado! Faça login agora.");
        window.location.reload();
    } catch (err) {
        alert("Erro ao cadastrar.");
    }
}

async function toggleFavorito(carroId) {
    const user = getUsuarioLogado();
    if (!user) {
        alert("Você precisa estar logado para favoritar!");
        window.location.href = 'login.html';
        return;
    }

    if (!user.favoritos) user.favoritos = [];

    const index = user.favoritos.findIndex(favId => String(favId) === String(carroId));
    
    if (index === -1) {
        user.favoritos.push(carroId); 
    } else {
        user.favoritos.splice(index, 1); 
    }

    try {
        await fetch(`${API_BASE_URL}/usuarios/${user.id}`, {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ favoritos: user.favoritos })
        });
        
        salvarSessao(user);
        
        if (document.getElementById('grid-favoritos')) {
            renderPageFavoritos();
        } else {
            renderCarGrid();
        }

    } catch (err) {
        console.error("Erro ao salvar favorito", err);
    }
}

async function renderPageFavoritos() {
    const container = document.getElementById('grid-favoritos');
    if (!container) return;

    const user = getUsuarioLogado();
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    if (!user.favoritos || user.favoritos.length === 0) {
        container.innerHTML = "<p class='text-white'>Você ainda não tem favoritos.</p>";
        return;
    }

    try {
        const res = await fetch(`${API_BASE_URL}/carros`);
        const todosCarros = await res.json();
        const carrosFavoritos = todosCarros.filter(c => user.favoritos.map(String).includes(String(c.id)));

        container.innerHTML = '';
        carrosFavoritos.forEach(carro => {
            const html = `
                <article class="car" style="position: relative;">
                    <i class="bi bi-heart-fill text-danger" 
                       style="position: absolute; top: 15px; right: 15px; cursor: pointer; font-size: 1.5rem; z-index: 10; filter: drop-shadow(0 0 3px rgba(0,0,0,0.8));" 
                       onclick="toggleFavorito('${carro.id}')"></i>
                    
                    <a href="detalhes.html?id=${carro.id}" class="text-decoration-none">
                        <img src="${carro.imagem}" alt="${carro.modelo}" loading="lazy">
                        <h3>${carro.modelo}</h3>
                        <p>${carro.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                    </a>
                </article>
            `;
            container.insertAdjacentHTML('beforeend', html);
        });
    } catch (err) {
        console.error(err);
        container.innerHTML = "<p class='text-danger'>Erro ao carregar favoritos.</p>";
    }
}

async function renderCarGrid() {
    const gridContainer = document.querySelector('.grid-cars');
    if (!gridContainer) return;

    gridContainer.innerHTML = `<div class="text-center w-100 py-5"><div class="spinner-border text-primary" role="status"></div></div>`;

    const termoPesquisa = document.getElementById('input-pesquisa')?.value.toLowerCase() || '';
    const minPreco = parseFloat(document.getElementById('min-preco')?.value) || 0;
    const maxPreco = parseFloat(document.getElementById('max-preco')?.value) || Infinity;
    const marcaFiltro = document.getElementById('filtro-marca')?.value.toLowerCase() || '';

    try {
        const response = await fetch(`${API_BASE_URL}/carros`);
        if (!response.ok) throw new Error('Erro ao carregar carros.');
        let carros = await response.json();

        carros = carros.filter(carro => {
            const matchTexto = carro.modelo.toLowerCase().includes(termoPesquisa) || 
                               (carro.descricao && carro.descricao.toLowerCase().includes(termoPesquisa));
            const matchMarca = marcaFiltro === '' || 
                               carro.modelo.toLowerCase().includes(marcaFiltro) ||
                               (carro.marca && carro.marca.toLowerCase().includes(marcaFiltro));
            const matchPreco = carro.preco >= minPreco && carro.preco <= maxPreco;

            return matchTexto && matchMarca && matchPreco;
        });

        gridContainer.innerHTML = '';
        
        if (carros.length === 0) {
            gridContainer.innerHTML = '<div class="alert alert-dark border-secondary text-white w-100 text-center">Nenhum veículo encontrado.</div>';
            return;
        }

        const user = getUsuarioLogado();
        const isAdmin = isUserAdmin();

        carros.forEach(carro => {
            const isFav = user && user.favoritos && user.favoritos.map(String).includes(String(carro.id));
            const heartClass = isFav ? 'bi-heart-fill text-danger' : 'bi-heart text-white';

            let adminActions = '';
            if (isAdmin) {
                adminActions = `
                  <div class="d-flex justify-content-center gap-2 mt-3">
                    <button onclick="prepararEdicao('${carro.id}')" class="btn btn-sm btn-outline-secondary">Editar</button>
                    <button onclick="excluirCarro('${carro.id}')" class="btn btn-sm btn-outline-danger">Excluir</button>
                  </div>
                `;
            }

            const carroHTML = `
                <article class="car">
                    <i class="bi ${heartClass}" 
                        style="position: absolute; top: 15px; right: 15px; cursor: pointer; font-size: 1.5rem; z-index: 10; filter: drop-shadow(0 0 3px rgba(0,0,0,0.8));" 
                        onclick="toggleFavorito('${carro.id}')"></i>

                    <a href="detalhes.html?id=${carro.id}" class="text-decoration-none">
                        <img src="${carro.imagem}" alt="${carro.modelo}" loading="lazy">
                        <h3>${carro.modelo}</h3>
                        <p>${carro.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                        <span class="problema">${carro.problema || ''}</span>
                    </a>
                    ${adminActions}
                </article>
            `;
            gridContainer.insertAdjacentHTML('beforeend', carroHTML);
        });
    } catch (error) {
        console.error("Erro grid:", error);
        gridContainer.innerHTML = "<p class='text-danger'>Erro ao conectar com o servidor.</p>";
    }
}

async function renderCarousel() {
    try {
        const response = await fetch(`${API_BASE_URL}/carros?emDestaque=true`);
        if (!response.ok) throw new Error('Erro destaques');
        const carrosDestaque = await response.json();

        const indicatorsHTML = carrosDestaque.map((carro, index) => `
      <button type="button" data-bs-target="#destaquesCarousel" data-bs-slide-to="${index}" class="${index === 0 ? 'active' : ''}" aria-current="${index === 0 ? 'true' : 'false'}" aria-label="Slide ${index + 1}"></button>
    `).join('');

        const itemsHTML = carrosDestaque.map((carro, index) => `
      <div class="carousel-item ${index === 0 ? 'active' : ''}">
        <a href="detalhes.html?id=${carro.id}">
          <img src="${carro.imagem}" class="d-block w-100" alt="${carro.modelo}">
        </a>
        <div class="carousel-caption d-none d-md-block">
          <h5>${carro.modelo}</h5>
          <p>${carro.destaqueTexto || ''}</p>
        </div>
      </div>
    `).join('');

        return `
      <div id="destaquesCarousel" class="carousel slide carousel-fade" data-bs-ride="carousel">
        <div class="carousel-indicators">${indicatorsHTML}</div>
        <div class="carousel-inner">${itemsHTML}</div>
        <button class="carousel-control-prev" type="button" data-bs-target="#destaquesCarousel" data-bs-slide="prev"><span class="carousel-control-prev-icon" aria-hidden="true"></span><span class="visually-hidden">Anterior</span></button>
        <button class="carousel-control-next" type="button" data-bs-target="#destaquesCarousel" data-bs-slide="next"><span class="carousel-control-next-icon" aria-hidden="true"></span><span class="visually-hidden">Próximo</span></button>
      </div>
    `;
    } catch (error) {
        console.error(error);
        return "<p class='text-white'>Erro ao carregar destaques.</p>";
    }
}

window.atualizarImagemPrincipal = function(element, novaSrc) {
    const mainImg = document.getElementById('main-gallery-img');
    if (mainImg) {
        mainImg.style.opacity = '0.5';
        setTimeout(() => {
            mainImg.src = novaSrc;
            mainImg.style.opacity = '1';
        }, 150);
    }
    document.querySelectorAll('.thumb-item').forEach(thumb => thumb.classList.remove('active'));
    element.classList.add('active');
};

async function renderizarPaginaDetalhes() {
    const mainContainer = document.getElementById('main-content-container');
    const rightColumnContainer = document.getElementById('right-column-container');

    try {
        const params = new URLSearchParams(window.location.search);
        const carroId = params.get('id');

        if (!carroId) {
            mainContainer.innerHTML = `<p class='text-white'>ID não fornecido. <a href="index.html">Voltar</a>.</p>`;
            return;
        }

        const response = await fetch(`${API_BASE_URL}/carros/${carroId}`);
        if (!response.ok) throw new Error('Carro não encontrado.');
        const carro = await response.json();

        const destaqueHTML = `
            <div class="carro-destaque border-0 p-0 mb-4 bg-transparent">
                <h1 class="display-5 fw-bold text-white mb-2" style="word-wrap: break-word;">${carro.modelo}</h1>
                <p class="lead text-secondary">${carro.descricao}</p>
                <div class="row mt-4">
                    <div class="col-md-12">
                        <ul class="list-group list-group-flush bg-transparent">
                            <li class="list-group-item d-flex justify-content-between align-items-center px-0">
                                <span class="text-white-50">Preço</span>
                                <span class="fs-4 fw-bold text-primary">${carro.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                            </li>
                            <li class="list-group-item d-flex justify-content-between px-0">
                                <span class="text-white-50">Ano</span>
                                <span class="text-white">${carro.ano}</span>
                            </li>
                            <li class="list-group-item d-flex justify-content-between px-0">
                                <span class="text-white-50">Problema Crônico</span>
                                <span class="text-danger">${carro.problema}</span>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        `;

        const galeria = carro.galeria || [];
        let galeriaHTML = '';

        if (galeria.length > 0) {
            const imagemPrincipal = galeria[0].src;
            const thumbsHTML = galeria.map((foto, index) => `
                <img src="${foto.src}" alt="${foto.legenda}" class="thumb-item ${index === 0 ? 'active' : ''}" onclick="atualizarImagemPrincipal(this, '${foto.src}')">
            `).join('');

            galeriaHTML = `
                <h2 class="text-white mb-3">Galeria de Fotos</h2>
                <div class="gallery-wrapper">
                    <img id="main-gallery-img" src="${imagemPrincipal}" class="main-gallery-image" alt="Imagem Principal">
                    <div class="thumbnails-container">${thumbsHTML}</div>
                </div>
            `;
        } else {
            galeriaHTML = `
                <h2 class="text-white mb-3">Galeria</h2>
                <div class="gallery-wrapper">
                    <img src="${carro.imagem}" class="main-gallery-image" alt="Capa">
                    <p class="text-secondary text-center mt-2">Sem fotos extras.</p>
                </div>
            `;
        }

        mainContainer.innerHTML = `${destaqueHTML}${galeriaHTML}`;

        const fichaHTML = `
            <div class="ficha-tecnica">
                <h3><i class="bi bi-gear-fill me-2"></i>Ficha Técnica</h3>
                <ul>
                    <li><strong>Motor:</strong> <span>${carro.motor || 'N/A'}</span></li>
                    <li><strong>Potência:</strong> <span>${carro.potencia || 'N/A'}</span></li>
                    <li><strong>Torque:</strong> <span>${carro.torque || 'N/A'}</span></li>
                    <li><strong>Câmbio:</strong> <span>${carro.cambio || 'N/A'}</span></li>
                    <li><strong>Consumo (Cidade):</strong> <span>${carro.consumoCidade || 'N/A'}</span></li>
                    <li><strong>Consumo (Estrada):</strong> <span>${carro.consumoEstrada || 'N/A'}</span></li>
                </ul>
                <div class="mt-4">
                    <h6 class="text-success"><i class="bi bi-hand-thumbs-up me-2"></i>Pontos Positivos</h6>
                    <p class="small text-white-50">${carro.pontosPositivos || '-'}</p>
                    <h6 class="text-danger mt-3"><i class="bi bi-hand-thumbs-down me-2"></i>Pontos Negativos</h6>
                    <p class="small text-white-50">${carro.pontosNegativos || '-'}</p>
                </div>
            </div>
        `;
        rightColumnContainer.innerHTML = fichaHTML;

    } catch (error) {
        console.error("Erro detalhes:", error);
        mainContainer.innerHTML = `<p class='text-danger'>Erro ao carregar detalhes.</p>`;
    }
}

async function renderizarCalendario() {
    const calendarEl = document.getElementById('calendar');
    if (!calendarEl) return;

    try {
        const response = await fetch(`${API_BASE_URL}/carros`);
        if (!response.ok) throw new Error('Erro carros.');
        const carros = await response.json();
        const events = carros
            .filter(carro => carro.dataLancamento)
            .map(carro => ({
                title: carro.modelo,
                start: carro.dataLancamento,
                url: `detalhes.html?id=${carro.id}`,
                allDay: true
            }));

        const calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            locale: 'pt-br',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,listWeek'
            },
            events: events,
            eventClick: function(info) {
                info.jsEvent.preventDefault();
                if (info.event.url) window.location.href = info.event.url;
            },
            height: 'auto'
        });
        calendar.render();
    } catch (error) {
        calendarEl.innerHTML = "<p class='text-danger'>Erro ao carregar o calendário.</p>";
    }
}

async function salvarCarro(event) {
    event.preventDefault();
    const id = document.getElementById('carro-id').value;
    const carro = { 
        modelo: document.getElementById('modelo').value, 
        preco: parseFloat(document.getElementById('preco').value), 
        ano: parseInt(document.getElementById('ano').value), 
        dataLancamento: document.getElementById('dataLancamento').value || null, 
        imagem: document.getElementById('imagem').value, 
        problema: document.getElementById('problema').value, 
        descricao: document.getElementById('descricao').value, 
        motor: document.getElementById('motor').value, 
        potencia: document.getElementById('potencia').value, 
        torque: document.getElementById('torque').value, 
        cambio: document.getElementById('cambio').value, 
        consumoCidade: document.getElementById('consumoCidade').value, 
        consumoEstrada: document.getElementById('consumoEstrada').value, 
        pontosPositivos: document.getElementById('pontosPositivos').value, 
        pontosNegativos: document.getElementById('pontosNegativos').value, 
    };
    if (!carro.dataLancamento) delete carro.dataLancamento;

    let metodo = 'POST'; 
    let url = `${API_BASE_URL}/carros`;
    if (id) { 
        metodo = 'PUT'; 
        url = `${API_BASE_URL}/carros/${id}`; 
        carro.id = id; 
    }

    try { 
        const response = await fetch(url, { 
            method: metodo, 
            headers: { 'Content-Type': 'application/json' }, 
            body: JSON.stringify(carro) 
        }); 
        if (!response.ok) throw new Error('Erro ao salvar.'); 
        alert('Carro salvo com sucesso!'); 
        window.location.href = 'index.html'; 
    } catch (error) { 
        alert('Falha ao salvar o carro.'); 
    }
}

async function prepararEdicao(id) {
    try { 
        const response = await fetch(`${API_BASE_URL}/carros/${id}`); 
        const carro = await response.json(); 
        localStorage.setItem('carroParaEditar', JSON.stringify(carro)); 
        window.location.href = 'cadastro_carros.html'; 
    } catch (error) { console.error(error); }
}

function carregarDadosParaEdicao() {
    const carroJSON = localStorage.getItem('carroParaEditar');
    if (carroJSON) {
        const carro = JSON.parse(carroJSON);
        document.getElementById('carro-id').value = carro.id;
        document.getElementById('modelo').value = carro.modelo;
        document.getElementById('preco').value = carro.preco;
        document.getElementById('ano').value = carro.ano;
        document.getElementById('dataLancamento').value = carro.dataLancamento || '';
        document.getElementById('imagem').value = carro.imagem;
        document.getElementById('problema').value = carro.problema;
        document.getElementById('descricao').value = carro.descricao;
        document.getElementById('motor').value = carro.motor || '';
        document.getElementById('potencia').value = carro.potencia || '';
        document.getElementById('torque').value = carro.torque || '';
        document.getElementById('cambio').value = carro.cambio || '';
        document.getElementById('consumoCidade').value = carro.consumoCidade || '';
        document.getElementById('consumoEstrada').value = carro.consumoEstrada || '';
        document.getElementById('pontosPositivos').value = carro.pontosPositivos || '';
        document.getElementById('pontosNegativos').value = carro.pontosNegativos || '';
        localStorage.removeItem('carroParaEditar');
    }
}

async function excluirCarro(id) { 
    if (!confirm('Tem certeza?')) return; 
    try { 
        await fetch(`${API_BASE_URL}/carros/${id}`, { method: 'DELETE' }); 
        alert('Excluído!'); 
        renderCarGrid(); 
    } catch (e) { alert('Erro.'); } 
}

async function init() {
    const mainContainer = document.getElementById('main-content-container');
    const formCadastro = document.getElementById('form-cadastro');
    const calendarEl = document.getElementById('calendar');
    const loginForm = document.getElementById('form-login');
    const gridFavoritos = document.getElementById('grid-favoritos');
    const params = new URLSearchParams(window.location.search);

    const isHomePage = mainContainer && !params.has('id') && !calendarEl && !formCadastro && !loginForm && !gridFavoritos;

    renderHeader();
    renderSidebar(isHomePage); 
    renderFooter();

    if (loginForm) {
        document.getElementById('form-login').addEventListener('submit', realizarLogin);
        document.getElementById('form-register').addEventListener('submit', realizarCadastro);
    } else if (gridFavoritos) {
        await renderPageFavoritos();
    } else if (formCadastro) {
        if (!isUserAdmin()) { alert("Acesso restrito."); window.location.href = 'index.html'; }
        else { formCadastro.addEventListener('submit', salvarCarro); carregarDadosParaEdicao(); }
    } else if (calendarEl) {
        if(typeof renderizarCalendario === 'function') await renderizarCalendario();
    } else if (params.has('id')) {
        await renderizarPaginaDetalhes();
    } else if (mainContainer) {
        mainContainer.innerHTML = `
            <h2 class="text-white fw-light mb-4">Destaques da Semana</h2>
            <div id="carousel-container-placeholder" class="mb-5">Carregando...</div>
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h2 class="text-white fw-light m-0">Catálogo</h2>
                <input type="text" id="input-pesquisa" class="form-control" placeholder="Buscar rápido..." style="width: 200px; background: #1e1e1e; border: 1px solid #333;">
            </div>
            <div class="grid-cars"></div>
            <div id="aluno-info-container"></div>
        `;
        
        const carouselHTML = await renderCarousel();
        document.getElementById('carousel-container-placeholder').innerHTML = carouselHTML;
        
        if(isHomePage) renderFilterModal();
        
        await renderCarGrid();
        document.getElementById('input-pesquisa').addEventListener('input', () => { renderCarGrid(); });
        renderInfoAluno();
    }
}

document.addEventListener('DOMContentLoaded', init);