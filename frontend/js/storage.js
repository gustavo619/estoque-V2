fetch("http://localhost:8080/produtos", {
    method: "POST",
    headers: {
        "Content-Type": "application/json"
    },
    body: JSON.stringify({
        nome: "Vitamina B12",
        quantidade: 10
    })
});

export const Storage = {
  _key(nome) {
    return `${DB_PREFIX}${DB_VERSION}_${nome}`;
  },

  getAll(nome) {
    const raw = localStorage.getItem(this._key(nome));
    return raw ? JSON.parse(raw) : [];
  },

  saveAll(nome, lista) {
    localStorage.setItem(this._key(nome), JSON.stringify(lista));
  },

  proximoId(nome) {
    const lista = this.getAll(nome);
    return lista.length ? Math.max(...lista.map(i => i.id)) + 1 : 1;
  },

  limparTudo() {
    Object.keys(localStorage)
      .filter(k => k.startsWith(DB_PREFIX))
      .forEach(k => localStorage.removeItem(k));
  }
};

/* ---------- Utilitários de data (seed relativo a "hoje") ---------- */

function diasAPartirDeHoje(dias) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  return d.toISOString().slice(0, 10);
}

/* PRNG determinístico (mulberry32) — seed fixo para dados estáveis entre recarregamentos */
function criarRng(seed) {
  let a = seed;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ============================================================
   SEED
   ============================================================ */

function seedUsuarios() {
  if (Storage.getAll('usuarios').length) return;
  Storage.saveAll('usuarios', [
    { id: 1, nome: 'Administrador', email: 'admin@clinica.com', senha: 'Admin@123', role: 'ADMIN', ativo: true },
    { id: 2, nome: 'Gustavo Lima', email: 'gustavo@clinica.com', senha: 'Func@123', role: 'FUNCIONARIO', ativo: true }
  ]);
}

function seedPacientes() {
  if (Storage.getAll('pacientes').length) return;
  Storage.saveAll('pacientes', [
    { id: 1, nome: 'Mariana Souza', cpf: '111.222.333-44', telefone: '(44) 99888-1122', ativo: true },
    { id: 2, nome: 'Carla Ferreira', cpf: '222.333.444-55', telefone: '(44) 99777-2233', ativo: true },
    { id: 3, nome: 'Patrícia Gomes', cpf: '333.444.555-66', telefone: '(44) 99666-3344', ativo: true }
  ]);
}

function seedProdutosELotes() {
  if (Storage.getAll('produtos').length) return;

  const produtos = [
    { id: 1, nome: 'Ácido Hialurônico 1ml', categoria: 'INJETAVEIS', unidadeMedida: 'UN', estoqueMinimo: 10, codigoBarras: '7891000000011', ativo: true },
    { id: 2, nome: 'Toxina Botulínica 100U', categoria: 'INJETAVEIS', unidadeMedida: 'UN', estoqueMinimo: 5, codigoBarras: '7891000000028', ativo: true },
    { id: 3, nome: 'Luva de Procedimento P', categoria: 'MATERIAL_DESCARTAVEL', unidadeMedida: 'CX', estoqueMinimo: 15, codigoBarras: '7891000000035', ativo: true },
    { id: 4, nome: 'Agulha 30G', categoria: 'MATERIAL_DESCARTAVEL', unidadeMedida: 'CX', estoqueMinimo: 10, codigoBarras: '7891000000042', ativo: true },
    { id: 5, nome: 'Álcool 70% 1L', categoria: 'HIGIENE_LIMPEZA', unidadeMedida: 'UN', estoqueMinimo: 8, codigoBarras: '7891000000059', ativo: true },
    { id: 6, nome: 'Gaze Estéril 7,5x7,5', categoria: 'MATERIAL_DESCARTAVEL', unidadeMedida: 'PCT', estoqueMinimo: 20, codigoBarras: '7891000000066', ativo: true },
    { id: 7, nome: 'Soro Fisiológico 0,9% 500ml', categoria: 'MEDICAMENTOS', unidadeMedida: 'UN', estoqueMinimo: 12, codigoBarras: '7891000000073', ativo: true },
    { id: 8, nome: 'Sérum Vitamina C Facial', categoria: 'COSMETICOS', unidadeMedida: 'UN', estoqueMinimo: 6, codigoBarras: '7891000000080', ativo: true },
    { id: 9, nome: 'Protetor Solar FPS 60', categoria: 'COSMETICOS', unidadeMedida: 'UN', estoqueMinimo: 6, codigoBarras: '7891000000097', ativo: true },
    { id: 10, nome: 'Touca Descartável', categoria: 'MATERIAL_DESCARTAVEL', unidadeMedida: 'PCT', estoqueMinimo: 10, codigoBarras: '7891000000103', ativo: true }
  ];

  // Lotes: alguns vencidos, alguns vencendo em 30/60 dias, maioria normal
  const lotes = [
    { id: 1, produtoId: 1, numeroLote: 'AH-2024-08', dataValidade: diasAPartirDeHoje(-5), quantidadeInicial: 30, quantidadeAtual: 4, fornecedor: 'Allergan Brasil', precoCompra: 280.00, status: 'VENCIDO' },
    { id: 2, produtoId: 1, numeroLote: 'AH-2025-01', dataValidade: diasAPartirDeHoje(20), quantidadeInicial: 40, quantidadeAtual: 22, fornecedor: 'Allergan Brasil', precoCompra: 295.00, status: 'DISPONIVEL' },
    { id: 3, produtoId: 1, numeroLote: 'AH-2025-06', dataValidade: diasAPartirDeHoje(240), quantidadeInicial: 30, quantidadeAtual: 30, fornecedor: 'Allergan Brasil', precoCompra: 300.00, status: 'DISPONIVEL' },

    { id: 4, produtoId: 2, numeroLote: 'BTX-2025-02', dataValidade: diasAPartirDeHoje(45), quantidadeInicial: 15, quantidadeAtual: 3, fornecedor: 'Galderma', precoCompra: 890.00, status: 'DISPONIVEL' },
    { id: 5, produtoId: 2, numeroLote: 'BTX-2025-07', dataValidade: diasAPartirDeHoje(200), quantidadeInicial: 15, quantidadeAtual: 15, fornecedor: 'Galderma', precoCompra: 870.00, status: 'DISPONIVEL' },

    { id: 6, produtoId: 3, numeroLote: 'LV-P-0425', dataValidade: diasAPartirDeHoje(540), quantidadeInicial: 50, quantidadeAtual: 6, fornecedor: 'Descarpack', precoCompra: 24.90, status: 'DISPONIVEL' },
    { id: 7, produtoId: 3, numeroLote: 'LV-P-0825', dataValidade: diasAPartirDeHoje(700), quantidadeInicial: 50, quantidadeAtual: 50, fornecedor: 'Descarpack', precoCompra: 25.50, status: 'DISPONIVEL' },

    { id: 8, produtoId: 4, numeroLote: 'AG30-0125', dataValidade: diasAPartirDeHoje(900), quantidadeInicial: 100, quantidadeAtual: 38, fornecedor: 'BD Brasil', precoCompra: 18.00, status: 'DISPONIVEL' },

    { id: 9, produtoId: 5, numeroLote: 'ALC-0325', dataValidade: diasAPartirDeHoje(15), quantidadeInicial: 24, quantidadeAtual: 2, fornecedor: 'Rioquímica', precoCompra: 12.50, status: 'DISPONIVEL' },
    { id: 10, produtoId: 5, numeroLote: 'ALC-0625', dataValidade: diasAPartirDeHoje(150), quantidadeInicial: 24, quantidadeAtual: 24, fornecedor: 'Rioquímica', precoCompra: 13.00, status: 'DISPONIVEL' },

    { id: 11, produtoId: 6, numeroLote: 'GZ-0225', dataValidade: diasAPartirDeHoje(365), quantidadeInicial: 80, quantidadeAtual: 55, fornecedor: 'Cremer', precoCompra: 3.20, status: 'DISPONIVEL' },

    { id: 12, produtoId: 7, numeroLote: 'SF-0125', dataValidade: diasAPartirDeHoje(-10), quantidadeInicial: 40, quantidadeAtual: 5, fornecedor: 'Fresenius Kabi', precoCompra: 6.80, status: 'VENCIDO' },
    { id: 13, produtoId: 7, numeroLote: 'SF-0525', dataValidade: diasAPartirDeHoje(120), quantidadeInicial: 40, quantidadeAtual: 40, fornecedor: 'Fresenius Kabi', precoCompra: 7.00, status: 'DISPONIVEL' },

    { id: 14, produtoId: 8, numeroLote: 'VC-0125', dataValidade: diasAPartirDeHoje(50), quantidadeInicial: 10, quantidadeAtual: 1, fornecedor: 'Skinceuticals', precoCompra: 220.00, status: 'DISPONIVEL' },

    { id: 15, produtoId: 9, numeroLote: 'FPS-0225', dataValidade: diasAPartirDeHoje(300), quantidadeInicial: 20, quantidadeAtual: 14, fornecedor: 'La Roche-Posay', precoCompra: 65.00, status: 'DISPONIVEL' },

    { id: 16, produtoId: 10, numeroLote: 'TC-0125', dataValidade: diasAPartirDeHoje(600), quantidadeInicial: 60, quantidadeAtual: 0, fornecedor: 'Descarpack', precoCompra: 9.90, status: 'ESGOTADO' }
  ];

  Storage.saveAll('produtos', produtos);
  Storage.saveAll('lotes', lotes);
}

function seedMovimentacoes() {
  if (Storage.getAll('movimentacoes').length) return;

  const rng = criarRng(20260101);
  const movimentacoes = [];
  let id = 1;
  const hoje = new Date();

  // Gera histórico de entradas/saídas dos últimos 6 meses (180 dias) para alimentar os gráficos
  for (let diasAtras = 180; diasAtras >= 0; diasAtras--) {
    const data = new Date(hoje);
    data.setDate(data.getDate() - diasAtras);

    // Em ~35% dos dias há movimento de saída (uso em atendimentos)
    if (rng() < 0.35) {
      const produtoId = 1 + Math.floor(rng() * 10);
      const qtd = 1 + Math.floor(rng() * 4);
      const pacienteId = rng() < 0.6 ? (1 + Math.floor(rng() * 3)) : null;
      movimentacoes.push({
        id: id++,
        loteId: null,
        produtoId,
        usuarioId: rng() < 0.7 ? 1 : 2,
        pacienteId,
        tipo: 'SAIDA',
        quantidade: qtd,
        motivo: 'Uso em atendimento',
        dataMovimentacao: data.toISOString()
      });
    }

    // Em ~10% dos dias há entrada (reposição/compra)
    if (rng() < 0.10) {
      const produtoId = 1 + Math.floor(rng() * 10);
      const qtd = 10 + Math.floor(rng() * 30);
      movimentacoes.push({
        id: id++,
        loteId: null,
        produtoId,
        usuarioId: 1,
        pacienteId: null,
        tipo: 'ENTRADA',
        quantidade: qtd,
        motivo: 'Reposição de estoque',
        dataMovimentacao: data.toISOString()
      });
    }
  }

  Storage.saveAll('movimentacoes', movimentacoes);
}

function seedTudo() {
  seedUsuarios();
  seedPacientes();
  seedProdutosELotes();
  seedMovimentacoes();
}

seedTudo();