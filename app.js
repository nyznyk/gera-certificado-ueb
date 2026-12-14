
// FILTROS DE CATEGORIA
const listaCertificados = [
    // PROGRESSÃO
    { id: 'cert_acolhida', nome: 'Acolhida', cat: 'progressao' },
    { id: 'progressao_l', nome: 'Progressão Lobinho', cat: 'progressao' },
    { id: 'progressao_e', nome: 'Progressão Escoteiro', cat: 'progressao' },
    { id: 'progressao_s', nome: 'Progressão Sênior', cat: 'progressao' },
    { id: 'progressao_p', nome: 'Progressão Pioneiro', cat: 'progressao' },
    { id: 'progressao_f', nome: 'Progressão Filhotes', cat: 'progressao' },

    // ESPECIALIDADES
    { id: 'especialidade_le', nome: 'Especialidade (Lobinho / Escoteiro)', cat: 'especialidade' },
    { id: 'especialidade_sp', nome: 'Especialidade (Sênior / Pioneiro)', cat: 'especialidade' },

    // PROMESSAS
    { id: 'cert_promessa_l', nome: 'Promessa (Lobinho)', cat: 'promessa' },
    { id: 'cert_promessa', nome: 'Promessa (Geral)', cat: 'promessa' },
    
    // INSÍGNIAS DE MODALIDADE
    { id: 'ins_aviador', nome: 'Insígnia do Aviador', cat: 'insignia_modalidade' },
    { id: 'ins_aeronauta', nome: 'Insígnia do Aeronauta', cat: 'insignia_modalidade' },
    { id: 'ins_grumete', nome: 'Insígnia do Grumete', cat: 'insignia_modalidade' },
    { id: 'ins_naval', nome: 'Insígnia Naval', cat: 'insignia_modalidade' },

    // INSÍGNIAS DE INTERESSE ESPECIAL
    { id: 'ins_acao_comunitaria', nome: 'Ação Comunitária', cat: 'insignia_comunitaria' },
    { id: 'ins_boa_acao', nome: 'Boa Ação', cat: 'insignia_comunitaria' },
    { id: 'ins_desafio_comunitario', nome: 'Desafio Comunitário', cat: 'insignia_comunitaria' },
    { id: 'ins_conesul', nome: 'Insígnia Cone Sul', cat: 'insignia_especial' },
    { id: 'ins_lusofonia', nome: 'Insígnia da Lusofonia', cat: 'insignia_especial' },
    { id: 'ins_rrr', nome: 'Insígnia Reduzir, Reciclar, Reutilizar', cat: 'insignia_especial' },
    { id: 'ins_energia_solar', nome: 'Escoteiros pela Energia Solar', cat: 'insignia_especial' },
    { id: 'ins_campeoes_natureza', nome: 'Campeões da Natureza', cat: 'insignia_especial' },

    // MONITORIA
    { id: 'cert_moni_s', nome: 'Monitor (Sênior)', cat: 'lideranca' },
    { id: 'cert_sub_s', nome: 'Sub-monitor (Sênior)', cat: 'lideranca' },
    { id: 'cert_moni_e', nome: 'Monitor (Escoteiro)', cat: 'lideranca' },
    { id: 'cert_sub_e', nome: 'Sub-monitor (Escoteiro)', cat: 'lideranca' },
    { id: 'cert_primo', nome: 'Primo', cat: 'lideranca' },
    { id: 'cert_segundo', nome: 'Segundo', cat: 'lideranca' },

    // OUTROS
    { id: 'estrelas_atv', nome: 'Estrela de Atividade', cat: 'atividade' },
    { id: 'cert_recrutador', nome: 'Recrutador', cat: 'expansao' },
    { id: 'ins_semeador', nome: 'Semeador', cat: 'expansao' }
];

function obterItemCertificado(idModelo) {
    return listaCertificados.find(item => item.id === idModelo);
}

