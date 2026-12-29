// Roteiro. Cada fala: [quem, texto]. {c} contrada, {r} rival, {n} nome do cavalo.
export const GENTE = { nonna: 'Nonna Pia', elia: 'Mastro Elia', vanni: 'Vanni, o Ruivo', cardeal: 'Cardeal Chigi', capitano: 'O capitão da {c}', narra: '' };
export const CENAS = {
  abertura: { fundo: 'noite', f: [
    ['narra', 'Siena, março de 1687. Faltam quatro meses para o Palio.'],
    ['nonna', 'Seu pai venceu três corridas nesta cidade. Na noite da última, perdeu o cavalo nos dados.'],
    ['nonna', 'Sobraram vinte scudi, esta cocheira vazia e você.'],
    ['elia', 'Vazia, não. Trouxe a égua do padeiro. Ele só sente falta dela quando o pão esfria.'],
    ['elia', 'Ande, monte. Quero ver se você herdou as mãos do seu pai ou só a sorte dele.'],
  ] },
  treinou: { fundo: 'contado', f: [
    ['elia', 'Rá! São as mãos dele. Eu sabia.'],
    ['vanni', 'Comovente. Um fantino de verdade, em cima de uma égua de verdade. Que cheira a pão.'],
    ['vanni', 'Vanni, o Ruivo. Dois Palii vencidos. Em julho eu corro contra a {c}, e a {c} não tem nem cavalo.'],
    ['vanni', 'Mas venha ver. Da arquibancada a vista é ótima.'],
    ['elia', 'Deixe ele falar. Um ronzino custa sessenta scudi no mercado. Você tem vinte.'],
    ['elia', 'Hoje tem páreo na Piazza. Eu ferrei aqueles cavalos, sei quem está voando. Venha comigo.'],
  ] },
  aposta1: { fundo: 'campo', f: [
    ['elia', 'Quatro cavalos, uma volta. Leia o que dizem de cada um: boato de cocheira vale mais que cotação.'],
    ['elia', 'E grite! Cavalo escuta. Quem torce com vontade empurra o bicho até a linha.'],
  ] },
  ganhou1: { fundo: 'noite', f: [['nonna', 'Sessenta scudi? Honestamente?'], ['elia', 'Mais ou menos honestamente, Pia. Vamos ao mercado antes que ele gaste em vinho.']] },
  perdeu1: { fundo: 'noite', f: [['nonna', 'Igualzinho ao pai. Tome, eu guardava isto para o meu enterro. Pretendo adiar.'], ['elia', 'Amanhã tem outro páreo. Desta vez, escute o boato.']] },
  comprou: { fundo: 'dia', f: [
    ['elia', '{n}... Já vi cavalo pior. Não lembro quando, mas já vi.'],
    ['nonna', 'Tem os olhos bons. O resto a gente engorda.'],
    ['elia', 'Sábado há corrida no contado. Gente simples, prêmio pequeno. Vença ali e a cidade começa a decorar o seu nome.'],
  ] },
  contado: { fundo: 'contado', f: [['elia', 'Segure o galope e guarde o chicote para a reta. E não encoste em ninguém: cavalo que se esfrega em cavalo acaba no chão.']] },
  venceu_contado: { fundo: 'noite', f: [['nonna', 'A vizinha disse que gritaram seu nome em Asciano. Ela disse errado, mas gritaram.'], ['elia', 'Agora treine o cavalo e compre ferraduras decentes. Os vilarejos do sul têm bicho melhor.']] },
  asciano: { fundo: 'contado', f: [['vanni', 'Ora, o padeiro! Vim ver um amigo correr e encontro um comediante.'], ['vanni', 'Um conselho de graça: na curva, feche os olhos. Dói menos.'], ['elia', 'Um conselho melhor: solte o galope antes da curva e puxe a rédea para dentro.']] },
  venceu_asciano: { fundo: 'dia', f: [['narra', 'Uma carta chega com lacre vermelho. Cheira a incenso e a dinheiro.'], ['cardeal', '“Soube de um jovem fantino. Dou uma corrida entre os ciprestes da minha vila, em Cetinale. Venha me divertir.”'], ['elia', 'O cardeal Chigi! Se ele gostar de você, Siena inteira vai gostar.']] },
  cetinale: { fundo: 'villa', f: [['cardeal', 'Então é este. Mais magro do que eu esperava. O cavalo também.'], ['cardeal', 'Paguei a prata do prêmio, os músicos e o vinho. Só me falta uma surpresa.']] },
  venceu_cetinale: { fundo: 'noite', f: [['capitano', 'Sou o capitão da {c}. Vi a corrida atrás de um cipreste, para o cardeal não me ver.'], ['capitano', 'Em dois de julho, a {c} desce à Piazza. Quando você tiver fama bastante, as nossas cores são suas.'], ['nonna', 'Eram do pai dele.'], ['capitano', 'Eu sei. Eu estava lá.']] },
  provenzano: { fundo: 'campo', f: [
    ['narra', 'Dois de julho de 1687. O sino da Torre do Mangia toca sem parar. Depois, silêncio.'],
    ['capitano', 'Três voltas. Dez contradas. O segundo lugar é o primeiro dos que perdem.'],
    ['vanni', 'Você veio! Que bom. Eu queria alguém conhecido para ver de cima.'],
    ['elia', 'San Martino desce, o Casato sobe. Seu pai caía no Casato. Não caia no Casato.'],
  ] },
  venceu_provenzano: { fundo: 'campo', f: [
    ['narra', 'O drappellone desce do palco dos juízes e some num mar de braços. É da {c}.'],
    ['nonna', 'Seu pai ganhou três corridas. Nenhuma foi esta.'],
    ['vanni', 'Aproveite esta noite, padeiro. Dizem que em agosto vão correr outra vez, pela Assunta. Eu estarei lá.'],
    ['elia', 'Ele nunca aprende. Nem você, espero.'],
  ] },
  assunta: { fundo: 'campo', f: [['narra', 'Dezesseis de agosto. O calor sobe do tufo e ninguém quer ir embora.'], ['vanni', 'Vendi a casa e comprei um bárbero. Ou eu ganho, ou durmo na cocheira.'], ['capitano', 'Dois Palii no mesmo verão. Ninguém aqui viu isso. Quero ver.']] },
  venceu_assunta: { fundo: 'noite', f: [['vanni', '...Tem lugar nesta cocheira?'], ['nonna', 'Tem. Mas quem dorme aqui varre.'], ['narra', 'Naquele inverno, as crianças de Siena brincavam de Palio. Todas queriam ser você.'], ['narra', 'Fim. A praça continua aberta: corra, treine e defenda as suas cores.']] },
  grave: { fundo: 'noite', f: [['elia', 'Segure a lanterna. Isso. {n} vai ficar bom, mas o osso não esquece.'], ['elia', 'Outra queda assim e eu mesmo escondo a sela que ele não tem.']] },
  aposentou: { fundo: 'dia', f: [['elia', 'Acabou, menino. {n} não corre mais.'], ['nonna', 'Tem um pasto na Montagnola, com sombra e sem chicote. Ele fez por merecer.']] },
  nonna: { fundo: 'noite', f: [['nonna', 'Bolso vazio outra vez? Tome uns trocados. E tome também este conselho: pare de perder.']] },
};
