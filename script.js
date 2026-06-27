// Estado Global do Carrinho de Compras
let cart = [];

// Função para Alternar Abas de Categoria do Menu
function switchCategory(categoryId) {
    // 1. Remover classe ativa de todos os cards de categoria
    const categories = document.querySelectorAll('.category-card');
    categories.forEach(card => card.classList.remove('active'));

    // 2. Ocultar todos os containers de conteúdo das abas
    const contents = document.querySelectorAll('.menu-tab-content');
    contents.forEach(content => content.classList.remove('active'));

    // 3. Adicionar classe ativa no card clicado pelo usuário
    const clickedCard = document.querySelector(`.card-${categoryId}`);
    if (clickedCard) clickedCard.classList.add('active');

    // 4. Exibir o bloco de itens correspondente na tela
    const targetContent = document.getElementById(`cat-${categoryId}`);
    if (targetContent) targetContent.classList.add('active');
}

// Abrir e fechar a gaveta do carrinho lateral
function toggleCart() {
    const drawer = document.getElementById('shopping-cart-drawer');
    const overlay = document.getElementById('cart-overlay');

    drawer.classList.toggle('open');
    overlay.classList.toggle('open');
}

// Adicionar item ao carrinho
function addToCart(name, price) {
    // Verificar se o item já existe na sacola para acumular
    const existingItem = cart.find(item => item.name === name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ name: name, price: price, quantity: 1 });
    }

    // Atualiza a tela
    updateCartUI();

    // Feedback visual automático: abre o carrinho quando o cliente adiciona um item
    const drawer = document.getElementById('shopping-cart-drawer');
    const overlay = document.getElementById('cart-overlay');
    if (!drawer.classList.contains('open')) {
        drawer.classList.add('open');
        overlay.classList.add('open');
    }
}

// Alterar quantidade de um item de dentro do carrinho
function changeQuantity(name, change) {
    const item = cart.find(item => item.name === name);
    if (!item) return;

    item.quantity += change;

    // Se a quantidade chegar a zero, remove da sacola completamente
    if (item.quantity <= 0) {
        cart = cart.filter(item => item.name !== name);
    }

    updateCartUI();
}

// Atualizar toda a interface visual e cálculos de valores do carrinho
function updateCartUI() {
    const container = document.getElementById('cart-items-container');
    const countBadge = document.getElementById('cart-count');
    const totalValueText = document.getElementById('cart-total-value');

    // Limpar o container antigo
    container.innerHTML = '';

    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart-text">Sua sacola está vazia.</p>';
        countBadge.textContent = '0';
        totalValueText.textContent = 'R$ 0,00';
        return;
    }

    let totalItems = 0;
    let totalPrice = 0;

    cart.forEach(item => {
        totalItems += item.quantity;
        totalPrice += (item.price * item.quantity);

        const itemRow = document.createElement('div');
        itemRow.className = 'cart-item-row';
        itemRow.innerHTML = `
            <div class="cart-item-details">
                <h4>${item.name}</h4>
                <div class="item-price-small">R$ ${item.price.toFixed(2).replace('.', ',')}</div>
            </div>
            <div class="cart-item-actions">
                <button class="qty-btn" onclick="changeQuantity('${item.name}', -1)">-</button>
                <span>${item.quantity}</span>
                <button class="qty-btn" onclick="changeQuantity('${item.name}', 1)">+</button>
            </div>
        `;
        container.appendChild(itemRow);
    });

    countBadge.textContent = totalItems;
    totalValueText.textContent = `R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
}

// Finalizar pedido e enviar os dados estruturados direto para o WhatsApp
function checkoutWhatsApp() {
    if (cart.length === 0) {
        alert("Sua sacola está vazia! Adicione itens antes de finalizar.");
        return;
    }

    let message = "Olá! Gostaria de fazer um pedido de delivery:\\n\\n";
    let totalPrice = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        totalPrice += itemTotal;
        message += `• ${item.quantity}x ${item.name} - R$ ${itemTotal.toFixed(2).replace('.', ',')}\\n`;
    });

    message += `\\n*Total do Pedido:* R$ ${totalPrice.toFixed(2).replace('.', ',')}`;
    message += "\\n\\nPor favor, envie as opções de entrega e taxas para o meu endereço.";

    // Codificar o texto para formato de URL válido
    const encodedMessage = encodeURIComponent(message);

    // Substitua o número abaixo pelo número real do WhatsApp do restaurante
    const whatsappURL = `https://wa.me/551935255555?text=${encodedMessage}`;

    // Abre em uma nova aba o WhatsApp com o texto pronto
    window.open(whatsappURL, '_blank');
}