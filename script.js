// Chave única utilizada no Local Storage para guardar o objeto JSON
const CHAVE_STORAGE = 'ods4_usuarios';

// Seleção dos elementos do DOM
const formCadastro = document.getElementById('formCadastro');
const inputNome = document.getElementById('nomeUsuario');
const inputEmail = document.getElementById('emailUsuario');
const btnLimpar = document.getElementById('btnLimpar');
const btnExcluirTodos = document.getElementById('btnExcluirTodos');
const selectCampoPesquisa = document.getElementById('campoPesquisa');
const inputTermoPesquisa = document.getElementById('termoPesquisa');
const btnPesquisar = document.getElementById('btnPesquisar');
const btnLimparPesquisa = document.getElementById('btnLimparPesquisa');
const listaUsuariosEl = document.getElementById('listaUsuarios');
const mensagemFeedback = document.getElementById('mensagemFeedback');

/**
 * Lê os dados armazenados na chave única do Local Storage.
 * Retorna o array de usuários contido no objeto JSON.
 */
function obterDadosStorage() {
    const dadosTexto = localStorage.getItem(CHAVE_STORAGE);
    if (!dadosTexto) {
        return [];
    }

    try {
        const objetoJson = JSON.parse(dadosTexto);
        return Array.isArray(objetoJson.usuarios) ? objetoJson.usuarios : [];
    } catch (erro) {
        return [];
    }
}

/**
 * Salva a lista de usuários em uma única chave no Local Storage,
 * estruturada dentro de um objeto JSON.
 */
function salvarDadosStorage(listaUsuarios) {
    const objetoJson = {
        projeto: 'ODS 4 - Educacao de Qualidade',
        usuarios: listaUsuarios
    };
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(objetoJson));
}

/**
 * Exibe mensagens temporárias de validação ou sucesso para o usuário.
 */
function exibirFeedback(texto, tipo) {
    mensagemFeedback.textContent = texto;
    mensagemFeedback.className = 'feedback ' + tipo;
}

/**
 * Critério 5: Função para limpar os campos do formulário de entrada.
 */
function limparCamposFormulario() {
    inputNome.value = '';
    inputEmail.value = '';
    mensagemFeedback.textContent = '';
    mensagemFeedback.className = 'feedback';
    inputNome.focus();
}

/**
 * Formata a data e hora atuais no padrão brasileiro (DD/MM/AAAA HH:MM:SS).
 */
function gerarDataEnvio() {
    const agora = new Date();
    const data = agora.toLocaleDateString('pt-BR');
    const hora = agora.toLocaleTimeString('pt-BR');
    return data + ' às ' + hora;
}

/**
 * Valida se o e-mail possui estrutura válida.
 */
function validarEmail(email) {
    const padraoEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return padraoEmail.test(email);
}

/**
 * Renderiza a lista não ordenada (<ul>) manipulando exclusivamente a API DOM.
 */
function renderizarLista(usuariosParaExibir, emPesquisa = false) {
    // Limpa os nós filhos atuais da lista
    while (listaUsuariosEl.firstChild) {
        listaUsuariosEl.removeChild(listaUsuariosEl.firstChild);
    }

    if (usuariosParaExibir.length === 0) {
        const itemVazio = document.createElement('li');
        itemVazio.className = 'item-vazio';
        itemVazio.textContent = emPesquisa
            ? 'Nenhum usuário encontrado para o critério pesquisado.'
            : 'Nenhum usuário cadastrado até o momento.';
        listaUsuariosEl.appendChild(itemVazio);
        return;
    }

    usuariosParaExibir.forEach(function (usuario) {
        const li = document.createElement('li');
        li.className = 'item-usuario';

        const divDados = document.createElement('div');
        divDados.className = 'dados-usuario';

        const spanData = document.createElement('span');
        spanData.className = 'data-envio';
        spanData.textContent = 'Enviado em: ' + usuario.dataEnvio;

        const spanNome = document.createElement('span');
        spanNome.textContent = 'Nome: ' + usuario.nome;

        const spanEmail = document.createElement('span');
        spanEmail.textContent = 'E-mail: ' + usuario.email;

        divDados.appendChild(spanData);
        divDados.appendChild(spanNome);
        divDados.appendChild(spanEmail);

        const btnExcluirItem = document.createElement('button');
        btnExcluirItem.type = 'button';
        btnExcluirItem.className = 'btn btn-perigo';
        btnExcluirItem.textContent = 'Excluir';
        btnExcluirItem.addEventListener('click', function () {
            excluirItem(usuario.id, usuario.nome);
        });

        li.appendChild(divDados);
        li.appendChild(btnExcluirItem);
        listaUsuariosEl.appendChild(li);
    });
}

