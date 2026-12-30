/*
  ESCALA BACKSTAGE — arquivo de dados
  ----------------------------------------
  Este é o único arquivo que você precisa editar todo mês.
  - config: nome da igreja, líderes e WhatsApp (só números, com 55 + DDD).
  - funcoes: as duas vagas de cada culto (som e projecao).
  - equipe: nomes de quem serve. somPermitidos: quem pode ser escalado no SOM.
  - meses: a escala de cada mês. A chave é "AAAA-MM".
    "horario" é o horário em que a equipe deve CHEGAR.
    Em cada culto, "equipe" liga a vaga (a chave de "funcoes") à pessoa. Ex.: equipe: { som: "Jonatan", projecao: "Rute" }
    "obs" é um recado opcional do dia. "semEscala: true" marca um dia sem escala.
  Dezembro/2026 já está preenchido com a escala publicada. Jan e fev/2027 estão em branco:
  use a "Simulação de escala" na Área do líder para preencher.
*/
window.ESCALA = {
  config: {
    igreja: "Sara Itajaí",
    ministerio: "Escala Backstage",
    lideres: [
      { nome: "Gustavo", whatsapp: "5547989059759" },
      { nome: "Jonatan", whatsapp: "5548999011484" }
    ],
    // WhatsApp da liderança para o botão "Avisar a liderança" (55 + DDD + número, só números)
    liderancaWhatsapp: "5547989059759",
    exemplo: false,
    funcoesObrigatorias: [],

    // Supabase: use um projeto NOVO só do Backstage (não o do VIP) e cole aqui a Project URL e a chave anon/publishable.
    // Enquanto estiver vazio, o site funciona sem banco (troca pelo WhatsApp).
    firebase: { apiKey: "AIzaSyBIDQeBdssVqtxxX_cT3GFs9F-PIzJQ20k", authDomain: "ministerio-backstage.firebaseapp.com", projectId: "ministerio-backstage", appId: "1:1092945650767:web:4f58087545eebaed6bb63a" }
  },

  // Texto da aba Funções. Ajuste com o que o seu ministério realmente combina.
  guia: {
    "Som": [
      "Chegar no horário de chegada da escala e apresentar-se ao Head do Culto.",
      "Ligar e conferir a mesa, os microfones e os retornos antes do culto.",
      "Fazer a passagem de som com a equipe de louvor.",
      "Acompanhar o som durante todo o culto.",
      "Ao fim do culto, desligar e organizar os equipamentos."
    ],
    "Projeção/Iluminação": [
      "Chegar no horário de chegada da escala e apresentar-se ao Head do Culto.",
      "Ligar e conferir o computador, o projetor/telões e as luzes.",
      "Montar a projeção do culto (letras, avisos e vídeos).",
      "Acompanhar a projeção e a iluminação durante todo o culto.",
      "Ao fim do culto, desligar e organizar tudo."
    ]
  },

  funcoes: {
    som: { nome: "Som", cor: 1, descricao: "Cuida do áudio do culto: mesa, microfones e retornos." },
    projecao: { nome: "Projeção/Iluminação", cor: 2, descricao: "Cuida do que aparece nos telões e da iluminação do culto." }
  },

  // WhatsApp de cada pessoa (55 + DDD + número). Usado no botão "Solicitação de troca". 
  contatos: {
    "Jonatan": "5548999011484",
    "Gustavo": "5547989059759",
    "Carlos": "5547996736748",
    "Fernando": "5547996569456",
    "Rick": "5547988748783",
    "Carol": "5547992028308",
    "Daniel": "5547988589857",
    "Gabriel V": "5547992515783",
    "Marcos": "5547991591373",
    "Natalya": "5547997372442",
    "Rute": "5547999290290",
    "Vitor": "5547996924960"
  },

  // Nome da aba de respostas na planilha de disponibilidades (usado quando o link não traz a aba).
  abaRespostas: "Respostas ao formulário 1",

  // Quem pode ser escalado no SOM (regra da Simulação de escala). Na Projeção/Iluminação entram todos.
  // Equipes que servem em cada culto de domingo (usado na Simulação de escala).
  equipesDomingo: {
    manha: ["RDA", "Rocha", "Escolhidos", "3:16"],
    noite: ["Atos", "Fortis", "Revival", "Danilo & Mayara"]
  },

  // Equipe de cada pessoa (usado quando a planilha de disponibilidades não traz a coluna "Equipe").
  // Preencha com o nome exato da equipe, ex.: "Jonatan": "RDA"
  equipePessoas: {
    // "Jonatan": "RDA",
  },

  somPermitidos: ["Jonatan", "Gustavo", "Fernando", "Carlos"],

  equipe: [
    "Jonatan", "Gustavo", "Fernando", "Carlos", "Rick", "Carol",
    "Daniel", "Gabriel V", "Marcos", "Natalya", "Rute", "Vitor"
  ],

  avisos: [
    "O voluntário que por algum motivo estiver impossibilitado de servir no dia em que for escalado deve providenciar alguém para substituição. Em caso de troca, comunique a liderança com antecedência através da plataforma.",
    "EVITE ATRASOS. Chegue com antecedência, no horário de chegada que aparece na escala.",
    "Dúvidas entrar em contato com a liderança."
  ],

  // Aniversariantes: os líderes cadastram pelo próprio site (precisa do Supabase).
  // Opcional: nomes fixos aqui também aparecem na aba. Ex.: { nome: "Fulano", dia: 5, mes: 12 }
  aniversariantes: [],

  versiculoAvisos: {
    texto: "“Tudo o que fizerem, façam de todo o coração, como para o Senhor.”",
    ref: "Colossenses 3:23"
  },

  temas: {
    "2026-12": { vinho: "#07060d", topo: ["#05040a", "#1c1244"], ouro: "#8b63f0", tinta: "#12082e",
                 subtitulo: "SERVIR TAMBÉM É ADORAR",
                 rodapeItens: ["Chegue com antecedência", "Em caso de troca, comunique a equipe", "Nosso serviço faz a diferença", "Juntos por algo maior"],
                 rodape: "Chegue com antecedência. Em caso de troca, comunique a equipe. Nosso serviço faz a diferença. Juntos por algo maior.",
                 versiculo: "“Tudo o que fizerem, façam de todo o coração, como para o Senhor.” Colossenses 3:23" },
    "2027-01": { vinho: "#07060d", topo: ["#05040a", "#1c1244"], ouro: "#8b63f0", tinta: "#12082e",
                 subtitulo: "SERVIR TAMBÉM É ADORAR",
                 rodapeItens: ["Chegue com antecedência", "Em caso de troca, comunique a equipe", "Nosso serviço faz a diferença", "Juntos por algo maior"],
                 rodape: "Chegue com antecedência. Em caso de troca, comunique a equipe. Nosso serviço faz a diferença. Juntos por algo maior.",
                 versiculo: "“Tudo o que fizerem, façam de todo o coração, como para o Senhor.” Colossenses 3:23" },
    "2027-02": { vinho: "#07060d", topo: ["#05040a", "#1c1244"], ouro: "#8b63f0", tinta: "#12082e",
                 subtitulo: "SERVIR TAMBÉM É ADORAR",
                 rodapeItens: ["Chegue com antecedência", "Em caso de troca, comunique a equipe", "Nosso serviço faz a diferença", "Juntos por algo maior"],
                 rodape: "Chegue com antecedência. Em caso de troca, comunique a equipe. Nosso serviço faz a diferença. Juntos por algo maior.",
                 versiculo: "“Tudo o que fizerem, façam de todo o coração, como para o Senhor.” Colossenses 3:23" }
  },

  meses: {
    "2026-12": [
      { data:"2026-12-05", horario:"18:00", culto:"Arena Jovem", equipe:{ som:"Jonatan", projecao:"Marcos" } },
      { data:"2026-12-06", horario:"18:00", culto:"Culto da Família", equipe:{ som:"Carlos", projecao:"Carol" } },
      { data:"2026-12-08", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{ som:"Gustavo", projecao:"Gabriel V" } },
      { data:"2026-12-12", horario:"18:00", culto:"Arena Jovem", equipe:{ som:"Gustavo", projecao:"Vitor" } },
      { data:"2026-12-13", horario:"18:00", culto:"Culto da Família", equipe:{ som:"Fernando", projecao:"Natalya" } },
      { data:"2026-12-15", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{ som:"Gustavo", projecao:"Rute" } },
      { data:"2026-12-19", horario:"18:00", culto:"Mega Célula BC", equipe:{}, obs:"Sem escala de Backstage neste dia.", semEscala:true },
      { data:"2026-12-20", horario:"18:00", culto:"Espetáculo de Natal", equipe:{ som:"Fernando", projecao:"Gustavo" } },
      { data:"2026-12-22", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{ som:"Jonatan", projecao:"Rick" } },
      { data:"2026-12-26", horario:"18:00", culto:"Arena Jovem", equipe:{ som:"Gustavo", projecao:"Marcos" } },
      { data:"2026-12-27", horario:"18:00", culto:"Culto da Família", equipe:{ som:"Carlos", projecao:"Daniel" } },
      { data:"2026-12-29", horario:"", culto:"Não haverá culto", equipe:{}, semEscala:true, semCulto:true },
      { data:"2026-12-31", horario:"09:00", culto:"Culto de Ano Novo", equipe:{ som:"Jonatan", projecao:"Marcos" }, obs:"O culto começa às 10h." }
    ],
    "2027-01": [
      { data:"2027-01-01", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-02", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-03", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-04", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-05", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-06", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-07", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-08", horario:"", culto:"Celebrações Proféticas em BC", equipe:{}, obs:"Sem escala de Backstage neste dia.", semEscala:true },
      { data:"2027-01-09", horario:"", culto:"Celebrações Proféticas em BC", equipe:{}, obs:"Sem escala de Backstage neste dia.", semEscala:true },
      { data:"2027-01-10", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-11", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-12", horario:"18:30", culto:"12 Dias para 12 Meses", equipe:{} },
      { data:"2027-01-16", horario:"18:00", culto:"Arena Jovem", equipe:{} },
      { data:"2027-01-17", horario:"09:00", culto:"Culto da Família – Manhã", equipe:{}, obs:"Culto às 10h." },
      { data:"2027-01-17", horario:"18:30", culto:"Culto da Família – Noite", equipe:{}, obs:"Culto às 19h30." },
      { data:"2027-01-19", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{} },
      { data:"2027-01-23", horario:"18:00", culto:"Arena Jovem", equipe:{} },
      { data:"2027-01-24", horario:"09:00", culto:"Culto da Família – Manhã", equipe:{}, obs:"Culto às 10h." },
      { data:"2027-01-24", horario:"18:30", culto:"Culto da Família – Noite", equipe:{}, obs:"Culto às 19h30." },
      { data:"2027-01-26", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{} },
      { data:"2027-01-30", horario:"18:00", culto:"Arena Jovem", equipe:{} },
      { data:"2027-01-31", horario:"09:00", culto:"Culto da Família – Manhã", equipe:{}, obs:"Culto às 10h." },
      { data:"2027-01-31", horario:"18:30", culto:"Culto da Família – Noite", equipe:{}, obs:"Culto às 19h30." }
    ],
    "2027-02": [
      { data:"2027-02-02", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{} },
      { data:"2027-02-06", horario:"18:00", culto:"Arena Jovem", equipe:{} },
      { data:"2027-02-07", horario:"09:00", culto:"Culto da Família – Manhã", equipe:{}, obs:"Culto às 10h." },
      { data:"2027-02-07", horario:"18:30", culto:"Culto da Família – Noite", equipe:{}, obs:"Culto às 19h30." },
      { data:"2027-02-09", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{} },
      { data:"2027-02-13", horario:"18:00", culto:"Arena Jovem", equipe:{} },
      { data:"2027-02-14", horario:"09:00", culto:"Culto da Família – Manhã", equipe:{}, obs:"Culto às 10h." },
      { data:"2027-02-14", horario:"18:30", culto:"Culto da Família – Noite", equipe:{}, obs:"Culto às 19h30." },
      { data:"2027-02-16", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{} },
      { data:"2027-02-20", horario:"18:00", culto:"Arena Jovem", equipe:{} },
      { data:"2027-02-21", horario:"09:00", culto:"Culto da Família – Manhã", equipe:{}, obs:"Culto às 10h." },
      { data:"2027-02-21", horario:"18:30", culto:"Culto da Família – Noite", equipe:{}, obs:"Culto às 19h30." },
      { data:"2027-02-23", horario:"18:30", culto:"Culto de Fé & Milagres", equipe:{} },
      { data:"2027-02-27", horario:"18:00", culto:"Arena Jovem", equipe:{} },
      { data:"2027-02-28", horario:"09:00", culto:"Culto da Família – Manhã", equipe:{}, obs:"Culto às 10h." },
      { data:"2027-02-28", horario:"18:30", culto:"Culto da Família – Noite", equipe:{}, obs:"Culto às 19h30." }
    ]
  }
};
