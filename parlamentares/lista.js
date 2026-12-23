/* Deputados e senadores da cidade: quem mora ou tem domicílio eleitoral aqui (com fonte), quem muda de casa e quem assume em 2027.
   Quem nasceu na cidade entra sozinho, pelos dados oficiais. Chave: casa-id do Observatório de Minas. */
const PARLAMENTARES = {
 mora: {
  "federais-204492": ["Foi candidato a prefeito de Montes Claros em 2024, o que exige domicílio eleitoral na cidade", "SBT News", "https://sbtnews.sbt.com.br/noticia/politica/eleicoes-2024-69-parlamentares-do-congresso-sao-candidatos-a-prefeituras"]
 },
 vai: {"federais-160758": "Eleito senador, assume em fevereiro de 2027", "estaduais-28869": "Eleita deputada federal, assume em fevereiro de 2027", "estaduais-28860": "Eleita deputada federal, assume em fevereiro de 2027", "estaduais-28862": "Eleito deputado federal, assume em fevereiro de 2027", "senadores-6337": "Governador eleito, deixa o Senado em janeiro de 2027"},
 novos: [
  {"nome": "Dra. Laís Santiago", "cargo": "Deputada estadual", "partido": "PDT", "votos": 79017, "liga": "Natural de Montes Claros", "fonte": "Hub Político", "url": "https://hubpolitico.com.br/perfil/dralaissantiago", "quando": "1º de fevereiro de 2027"},
  {"nome": "Rodrigo Cadeirante", "cargo": "Deputado estadual", "partido": "Podemos", "votos": 50949, "liga": "Vereador de Montes Claros", "fonte": "Webterra", "url": "https://webterra.com.br/2026/10/05/norte-de-minas-elege-11-deputados-nas-eleicoes-de-2026-clique-e-saiba-quem-sao/", "quando": "1º de fevereiro de 2027"}
 ]
};