function filtrarCategoria(categoria) {
    const botoes = document.querySelectorAll('.btn-cat');
    botoes.forEach(btn => btn.classList.remove('active'));
    const btnClicado = Array.from(botoes).find(b => b.getAttribute('onclick') && b.getAttribute('onclick').includes(`'${categoria}'`));
    if (btnClicado) btnClicado.classList.add('active');

    const container = document.getElementById('container-certificados');
    container.innerHTML = '';

    const filtrados = categoria === 'todas' 
        ? listaCertificados 
        : listaCertificados.filter(item => item.cat === categoria);

    filtrados.forEach((item, index) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-modelo';
        btn.textContent = item.nome;
        btn.onclick = () => selecionarModelo(item.id, btn);
        container.appendChild(btn);

        if (index === 0) btn.click();
    });
}

function selecionarModelo(idModelo, btnElemento) {
    document.querySelectorAll('.btn-modelo').forEach(b => b.classList.remove('selected'));
    if (btnElemento) btnElemento.classList.add('selected');

    const select = document.getElementById('modelo');
    if (select) select.value = idModelo;
    atualizarFormulario();
}

let logoGroup = null; 

function carregarLogo(event) {
    const file = event.target.files[0];
    const statusTxt = document.getElementById('statusLogo');

    if (file) {
        if (statusTxt) statusTxt.innerText = `Logo selecionada: ${file.name}`;
        const reader = new FileReader();
        reader.onload = function(e) {
            logoGroup = new Image();
            logoGroup.onload = function() { gerarCertificado(); };
            logoGroup.src = e.target.result;
        };
        reader.readAsDataURL(file);
    } else {
        logoGroup = null;
        if (statusTxt) statusTxt.innerText = "Nenhuma logo selecionada";
        gerarCertificado();
    }
}

const canvas = document.getElementById('canvasCertificado');
const ctx = canvas ? canvas.getContext('2d') : null;


//ARRASTA TEXTO

let imagemFundoAtual = null;
let modeloImagemAtual = null;
let textosDesenhados = [];
let deslocamentosTexto = {}; // guarda os ajustes manuais
let itemArrastado = null;

function desenharTexto(modelo, campoId, texto, xBase, yBase, fonte) {
    if (!texto) return;
    const chave = `${modelo}_${campoId}`;
    const offset = deslocamentosTexto[chave] || { dx: 0, dy: 0 };
    const x = xBase + offset.dx;
    const y = yBase + offset.dy;

    ctx.font = fonte;
    ctx.fillText(texto, x, y);

    const metrics = ctx.measureText(texto);
    const tamanhoNum = parseFloat(fonte) || 30;
    const altura = fonte.includes('pt') ? tamanhoNum * 1.33 : tamanhoNum;

    textosDesenhados.push({
        chave,
        x,
        y,
        largura: metrics.width,
        altura
    });

    // borda pontilhada enquanto o usuário segura o texto
    if (itemArrastado && itemArrastado.chave === chave) {
        ctx.save();
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = Math.max(2, canvas.width * 0.002);
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(x - 6, y - altura, metrics.width + 12, altura * 1.25);
        ctx.restore();
    }
}

function desenharTextoQuebrado(modelo, campoId, texto, x1, y, maxWidth1, xNext, maxWidthNext, lineHeight, fonte) {
    if (!texto) return;
    const chave = `${modelo}_${campoId}`;
    const offset = deslocamentosTexto[chave] || { dx: 0, dy: 0 };
    const xFinal1 = x1 + offset.dx;
    const yFinal = y + offset.dy;
    const xFinalNext = xNext + offset.dx;

    ctx.font = fonte;
    wrapText(ctx, texto, xFinal1, yFinal, maxWidth1, xFinalNext, maxWidthNext, lineHeight);

    const tamanhoNum = parseFloat(fonte) || 20;
    const altura = fonte.includes('pt') ? tamanhoNum * 1.33 : tamanhoNum;
    const larguraCaixa = Math.min(ctx.measureText(texto).width, maxWidth1);

    textosDesenhados.push({
        chave,
        x: xFinal1,
        y: yFinal,
        largura: larguraCaixa,
        altura: altura * 1.5
    });

    if (itemArrastado && itemArrastado.chave === chave) {
        ctx.save();
        ctx.strokeStyle = '#007bff';
        ctx.lineWidth = Math.max(2, canvas.width * 0.002);
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(xFinal1 - 6, yFinal - altura, larguraCaixa + 12, altura * 1.5);
        ctx.restore();
    }
}

