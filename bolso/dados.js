/* No seu bolso, Montes Claros. Atualize só com fonte conferida.
   numeros: valor em vigor de cada conta, com a data em "periodo". agenda: data "AAAA-MM-DD" ou "AAAA-MM" (sem dia marcado).
   noticias: só as que NÃO estão em EDICOES (as de lá entram sozinhas); mesmo formato dos itens das edições. */
const BOLSO = {
 "lead": "Ônibus, IPTU, taxa de lixo, água, combustível e comida na cidade.",
 "numeros": [
  {"rotulo": "Passagem de ônibus", "valor": "R$ 4,60", "detalhe": "O aumento foi suspenso em fevereiro, até o consórcio cumprir as obrigações do contrato.", "fonte": "Prefeitura de Montes Claros", "url": "https://portal.montesclaros.mg.gov.br/noticia/sem-aumento-prefeitura-de-montes-claros-nao-autoriza-aumento-da-tarifa-do-transporte-coletivo", "periodo": "Desde fevereiro de 2025"},
  {"rotulo": "Desconto no IPTU à vista", "valor": "4%", "detalhe": "Foi a regra de 2026, com vencimento em 15 de maio ou até 7 parcelas de no mínimo R$ 60.", "fonte": "Itatiaia", "url": "https://www.itatiaia.com.br/montesclaros/prefeitura-de-montes-claros-divulga-calendario-de-pagamento-de-tributos-para-2026/", "periodo": "IPTU 2026"},
  {"rotulo": "Desconto na taxa de lixo", "valor": "4%", "detalhe": "Para pagamento à vista até 16 de junho, ou em até 4 parcelas. A cobrança é separada do IPTU.", "fonte": "Itatiaia", "url": "https://www.itatiaia.com.br/montesclaros/prefeitura-de-montes-claros-divulga-calendario-de-pagamento-de-tributos-para-2026/", "periodo": "Regra de 2026"},
  {"rotulo": "Reajuste da conta de água", "valor": "7,74%", "detalhe": "Aumento médio de água e esgoto da Copasa a partir de 22 de janeiro. A inflação do período foi de 4,04%.", "fonte": "Arsae-MG", "url": "https://www.arsae.mg.gov.br/wp-content/uploads/2026/09/243_2026_aprova_reajuste_anual_copasa_2026_2027.pdf", "periodo": "A partir de 22/1/2027"},
  {"rotulo": "Gasolina comum, o litro", "valor": "R$ 6,31", "detalhe": "Preço médio em 14 postos, de R$ 5,99 a R$ 6,46. O etanol sai em média por R$ 4,36.", "fonte": "ANP, via Atlas Público", "url": "https://atlaspublico.com.br/infograficos/precos-do-combustivel/mg/montes-claros", "periodo": "15 a 17/12/2026"},
  {"rotulo": "Cesta básica", "valor": "R$ 610,87", "detalhe": "Subiu 6,91% nos primeiros nove meses do ano.", "fonte": "Unimontes, via Webterra", "url": "https://webterra.com.br/2026/10/08/cada-vez-mais-cara-cesta-basica-consome-quase-40-do-salario-minimo-em-montes-claros-veja-os-produtos-que-mais-subiram", "periodo": "Setembro de 2026"}
 ],
 "agenda": [
  {"data": "2027-01-04", "rotulo": "4 jan 2027", "evento": "Bancos começam a aceitar o pagamento do IPVA 2027.", "fonte": "SEF-MG", "url": "https://www.fazenda.mg.gov.br/noticias/2026/2026.12.15_IPVA_2027/"},
  {"data": "2027-01-22", "rotulo": "22 jan 2027", "evento": "Conta de água e esgoto da Copasa sobe 7,74%, em média.", "fonte": "Arsae-MG", "url": "https://www.arsae.mg.gov.br/wp-content/uploads/2026/09/243_2026_aprova_reajuste_anual_copasa_2026_2027.pdf"},
  {"data": "2027-02-15", "rotulo": "15 fev 2027", "evento": "Começam os vencimentos do IPVA 2027, pelo final da placa, em cota única ou três parcelas.", "fonte": "SEF-MG", "url": "https://www.fazenda.mg.gov.br/noticias/2026/2026.12.15_IPVA_2027/"}
 ],
 "noticias": [
  {"tag": "Tarifas", "titulo": "Conta da Copasa sobe 7,74% em janeiro", "resumo": "O reajuste médio de água e esgoto foi aprovado pela agência reguladora do estado e vale a partir do dia 22.", "angulo": "O aumento é quase o dobro da inflação de 4,04% usada no cálculo. Incentivos e compensações explicam a diferença.", "fonte": "Diário do Comércio", "url": "https://diariodocomercio.com.br/economia/reajuste-tarifario-copasa-2027/", "data": "2026-12-22"},
  {"tag": "Ônibus", "titulo": "Câmara pede estudo para baixar a passagem", "resumo": "O requerimento 413/2026, de Igor Dias (PSDB), pede que a Prefeitura calcule se os ônibus elétricos comprados com dinheiro público permitem reduzir a tarifa.", "angulo": "Se a cidade paga o ônibus, esse custo não deveria pesar na passagem. O estudo diria quanto isso vale.", "fonte": "Webterra", "url": "https://webterra.com.br/2026/10/13/camara-de-montes-claros-propoe-estudo-para-reduzir-tarifa-do-transporte-coletivo-em-montes-claros", "data": "2026-10-13"}
 ]
};
