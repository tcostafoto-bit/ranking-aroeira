// Calendário FPG 2027 (competicoes.fpg.pt, API de eventos, lido a 10/12/2026).
// Só provas de adultos masculinas/mistas relevantes para as equipas; ficam de fora jovens, Drive, Pitch & Putt e femininos.
// Isto é só o calendário de referência: as datas das provas de equipa usadas no ranking estão em data.provas
// (backoffice, Convocatórias), que neste momento simula a época 2026.

export const ANO = 2027;

export const GRUPOS = {
  equipa: { nome: 'Provas de equipa (objetivo)', cor: 'var(--red)' },
  midsen: { nome: 'Circuito Mid-Amateur & Sénior', cor: 'var(--green)', conta: true },
  pg: { nome: 'Circuito Portugal Golf (antigo Aquapor)', cor: 'var(--green2)', conta: true },
  nac: { nome: 'Campeonatos nacionais individuais', cor: 'var(--sand)' },
  int: { nome: 'Internacionais e taças', cor: '#8b9890' },
};

// cat: categoria de equipa a que a prova de equipa corresponde (geral/mid/sen)
export const PROVAS = [
  { ini: '2027-01-09', fim: '2027-01-10', g: 'midsen', nome: '1.º Torneio Mid-Amateur & Sénior', campo: 'Quinta do Vale' },
  { ini: '2027-01-09', fim: '2027-01-10', g: 'pg', nome: '1.º Torneio Portugal Golf', campo: 'Morgado do Reguengo' },
  { ini: '2027-02-10', fim: '2027-02-13', g: 'int', nome: '97th Portuguese International Amateur', campo: 'Amendoeira' },
  { ini: '2027-02-20', fim: '2027-02-21', g: 'pg', nome: '2.º Torneio Portugal Golf', campo: 'Quinta do Peru' },
  { ini: '2027-03-06', fim: '2027-03-07', g: 'midsen', nome: '2.º Torneio Mid-Amateur & Sénior', campo: 'Montado' },
  { ini: '2027-03-13', fim: '2027-03-14', g: 'nac', nome: 'Nacional de Pares & Pares Seniores', campo: 'Vale Pisão' },
  { ini: '2027-04-03', fim: '2027-04-04', g: 'nac', nome: 'Nacional de Mid-Amateur (BPI)', campo: 'Quinta do Peru' },
  { ini: '2027-04-10', fim: '2027-04-11', g: 'nac', nome: 'Nacional de 2.ª, 3.ª e 4.ª Categorias', campo: 'Montebelo' },
  { ini: '2027-04-17', fim: '2027-04-18', g: 'pg', nome: '3.º Torneio Portugal Golf', campo: 'Oporto GC' },
  { ini: '2027-04-23', fim: '2027-04-25', g: 'int', nome: 'Taça Kendall', campo: 'Oporto GC' },
  { ini: '2027-04-24', fim: '2027-04-25', g: 'equipa', cat: 'sen', nome: 'Nacional de Clubes Seniores', campo: 'Estela GC' },
  { ini: '2027-05-08', fim: '2027-05-09', g: 'pg', nome: '4.º Torneio Portugal Golf', campo: 'Vidago Palace' },
  { ini: '2027-05-14', fim: '2027-05-16', g: 'int', nome: '110.º Lisbon Cup', campo: '' },
  { ini: '2027-05-22', fim: '2027-05-23', g: 'midsen', nome: '3.º Torneio Mid-Amateur & Sénior', campo: 'Oporto GC' },
  { ini: '2027-05-29', fim: '2027-05-30', g: 'int', nome: 'Torneio Aberto do Estoril', campo: 'Estoril' },
  { ini: '2027-06-05', fim: '2027-06-06', g: 'equipa', cat: 'mid', nome: 'Nacional de Clubes Mid-Amateur', campo: 'Penina' },
  { ini: '2027-06-10', fim: '2027-06-13', g: 'nac', nome: 'Nacional Absoluto', campo: 'Royal Óbidos' },
  { ini: '2027-06-18', fim: '2027-06-20', g: 'int', nome: 'Taça RS Yeatman', campo: 'Miramar' },
  { ini: '2027-06-26', fim: '2027-06-27', g: 'nac', nome: 'Nacional de Seniores', campo: 'Lisbon Sports Club' },
  { ini: '2027-07-13', fim: '2027-07-14', g: 'pg', nome: '5.º Torneio Portugal Golf', campo: 'Penina' },
  { ini: '2027-08-13', fim: '2027-08-14', g: 'int', nome: 'Taça Mendes d’Almeida', campo: '' },
  { ini: '2027-09-08', fim: '2027-09-11', g: 'equipa', cat: 'geral', nome: 'Nacional de Clubes (Solverde)', campo: 'Oporto GC' },
  { ini: '2027-10-02', fim: '2027-10-03', g: 'midsen', nome: '4.º Torneio Mid-Amateur & Sénior', campo: 'Batalha (Açores)' },
  { ini: '2027-10-07', fim: '2027-10-10', g: 'int', nome: 'Taça da FPG (BPI)', campo: 'Santo Estêvão' },
  { ini: '2027-10-30', fim: '2027-11-01', g: 'int', nome: '10th International Mid-Amateur', campo: 'a anunciar' },
  { ini: '2027-11-13', fim: '2027-11-14', g: 'midsen', nome: '5.º Torneio Mid-Amateur & Sénior', campo: 'West Cliffs' },
  { ini: '2027-11-20', fim: '2027-11-21', g: 'pg', nome: '6.º Torneio Portugal Golf', campo: 'Belas CC' },
];