function resetarPosicoesTexto() {
    const modelo = document.getElementById('modelo')?.value;
    if (!modelo) return;
    Object.keys(deslocamentosTexto).forEach((chave) => {
        if (chave.startsWith(`${modelo}_`)) {
            delete deslocamentosTexto[chave];
        }
    });
    renderizarCertificado();
}

function obterPosicaoCanvas(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const ponto = e.touches ? e.touches[0] : e;
    return {
        x: (ponto.clientX - rect.left) * scaleX,
        y: (ponto.clientY - rect.top) * scaleY
    };
}

function encontrarTextoNaPosicao(pos) {
    const margem = Math.max(15, canvas.height * 0.015);
    for (let i = textosDesenhados.length - 1; i >= 0; i--) {
        const t = textosDesenhados[i];
        if (
            pos.x >= t.x - margem &&
            pos.x <= t.x + t.largura + margem &&
            pos.y >= t.y - t.altura - margem &&
            pos.y <= t.y + margem
        ) {
            return t;
        }
    }
    return null;
}

if (canvas) {
    function iniciarArrasto(e) {
        const pos = obterPosicaoCanvas(e);
        const alvo = encontrarTextoNaPosicao(pos);
        if (alvo) {
            if (e.cancelable) e.preventDefault();
            const offsetAtual = deslocamentosTexto[alvo.chave] || { dx: 0, dy: 0 };
            itemArrastado = {
                chave: alvo.chave,
                inicioX: pos.x,
                inicioY: pos.y,
                offsetInicialX: offsetAtual.dx,
                offsetInicialY: offsetAtual.dy
            };
            canvas.style.cursor = 'grabbing';
            renderizarCertificado();
        }
    }

    function moverArrasto(e) {
        const pos = obterPosicaoCanvas(e);

        if (!itemArrastado) {
            if (!e.touches) {
                const sobreTexto = encontrarTextoNaPosicao(pos);
                canvas.style.cursor = sobreTexto ? 'grab' : 'default';
            }
            return;
        }

        if (e.cancelable) e.preventDefault();
        const deltaX = pos.x - itemArrastado.inicioX;
        const deltaY = pos.y - itemArrastado.inicioY;

        deslocamentosTexto[itemArrastado.chave] = {
            dx: itemArrastado.offsetInicialX + deltaX,
            dy: itemArrastado.offsetInicialY + deltaY
        };

        renderizarCertificado();
    }

    function finalizarArrasto() {
        if (!itemArrastado) return;
        itemArrastado = null;
        canvas.style.cursor = 'default';
        renderizarCertificado();
    }

    // eventos p pc
    canvas.addEventListener('mousedown', iniciarArrasto);
    window.addEventListener('mousemove', moverArrasto);
    window.addEventListener('mouseup', finalizarArrasto);

    // eventos p celular
    canvas.addEventListener('touchstart', iniciarArrasto, { passive: false });
    window.addEventListener('touchmove', moverArrasto, { passive: false });
    window.addEventListener('touchend', finalizarArrasto);
}

function wrapText(context, text, x1, y, maxWidth1, xNext, maxWidthNext, lineHeight) {
    if (!text) return;
    const words = text.split(' ');
    let line = '';
    let currentX = x1;
    let currentMaxWidth = maxWidth1;
    let isFirstLine = true;
    
    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = context.measureText(testLine);
        
        if (metrics.width > currentMaxWidth && n > 0) {
            context.fillText(line, currentX, y);
            line = words[n] + ' ';
            y += lineHeight;
            if (isFirstLine) {
                currentX = xNext;
                currentMaxWidth = maxWidthNext;
                isFirstLine = false;
            }
        } else {
            line = testLine;
        }
    }
    context.fillText(line, currentX, y);
}