/**
 * Critério 1: Função para incluir dados do formulário na lista e no Local Storage.
 */
function cadastrarUsuario(evento) {
    evento.preventDefault();

    const nome = inputNome.value.trim();
    const email = inputEmail.value.trim();

    if (nome === '' || email === '') {
        exibirFeedback('Preencha o nome do usuário e o e-mail antes de cadastrar.', 'erro');
        return;
    }

    if (!validarEmail(email)) {
        exibirFeedback('Informe um endereço de e-mail válido.', 'erro');
        return;
    }

    const novoUsuario = {
        id: Date.now(),
        dataEnvio: gerarDataEnvio(),
        nome: nome,
        email: email
    };

    const listaAtual = obterDadosStorage();
    listaAtual.push(novoUsuario);
    salvarDadosStorage(listaAtual);

    limparCamposFormulario();
    inputTermoPesquisa.value = '';
    renderizarLista(listaAtual);
    exibirFeedback('Usuário cadastrado com sucesso!', 'sucesso');
}

/**
 * Critério 2: Função para excluir um item específico da lista e do Local Storage,
 * perguntando antes ao usuário se deseja realizar a ação.
 */
function excluirItem(idUsuario, nomeUsuario) {
    const confirmou = window.confirm(
        'Deseja realmente excluir o usuário "' + nomeUsuario + '" da lista?'
    );

    if (!confirmou) {
        return;
    }

    const listaAtual = obterDadosStorage();
    const novaLista = listaAtual.filter(function (usuario) {
        return usuario.id !== idUsuario;
    });

    salvarDadosStorage(novaLista);

    // Mantém o filtro ativo caso o usuário esteja pesquisando no momento da exclusão
    if (inputTermoPesquisa.value.trim() !== '') {
        pesquisarUsuarios();
    } else {
        renderizarLista(novaLista);
    }

    exibirFeedback('Item excluído com sucesso.', 'sucesso');
}

/**
 * Critério 3: Função para excluir todos os itens da lista e do Local Storage,
 * perguntando antes ao usuário se deseja realizar a ação.
 */
function excluirTodosItens() {
    const listaAtual = obterDadosStorage();

    if (listaAtual.length === 0) {
        exibirFeedback('A lista já está vazia.', 'erro');
        return;
    }

    const confirmou = window.confirm(
        'Tem certeza de que deseja excluir TODOS os usuários da lista e do Local Storage?'
    );

    if (!confirmou) {
        return;
    }

    localStorage.removeItem(CHAVE_STORAGE);
    inputTermoPesquisa.value = '';
    renderizarLista([]);
    exibirFeedback('Todos os registros foram removidos.', 'sucesso');
}

/**
 * Critério 4: Função para pesquisar um dos campos do formulário (nome ou e-mail),
 * exibindo apenas os itens que atendem ao critério informado.
 */
function pesquisarUsuarios() {
    const campoSelecionado = selectCampoPesquisa.value; // 'nome' ou 'email'
    const termo = inputTermoPesquisa.value.trim().toLowerCase();
    const listaCompleta = obterDadosStorage();

    if (termo === '') {
        renderizarLista(listaCompleta, false);
        return;
    }

    const resultados = listaCompleta.filter(function (usuario) {
        const valorCampo = String(usuario[campoSelecionado]).toLowerCase();
        return valorCampo.includes(termo);
    });

    renderizarLista(resultados, true);
}

/**
 * Restaura a visualização completa da lista após uma pesquisa.
 */
function limparPesquisa() {
    inputTermoPesquisa.value = '';
    const listaCompleta = obterDadosStorage();
    renderizarLista(listaCompleta, false);
}

// Registro dos eventos ao carregar o documento
document.addEventListener('DOMContentLoaded', function () {
    const usuariosSalvos = obterDadosStorage();
    renderizarLista(usuariosSalvos);

    formCadastro.addEventListener('submit', cadastrarUsuario);
    btnLimpar.addEventListener('click', limparCamposFormulario);
    btnExcluirTodos.addEventListener('click', excluirTodosItens);
    btnPesquisar.addEventListener('click', pesquisarUsuarios);
    inputTermoPesquisa.addEventListener('input', pesquisarUsuarios);
    selectCampoPesquisa.addEventListener('change', pesquisarUsuarios);
    btnLimparPesquisa.addEventListener('click', limparPesquisa);
});