// Roteiro. Cada fala: [quem, texto]. {c} contrada, {r} rival, {n} nome do cavalo.
export const GENTE = { nonna: 'Nona Pina', elia: 'Mastro Elia', vanni: 'Vanni, o Ruivo', cardeal: 'Cardeal Chigi', capitano: 'O capitão da {c}', narra: '' };
export const CENAS = {
  abertura: { fundo: 'dia', f: [
    ['narra', 'Siena, 1687. As ferraduras dos cavalos do Palio saem da forja de Mastro Elia. O filho dele só pensa em correr.'],
    ['elia', 'Filho, desça desse cavalo e me passe o martelo.'],
    ['nonna', 'Deixe o menino sonhar, Elia! Feliz aniversário, meu amor. Dez scudi. Vá apostar no Palio.'],
  ] },
  ganhou1: { fundo: 'dia', f: [
    ['nonna', 'Setenta scudi! Eu disse que ele tinha olho para cavalo.'],
    ['elia', 'Sessenta compram um ronzino. Quatro pagam a inscrição. As ferraduras... essas eu dou.'],
  ] },
  comprou: { fundo: 'dia', f: [['elia', '{n}, então. Monte, filho. Uma volta no campo, e eu ensino o que sei.']] },
  treinou: { fundo: 'contado', f: [
    ['vanni', 'O filho do ferreiro virou corredor? Eu sou Vanni, o Ruivo. Volte para a bigorna, menino.'],
    ['elia', 'Sábado tem corrida aqui no contado. Responda a ele na pista.'],
  ] },
  contado: { fundo: 'contado', f: [['elia', 'Segure o galope e guarde o chicote para a reta. E não encoste em ninguém: cavalo que se esfrega em cavalo acaba no chão.']] },
  venceu_contado: { fundo: 'noite', f: [['nonna', 'A vizinha disse que gritaram seu nome em Asciano. Ela disse errado, mas gritaram.'], ['elia', 'Agora treine o cavalo e compre ferraduras decentes. Os vilarejos do sul têm bicho melhor.']] },
  asciano: { fundo: 'contado', f: [['vanni', 'Ora, o ferreirinho! Vim ver um amigo correr e encontro um comediante.'], ['vanni', 'Um conselho de graça: na curva, feche os olhos. Dói menos.'], ['elia', 'Um conselho melhor: solte o galope antes da curva e puxe a rédea para dentro.']] },
  venceu_asciano: { fundo: 'dia', f: [['narra', 'Uma carta chega com lacre vermelho. Cheira a incenso e a dinheiro.'], ['cardeal', '“Soube de um jovem fantino. Dou uma corrida entre os ciprestes da minha vila, em Cetinale. Venha me divertir.”'], ['elia', 'O cardeal Chigi! Se ele gostar de você, Siena inteira vai gostar.']] },
  cetinale: { fundo: 'villa', f: [['cardeal', 'Então é este. Mais magro do que eu esperava. O cavalo também.'], ['cardeal', 'Paguei a prata do prêmio, os músicos e o vinho. Só me falta uma surpresa.']] },
  provenzano: { fundo: 'campo', f: [
    ['narra', 'Dois de julho de 1687. O sino da Torre do Mangia toca sem parar. Depois, silêncio.'],
    ['capitano', 'Três voltas. Dez contradas. O segundo lugar é o primeiro dos que perdem.'],
    ['vanni', 'Você veio! Que bom. Eu queria alguém conhecido para ver de cima.'],
    ['elia', 'San Martino desce, o Casato sobe. Já vi muito fantino bom ficar no Casato. Não fique no Casato.'],
  ] },
  venceu_provenzano: { fundo: 'campo', f: [
    ['narra', 'O drappellone desce do palco dos juízes e some num mar de braços. É da {c}.'],
    ['nonna', 'E pensar que tudo começou com dez scudi de aniversário.'],
    ['vanni', 'Aproveite esta noite, ferreiro. Dizem que em agosto vão correr outra vez, pela Assunta. Eu estarei lá.'],
    ['elia', 'Ele nunca aprende. Nem você, espero.'],
  ] },
  assunta: { fundo: 'campo', f: [['narra', 'Dezesseis de agosto. O calor sobe do tufo e ninguém quer ir embora.'], ['vanni', 'Vendi a casa e comprei um bárbero. Ou eu ganho, ou durmo na cocheira.'], ['capitano', 'Dois Palii no mesmo verão. Ninguém aqui viu isso. Quero ver.']] },
  venceu_assunta: { fundo: 'noite', f: [['vanni', '...Tem lugar nesta cocheira?'], ['nonna', 'Tem. Mas quem dorme aqui varre.'], ['narra', 'Naquele inverno, as crianças de Siena brincavam de Palio. Todas queriam ser você.'], ['narra', 'Fim. A praça continua aberta: corra, treine e defenda as suas cores.']] },
  grave: { fundo: 'noite', f: [['elia', 'Segure a lanterna. Isso. {n} vai ficar bom, mas o osso não esquece.'], ['elia', 'Outra queda assim e eu mesmo escondo a sela que ele não tem.']] },
  aposentou: { fundo: 'dia', f: [['elia', 'Acabou, filho. {n} não corre mais.'], ['nonna', 'Tem um pasto na Montagnola, com sombra e sem chicote. Ele fez por merecer.']] },
  nonna: { fundo: 'noite', f: [['nonna', 'Bolso vazio outra vez? Tome uns trocados. E tome também este conselho: pare de perder.']] },
};