function atualizarFormulario() {
    const modelo = document.getElementById('modelo').value;
    const itemObj = obterItemCertificado(modelo);
    const cat = itemObj ? itemObj.cat : '';
    
    const grupoProg = document.getElementById('grupo-progressao');
    const grupoEsp = document.getElementById('grupo-especialidade');
    const campoNivel = document.getElementById('campo-nivel');
    const campoSpExtra = document.getElementById('campo-sp-extra');
    
    const campoGrupo = document.getElementById('campo-grupo');
    const campoResponsaveis = document.getElementById('campo-responsaveis');
    const campoRamo = document.getElementById('campo-ramo');
    const campoPatrulha = document.getElementById('campo-patrulha');
    const campoAnos = document.getElementById('campo-anos');
    const campoQtd = document.getElementById('campo-qtd');

    if (grupoProg) grupoProg.style.display = 'none';
    if (grupoEsp) grupoEsp.style.display = 'none';
    if (campoNivel) campoNivel.style.display = 'none';
    if (campoSpExtra) campoSpExtra.style.display = 'none';
    if (campoGrupo) campoGrupo.style.display = 'none';
    if (campoResponsaveis) campoResponsaveis.style.display = 'none';
    if (campoRamo) campoRamo.style.display = 'none';
    if (campoPatrulha) campoPatrulha.style.display = 'none';
    if (campoAnos) campoAnos.style.display = 'none';
    if (campoQtd) campoQtd.style.display = 'none';

    if (modelo === 'cert_acolhida') {
        if (campoResponsaveis) campoResponsaveis.style.display = 'block';
        if (campoGrupo) campoGrupo.style.display = 'block';
    } 
    else if (cat === 'progressao') {
        if (grupoProg) grupoProg.style.display = 'block';
    }
    else if (modelo === 'cert_promessa_l') {
        if (campoGrupo) campoGrupo.style.display = 'block';
    }
    else if (modelo === 'cert_promessa') {
        if (campoGrupo) campoGrupo.style.display = 'block';
        if (campoRamo) campoRamo.style.display = 'block'; 
    }
    else if (modelo === 'especialidade_le') {
        if (grupoEsp) grupoEsp.style.display = 'block';
        if (campoNivel) campoNivel.style.display = 'block';
    } 
    else if (modelo === 'especialidade_sp') {
        if (grupoEsp) grupoEsp.style.display = 'block';
        if (campoSpExtra) campoSpExtra.style.display = 'block';
    }
    else if (cat === 'promessa') {
        if (campoGrupo) campoGrupo.style.display = 'block';
    }
    else if (cat === 'insignia_especial') {
        if (campoRamo) campoRamo.style.display = 'block';
    }
    else if (cat === 'lideranca') {
        if (campoPatrulha) campoPatrulha.style.display = 'block';
    }
    else if (cat === 'atividade') {
        if (campoAnos) campoAnos.style.display = 'block';
    }
    else if (cat === 'expansao') {
        if (campoQtd) campoQtd.style.display = 'block';
    }
    
    gerarCertificado();
}

function obterCaminhoImagem(modelo) {
    const modelosComPrefixo = [
        'progressao_l', 'progressao_e', 'progressao_s', 'progressao_p', 'progressao_f',
        'especialidade_le', 'especialidade_sp'
    ];
    
    if (modelosComPrefixo.includes(modelo)) {
        return `./modelo_${modelo}.png`;
    }
    return `./${modelo}.png`;
}

function exibirErroCanvas(modelo) {
    if (!canvas || !ctx) return;
    imagemFundoAtual = null;
    modeloImagemAtual = null;
    textosDesenhados = [];
    canvas.width = 800;
    canvas.height = 600;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ff4d4d';
    ctx.font = 'bold 18pt Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Imagem para "${modelo}" não encontrada`, canvas.width / 2, canvas.height / 2 - 10);
    ctx.fillStyle = '#bbb';
    ctx.font = '14pt Arial, sans-serif';
    ctx.fillText(`Verifique os arquivos .png ou .jpg na pasta.`, canvas.width / 2, canvas.height / 2 + 25);
}

