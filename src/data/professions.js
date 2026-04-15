export const PROFESSIONAL_CATEGORIES = {
  alimentacao: {
    label: 'Alimentação (Restaurantes, Bares, Lanchonetes)',
    icon: '🍽️',
    subcategories: {
      gestao: {
        label: 'Gestão e Administração',
        roles: [
          'Diretor de Operações', 'Gerente Geral', 'Gerente de Restaurante',
          'Gerente de Bar', 'Coordenador de Restaurante', 'Supervisor de Turno',
          'Administrador', 'Controller (Financeiro)', 'Comprador / Suprimentos',
        ],
      },
      cozinha: {
        label: 'Cozinha (Back of House – BOH)',
        roles: [
          'Chef Executivo', 'Chef de Cozinha', 'Sous-Chef (Subchefe)',
          'Chef de Partida', 'Cozinheiro', 'Cozinheiro Líder', 'Cozinheiro Júnior',
          'Auxiliar de Cozinha', 'Copeiro', 'Steward (Limpeza de Cozinha)',
          'Padeiro', 'Confeiteiro', 'Sushiman', 'Pizzaiolo',
        ],
      },
      salao: {
        label: 'Atendimento / Salão (Front of House – FOH)',
        roles: [
          'Maître', 'Chefe de Salão', 'Hostess / Recepcionista', 'Garçom',
          'Cumim (Auxiliar de Garçom)', 'Sommelier (Vinhos)',
          'Bartender / Barman', 'Barback (Auxiliar de Bar)',
          'Atendente de Balcão', 'Caixa',
        ],
      },
      apoio: {
        label: 'Apoio e Operacional',
        roles: [
          'Auxiliar de Limpeza', 'Lavador de Pratos', 'Estoquista',
          'Almoxarife', 'Entregador / Motoboy', 'Segurança', 'Manutenção',
        ],
      },
      marketing: {
        label: 'Marketing e Comercial',
        roles: [
          'Analista de Marketing', 'Social Media', 'Fotógrafo Gastronômico',
          'Gestor de Delivery (iFood / Apps)', 'Analista de Vendas',
        ],
      },
    },
  },
  hospedagem: {
    label: 'Hospedagem (Hotéis, Pousadas, Resorts)',
    icon: '🏨',
    subcategories: {
      alta_gestao: {
        label: 'Alta Gestão',
        roles: [
          'Proprietário / Investidor', 'Diretor Geral (General Manager)',
          'Gerente Geral de Hotel', 'Subgerente', 'Gerente Operacional',
        ],
      },
      recepcao: {
        label: 'Recepção / Front Office',
        roles: [
          'Recepcionista', 'Supervisor de Recepção', 'Chefe de Recepção',
          'Concierge', 'Mensageiro (Bellboy)', 'Porteiro',
          'Telefonista', 'Agente de Reservas',
        ],
      },
      governanca: {
        label: 'Governança (Limpeza e Quartos)',
        roles: [
          'Governanta', 'Supervisora de Andares', 'Camareira',
          'Auxiliar de Limpeza', 'Lavanderia – Lavador', 'Lavanderia – Passadeira',
        ],
      },
      ab_hotel: {
        label: 'Alimentos e Bebidas (A&B no Hotel)',
        roles: [
          'Gerente de A&B', 'Maître', 'Garçom', 'Bartender',
          'Chef de Cozinha', 'Cozinheiro', 'Auxiliar de Cozinha',
        ],
      },
      eventos: {
        label: 'Eventos e Lazer',
        roles: [
          'Coordenador de Eventos', 'Promotor de Eventos',
          'Recreador / Monitor', 'Animador', 'Instrutor Esportivo',
        ],
      },
      comercial: {
        label: 'Comercial e Revenue',
        roles: [
          'Gerente Comercial', 'Executivo de Vendas',
          'Revenue Manager (Gestão de Preços)', 'Analista de Reservas',
        ],
      },
      administrativo: {
        label: 'Administrativo / Backoffice',
        roles: [
          'RH (Recursos Humanos)', 'Financeiro / Contábil',
          'Compras', 'TI (Tecnologia)', 'Jurídico',
        ],
      },
      manutencao: {
        label: 'Manutenção e Infraestrutura',
        roles: [
          'Técnico de Manutenção', 'Eletricista', 'Encanador',
          'Jardineiro', 'Piscineiro',
        ],
      },
      seguranca: {
        label: 'Segurança',
        roles: ['Segurança Patrimonial', 'Monitor de CFTV'],
      },
    },
  },
}

export const MUSIC_GENRES = [
  'Sertanejo', 'Forró', 'MPB', 'Pagode / Samba', 'Rock', 'Pop',
  'Jazz', 'Blues', 'Gospel', 'Eletrônica', 'Country', 'Reggae',
  'Hip-Hop', 'Clássica', 'Infantil', 'Coral / Lírica', 'Outro',
]

export const ARTIST_TYPES = [
  'Solo – Voz', 'Solo – Instrumental', 'Dupla', 'Trio',
  'Banda', 'DJ', 'Coral', 'Grupo de Dança', 'Mágico / Artista de Circo',
  'Humorista / Stand-up', 'Fotógrafo de Eventos', 'Outro',
]

export const ESTABLISHMENT_CATEGORIES = {
  gastronomia: {
    label: 'Gastronomia',
    icon: '🍽️',
    types: [
      'Restaurante', 'Bar', 'Lanchonete', 'Cafeteria', 'Pizzaria',
      'Churrascaria', 'Hamburgueria', 'Doceria / Confeitaria',
      'Food Truck', 'Padaria', 'Sorveteria', 'Sushi / Japonês',
      'Italiano', 'Árabe', 'Vegetariano / Vegano', 'Frutos do Mar', 'Outro',
    ],
  },
  hospedagem: {
    label: 'Hospedagem',
    icon: '🏨',
    types: [
      'Hotel', 'Pousada', 'Resort', 'Hostel', 'Chalé / Cabana',
      'Flat / Apartamento', 'Casa de Temporada', 'Camping / Glamping', 'Outro',
    ],
  },
  servicos: {
    label: 'Serviços',
    icon: '🛎️',
    types: [
      'Agência de Turismo', 'Guia Turístico', 'Transporte / Transfer',
      'Espaço de Eventos', 'SPA / Bem-estar', 'Academia / Esporte',
      'Parque / Atração', 'Loja / Comércio', 'Salão de Beleza',
      'Estúdio Fotográfico', 'Escola / Curso', 'Outro',
    ],
  },
}
