// 2. Variáveis de estado do carrinho e Elementos do DOM
let carrinho = [];
const listaProdutosEl = document.getElementById('listaProdutos');
const contadorCarrinhoEl = document.getElementById('contadorCarrinho');
const itensCarrinhoEl = document.getElementById('itensCarrinho');
const totalCarrinhoEl = document.getElementById('totalCarrinho');
const totalPagamentoEl = document.getElementById('totalPagamento');
const finalizarCompraBtn = document.getElementById('finalizarCompra');

// Instâncias dos Modais do Bootstrap
const carrinhoModal = new bootstrap.Modal(document.getElementById('carrinhoModal'));
const pagamentoModal = new bootstrap.Modal(document.getElementById('pagamentoModal'));

// Função para buscar os produtos da API dummyjson.com
async function buscarProdutos() {
    try {
        // Exibe uma mensagem de carregamento
        listaProdutosEl.innerHTML = '<div class="text-center col-12"><div class="spinner-border text-primary" role="status"><span class="visually-hidden">Carregando...</span></div></div>';
        
        // Faz a requisição usando fetch()
        const response = await fetch("https://dummyjson.com/products?limit=10");
        
        if (!response.ok) {
            throw new Error(`Erro de rede: ${response.status}`);
        }

        const data = await response.json();
        
        // Renderiza os produtos após o carregamento
        renderizarProdutos(data.products);
        
    } catch (error) {
        console.error("Erro ao buscar produtos:", error);
        listaProdutosEl.innerHTML = '<div class="alert alert-danger col-12" role="alert">Não foi possível carregar os produtos. Tente novamente mais tarde.</div>';
    }
}

// Função para formatar o preço (brasileiro)
const formatarPreco = (valor) => valor.toFixed(2).replace('.', ',');

// Função para renderizar os produtos na tela
function renderizarProdutos(produtosArray) {
    listaProdutosEl.innerHTML = ''; // Limpa a mensagem de carregamento

    // Filtra e limita a exibição a produtos de coleções masculinas (exemplo)
    const produtosFiltrados = produtosArray.slice(0, 6); // Limita a 6 produtos para simplificar o layout

    produtosFiltrados.forEach(produto => {
        // O valor da API está em Dólar (USD). Vamos simular uma conversão ou usar como está.
        // Usarei o preço da API, que é um placeholder.
        const precoSimulado = produto.price * 5; // Multiplica por 5 para simular R$

        const produtoCardHTML = `
            <div class="col">
                <div class="card h-100">
                    <img src="${produto.thumbnail}" class="card-img-top" alt="${produto.title}">
                    <div class="card-body d-flex flex-column">
                        <h5 class="card-title">${produto.title}</h5>
                        <p class="card-text small text-muted">${produto.description.substring(0, 50)}...</p>
                        <p class="fw-bold fs-5 mt-auto text-primary">R$ ${formatarPreco(precoSimulado)}</p>
                        <button class="btn btn-primary" onclick="adicionarAoCarrinho(${produto.id}, '${produto.title}', ${precoSimulado})">
                            Adicionar
                        </button>
                    </div>
                </div>
            </div>
        `;
        listaProdutosEl.insertAdjacentHTML('beforeend', produtoCardHTML);
    });
}

// --- Funções de Lógica do Carrinho ---

// A função de adicionar ao carrinho agora recebe todos os dados necessários
window.adicionarAoCarrinho = function(id, nome, preco) {
    const itemExistente = carrinho.find(item => item.id === id);
    if (itemExistente) {
        itemExistente.quantidade += 1;
    } else {
        // Adiciona um novo item ao carrinho com os dados passados
        carrinho.push({ id, nome, preco, quantidade: 1 });
    }
    atualizarCarrinho();
    alert(`"${nome}" adicionado!`);
}

window.removerDoCarrinho = function(produtoId) {
    carrinho = carrinho.filter(item => item.id !== produtoId);
    atualizarCarrinho();
}

function atualizarCarrinho() {
    let total = 0;
    let contagem = 0;

    itensCarrinhoEl.innerHTML = ''; 

    if (carrinho.length === 0) {
        itensCarrinhoEl.innerHTML = '<li class="list-group-item text-center text-muted">O carrinho está vazio.</li>';
    }

    carrinho.forEach(item => {
        const subtotal = item.preco * item.quantidade;
        total += subtotal;
        contagem += item.quantidade;

        const li = document.createElement('li');
        li.classList.add('list-group-item', 'd-flex', 'justify-content-between', 'align-items-center');
        li.innerHTML = `
            <div>
                ${item.nome} <span class="badge text-bg-info rounded-pill">x${item.quantidade}</span>
            </div>
            <div>
                <span class="fw-bold">R$ ${formatarPreco(subtotal)}</span>
                <button class="btn btn-danger btn-remover" onclick="removerDoCarrinho(${item.id})">
                    &times;
                </button>
            </div>
        `;
        itensCarrinhoEl.appendChild(li);
    });

    contadorCarrinhoEl.textContent = contagem;
    totalCarrinhoEl.textContent = formatarPreco(total);
}

function mostrarModalPagamento() {
    const totalTexto = totalCarrinhoEl.textContent.replace(',', '.');
    const total = parseFloat(totalTexto);

    if (total <= 0) {
        alert("Seu carrinho está vazio! Adicione produtos antes de finalizar a compra.");
        return;
    }

    carrinhoModal.hide(); 
    totalPagamentoEl.textContent = formatarPreco(total);
    pagamentoModal.show();

    // Limpa o carrinho após a simulação de compra
    carrinho = [];
    atualizarCarrinho(); 
}

// --- Inicialização e Event Listener ---
finalizarCompraBtn.addEventListener('click', mostrarModalPagamento);

// Chama a função de busca ao iniciar o script
buscarProdutos();