function renderizarCertificado() {
    if (!canvas || !ctx || !imagemFundoAtual) return;
    const modelo = document.getElementById('modelo').value;
    const itemObj = obterItemCertificado(modelo);
    const cat = itemObj ? itemObj.cat : '';

    const nome = document.getElementById('nome')?.value || "";
    const cidade = document.getElementById('cidade')?.value || "";
    const dia = document.getElementById('dia')?.value || "";
    const mes = document.getElementById('mes')?.value || "";
    const ano = document.getElementById('ano')?.value || "";

    const responsaveis = document.getElementById('responsaveis')?.value || "";
    const grupo = document.getElementById('grupo')?.value || "";
    const ramo = document.getElementById('ramo')?.value || "";
    const patrulha = document.getElementById('patrulha')?.value || "";
    const anosAtividade = document.getElementById('anos')?.value || "";
    const qtdJovens = document.getElementById('qtd_jovens')?.value || "";

    canvas.width = imagemFundoAtual.width;
    canvas.height = imagemFundoAtual.height;
    ctx.drawImage(imagemFundoAtual, 0, 0);
    ctx.fillStyle = '#111111';
    ctx.textAlign = 'left';

    textosDesenhados = [];

    const tamanhoFonte = Math.round(canvas.height * 0.032); 
    const fontePrincipal = `${tamanhoFonte}px Arial, sans-serif`;
    const fontePequena = `${Math.round(tamanhoFonte * 0.8)}px Arial, sans-serif`;
    const fonteDatas = `${Math.round(tamanhoFonte * 0.65)}px Arial, sans-serif`;

    // ACOLHIDA
    if (modelo === 'cert_acolhida') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.50, canvas.height * 0.325, fontePrincipal);
        desenharTexto(modelo, 'responsaveis', responsaveis, canvas.width * 0.52, canvas.height * 0.378, fontePrincipal);
        desenharTexto(modelo, 'grupo', grupo, canvas.width * 0.432, canvas.height * 0.485, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.28, canvas.height * 0.585, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.44, canvas.height * 0.585, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.55, canvas.height * 0.585, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.68, canvas.height * 0.585, fonteDatas);
    }

    // PROMESSAS
    else if (modelo === 'cert_promessa_l') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.32, canvas.height * 0.438, fontePrincipal);
        desenharTexto(modelo, 'grupo', grupo, canvas.width * 0.35, canvas.height * 0.525, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.16, canvas.height * 0.685, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.39, canvas.height * 0.685, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.52, canvas.height * 0.685, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.72, canvas.height * 0.685, fonteDatas);
    }
    else if (modelo === 'cert_promessa') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.32, canvas.height * 0.4, fontePrincipal);
        desenharTexto(modelo, 'ramo', ramo, canvas.width * 0.53, canvas.height * 0.452, fontePrincipal);
        desenharTexto(modelo, 'grupo', grupo, canvas.width * 0.35, canvas.height * 0.487, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.18, canvas.height * 0.66, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.39, canvas.height * 0.66, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.52, canvas.height * 0.66, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.72, canvas.height * 0.66, fonteDatas);
    }

    // PROGRESSÃO
    else if (modelo === 'progressao_l') {
        const etapa = document.getElementById('etapa')?.value || "";
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.33, canvas.height * 0.315, fontePrincipal);
        desenharTexto(modelo, 'etapa', etapa, canvas.width * 0.38, canvas.height * 0.375, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.283, canvas.height * 0.525, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.40, canvas.height * 0.525, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.51, canvas.height * 0.525, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.65, canvas.height * 0.525, fonteDatas);
    }
    else if (modelo === 'progressao_e') {
        const etapa = document.getElementById('etapa')?.value || "";
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.34, canvas.height * 0.33, fontePrincipal);
        desenharTexto(modelo, 'etapa', etapa, canvas.width * 0.40, canvas.height * 0.405, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.3, canvas.height * 0.56, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.42, canvas.height * 0.56, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.54, canvas.height * 0.56, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.67, canvas.height * 0.56, fonteDatas);
    }
    else if (modelo === 'progressao_s') {
        const etapa = document.getElementById('etapa')?.value || "";
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.44, canvas.height * 0.33, fontePrincipal);
        desenharTexto(modelo, 'etapa', etapa, canvas.width * 0.50, canvas.height * 0.395, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.4, canvas.height * 0.545, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.532, canvas.height * 0.545, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.635, canvas.height * 0.545, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.79, canvas.height * 0.545, fonteDatas);
    }
    else if (modelo === 'progressao_p') {
        const etapa = document.getElementById('etapa')?.value || "";
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.35, canvas.height * 0.36, fontePrincipal);
        desenharTexto(modelo, 'etapa', etapa, canvas.width * 0.41, canvas.height * 0.42, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.43, canvas.height * 0.56, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.55, canvas.height * 0.56, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.65, canvas.height * 0.56, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.78, canvas.height * 0.56, fonteDatas);
    }
    else if (modelo === 'progressao_f') {
        const etapa = document.getElementById('etapa')?.value || "";
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.4, canvas.height * 0.44, fontePrincipal);
        desenharTexto(modelo, 'etapa', etapa, canvas.width * 0.47, canvas.height * 0.5, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.3, canvas.height * 0.68, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.44, canvas.height * 0.68, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.53, canvas.height * 0.68, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.665, canvas.height * 0.68, fonteDatas);
    }

    // ESPECIALIDADES
    else if (modelo === 'especialidade_le') {
        const esp = document.getElementById('especialidade')?.value || "";
        const nivel = document.getElementById('nivel')?.value || "";
        const itens = document.getElementById('itens')?.value || "";

        desenharTexto(modelo, 'nome', nome, canvas.width * 0.47, canvas.height * 0.36, fontePrincipal);
        desenharTexto(modelo, 'esp', esp, canvas.width * 0.59, canvas.height * 0.442, fontePrincipal);
        desenharTexto(modelo, 'nivel', nivel, canvas.width * 0.588, canvas.height * 0.505, fontePrincipal);
        desenharTexto(modelo, 'itens', itens, canvas.width * 0.47, canvas.height * 0.585, fontePequena);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.43, canvas.height * 0.685, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.57, canvas.height * 0.685, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.64, canvas.height * 0.685, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.775, canvas.height * 0.685, fonteDatas);
    }
    else if (modelo === 'especialidade_sp') {
        const esp = document.getElementById('especialidade')?.value || "";
        const eixo = document.getElementById('eixo')?.value || "";
        const carga = document.getElementById('carga')?.value || "";
        const conhecer = document.getElementById('conhecer')?.value || "";
        const fazer = document.getElementById('fazer')?.value || "";
        const compartilhar = document.getElementById('compartilhar')?.value || "";

        desenharTexto(modelo, 'nome', nome, canvas.width * 0.205, canvas.height * 0.188, fontePrincipal);
        desenharTexto(modelo, 'esp', esp, canvas.width * 0.315, canvas.height * 0.231, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.12, canvas.height * 0.297, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.265, canvas.height * 0.297, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.35, canvas.height * 0.297, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.469, canvas.height * 0.297, fonteDatas);

        const fonteSp = '14pt Arial, sans-serif';
        desenharTexto(modelo, 'esp2', esp, canvas.width * 0.295, canvas.height * 0.645, fonteSp);
        desenharTexto(modelo, 'eixo', eixo, canvas.width * 0.535, canvas.height * 0.667, fonteSp);
        desenharTexto(modelo, 'carga', carga, canvas.width * 0.315, canvas.height * 0.684, fonteSp);
        
        const lineHeight = 30; 
        const xInicioGeral = canvas.width * 0.07; 
        const limiteDireito = 0.91; 
        const maxWidthGeral = canvas.width * (limiteDireito - 0.07);

        desenharTextoQuebrado(modelo, 'conhecer', conhecer, canvas.width * 0.485, canvas.height * 0.745, canvas.width * (limiteDireito - 0.485), xInicioGeral, maxWidthGeral, lineHeight, fonteSp);
        desenharTextoQuebrado(modelo, 'fazer', fazer, canvas.width * 0.585, canvas.height * 0.798, canvas.width * (limiteDireito - 0.585), xInicioGeral, maxWidthGeral, lineHeight, fonteSp);
        desenharTextoQuebrado(modelo, 'compartilhar', compartilhar, canvas.width * 0.615, canvas.height * 0.852, canvas.width * (limiteDireito - 0.615), xInicioGeral, maxWidthGeral, lineHeight, fonteSp);
    }

    // MONITORIA
    else if (cat === 'lideranca') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.37, canvas.height * 0.56, fontePrincipal);
        desenharTexto(modelo, 'patrulha', patrulha, canvas.width * 0.42, canvas.height * 0.652, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.234, canvas.height * 0.79, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.422, canvas.height * 0.79, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.53, canvas.height * 0.79, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.74, canvas.height * 0.79, fonteDatas);
    }

    // INSÍGNIAS ESPECIAIS
    else if (modelo === 'ins_conesul') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.3, canvas.height * 0.52, fontePrincipal);
        desenharTexto(modelo, 'ramo', ramo, canvas.width * 0.45, canvas.height * 0.6, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.21, canvas.height * 0.74, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.41, canvas.height * 0.755, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.52, canvas.height * 0.755, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.72, canvas.height * 0.755, fonteDatas);
    }
    else if (modelo === 'ins_lusofonia') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.31, canvas.height * 0.49, fontePrincipal);
        desenharTexto(modelo, 'ramo', ramo, canvas.width * 0.5, canvas.height * 0.59, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.21, canvas.height * 0.737, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.41, canvas.height * 0.737, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.52, canvas.height * 0.737, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.72, canvas.height * 0.737, fonteDatas);
    }
    else if (modelo === 'ins_rrr') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.3, canvas.height * 0.40, fontePrincipal);
        desenharTexto(modelo, 'ramo', ramo, canvas.width * 0.155, canvas.height * 0.433, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.16, canvas.height * 0.55, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.345, canvas.height * 0.55, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.43, canvas.height * 0.55, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.58, canvas.height * 0.55, fonteDatas);
    }
    else if (modelo === 'ins_energia_solar') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.3, canvas.height * 0.383, fontePrincipal);
        desenharTexto(modelo, 'ramo', ramo, canvas.width * 0.16, canvas.height * 0.41, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.16, canvas.height * 0.575, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.32, canvas.height * 0.575, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.433, canvas.height * 0.575, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.58, canvas.height * 0.575, fonteDatas);
    }
    else if (modelo === 'ins_campeoes_natureza') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.33, canvas.height * 0.32, fontePrincipal);
        desenharTexto(modelo, 'ramo', ramo, canvas.width * 0.531, canvas.height * 0.4, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.2, canvas.height * 0.52, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.44, canvas.height * 0.52, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.56, canvas.height * 0.52, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.7, canvas.height * 0.52, fonteDatas);
    }

    // ESTRELA DE ATIVIDADE
    else if (cat === 'atividade') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.37, canvas.height * 0.54, fontePrincipal);
        desenharTexto(modelo, 'anosAtividade', anosAtividade, canvas.width * 0.33, canvas.height * 0.6, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.28, canvas.height * 0.715, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.45, canvas.height * 0.715, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.55, canvas.height * 0.715, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.7, canvas.height * 0.715, fonteDatas);
    }

    // EXPANSÃO
    else if (cat === 'expansao') {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.35, canvas.height * 0.48, fontePrincipal);
        desenharTexto(modelo, 'qtdJovens', qtdJovens, canvas.width * 0.515, canvas.height * 0.582, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.08, canvas.height * 0.721, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.265, canvas.height * 0.721, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.355, canvas.height * 0.721, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.495, canvas.height * 0.721, fonteDatas);
    }

    // INSÍGNIAS DE MODALIDADE/ GENERICAS
    else {
        desenharTexto(modelo, 'nome', nome, canvas.width * 0.37, canvas.height * 0.52, fontePrincipal);
        
        desenharTexto(modelo, 'cidade', cidade, canvas.width * 0.2, canvas.height * 0.71, fonteDatas);
        desenharTexto(modelo, 'dia', dia, canvas.width * 0.4, canvas.height * 0.71, fonteDatas);
        desenharTexto(modelo, 'mes', mes, canvas.width * 0.5215, canvas.height * 0.71, fonteDatas);
        desenharTexto(modelo, 'ano', ano, canvas.width * 0.72, canvas.height * 0.71, fonteDatas);
    }

    // DESENHAR LOGO DO GRUPO

    if (logoGroup) {
        const logoLargura = canvas.width * 0.10; 
        const proporcao = logoGroup.height / logoGroup.width;
        const logoAltura = logoLargura * proporcao;

        let xPos, yPos;

        if (modelo === 'especialidade_sp') {
            xPos = canvas.width * 0.85;
            yPos = canvas.height * 0.4125;
        } 
        else if (modelo === 'progressao_l') {
            xPos = canvas.width * 0.03;
            yPos = canvas.height * 0.03;
        } 
        else if (cat === 'progressao' || modelo === 'progressao_f') {
            xPos = canvas.width * 0.03;
            yPos = canvas.height * 0.03;
        } 
        else {
            xPos = canvas.width * 0.03;
            yPos = canvas.height * 0.03;
        }

        ctx.drawImage(logoGroup, xPos, yPos, logoLargura, logoAltura);
    }
}