// O que ainda não está confirmado no calendário FPG.
export const INCERTO = [
  'O Circuito Aquapor não aparece no calendário 2027. Em vez dele há o Circuito Portugal Golf, com 6 torneios em campos parecidos (Morgado do Reguengo, Quinta do Peru, Vidago, Belas) e escalões +18 e sub-18 como o Aquapor. Assume-se que é o sucessor e que conta para o ranking.',
  'O 4.º torneio Mid-Amateur & Sénior é nos Açores (Batalha), o que pode reduzir a participação.',
  'O International Mid-Amateur ainda não tem campo.',
  'A Ordem de Mérito e o Circuito Sénior da Aroeira contam para o ranking mas são do clube: as datas de 2027 ainda não estão publicadas.',
];

// Regulamentos FPG (edição 2026; os de 2027 ainda não estão publicados) das provas de equipa.
// Equipa = jogadores titulares. A Aroeira guarda 1 lugar para wildcard em cada categoria (params.wild).
export const REGRAS = {
  geral: { prova: 'Nacional de Clubes (Solverde)', equipa: 6, suplente: 1, idade: 'sem limite de idade', formato: 'strokeplay (contam 5 de 6) + match play (2 foursomes e 5 singles)',
    url: 'https://competicoes.fpg.pt/wp-content/uploads/2025/09/Campeonato-Nacional-de-Clubes-Solverde-2026.pdf' },
  mid: { prova: 'Nacional de Clubes Mid-Amateur', equipa: 6, suplente: 1, idade: '25 anos feitos até 31/12 do ano da prova', formato: '1.º dia individual (contam 5 de 6), 2.º dia foursomes (contam 2)', mista: true,
    url: 'https://competicoes.fpg.pt/wp-content/uploads/2025/09/Campeonato-Nacional-de-Clubes-Mid-Amateur-BPI-2026.pdf' },
  sen: { prova: 'Nacional de Clubes Seniores', equipa: 4, suplente: 1, idade: '50 anos feitos até 31/12 do ano da prova', formato: '1.º dia individual (contam 3 de 4), 2.º dia foursomes (contam 2)', mista: true,
    url: 'https://competicoes.fpg.pt/wp-content/uploads/2025/09/Campeonato-Nacional-de-Clubes-Senior-2.pdf' },
};
export const REGRAS_COMUNS = 'Amadores filiados na FPG, com a Aroeira como clube de filiação a 1 de abril do ano da prova, e índice WHS máximo de 19,0. Uma equipa por clube; além dos titulares pode inscrever-se 1 suplente e 1 capitão (jogador ou não).';
export const HCP_MAX = 19;
export const objetivo = (c) => PROVAS.find((p) => p.g === 'equipa' && p.cat === c);