function gerarCertificado() {
    if (!canvas || !ctx) return;
    const modelo = document.getElementById('modelo').value;

    // see a imagem desse modelo já ta carregada, só redesenha instantaneamente
    if (modelo === modeloImagemAtual && imagemFundoAtual) {
        renderizarCertificado();
        return;
    }

    const img = new Image();
    let etapaTentativa = 0;

    img.onload = function () {
        imagemFundoAtual = img;
        modeloImagemAtual = modelo;
        renderizarCertificado();
    };
    
    img.onerror = function() {
        etapaTentativa++;
        
        const caminhoPrincipal = obterCaminhoImagem(modelo);
        const alternativo1 = caminhoPrincipal.includes('modelo_') ? `./${modelo}.png` : `./modelo_${modelo}.png`;
        const alternativo2 = caminhoPrincipal.replace('.png', '.jpg');
        const alternativo3 = alternativo1.replace('.png', '.jpg');
        
        const tentativas = [alternativo1, alternativo2, alternativo3];

        if (etapaTentativa <= tentativas.length) {
            img.src = tentativas[etapaTentativa - 1];
        } else {
            exibirErroCanvas(modelo);
        }
    };

    img.src = obterCaminhoImagem(modelo);
}

function baixarPDF() {
    if (!window.jspdf) {
        alert("A biblioteca de PDF ainda está carregando.");
        return;
    }
    const { jsPDF } = window.jspdf;
    
    const orientacao = canvas.width > canvas.height ? 'landscape' : 'portrait';
    
    const imgData = canvas.toDataURL('image/png', 1.0);
    
    const pdf = new jsPDF({
        orientation: orientacao,
        unit: 'px',
        format: [canvas.width, canvas.height]
    });
    
    pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
    
    const nome = document.getElementById('nome').value || "Certificado";
    pdf.save(`Certificado_${nome}.pdf`);
}

document.addEventListener('DOMContentLoaded', () => {
    filtrarCategoria('todas');
});


// REGISTRO E ATUALIZA SW

if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').then((reg) => {
            reg.update();
            reg.onupdatefound = () => {
                const installingWorker = reg.installing;
                if (installingWorker) {
                    installingWorker.onstatechange = () => {
                        if (installingWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            console.log('Nova versão encontrada! Aplicando atualização...');
                        }
                    };
                }
            };
        }).catch((err) => console.error('Erro ao registrar Service Worker:', err));
    });

    let recarregando = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!recarregando) {
            recarregando = true;
            window.location.reload();
        }
    });
}
