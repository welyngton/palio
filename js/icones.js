// Ícones em pixel art 12x12. o contorno, y ouro, w creme, r rubro, b couro, g verde, s aço
const C = { o: '#1d0f1c', y: '#ffcb4d', w: '#fff0d0', r: '#d63a42', b: '#a8683a', g: '#4fae54', s: '#b9c4d4', d: '#6b3a22' };
const I = {
  correr: '.oo......... .oyooooooo.. .oyrrwwrrro. .oyrrwwrrro. .oywwrrwwwo. .oywwrrwwo.. .oyrrwwrrwo. .oyrrwwrrwo. .oyoooooooo. .oyo........ .oyo........ .ooo........',
  apostar: '....oooo.... ..ooyyyyoo.. .oyyyyyyyyo. .oywwbbyyyo. oyywbyybyyyo oyyybyyyyyyo oyyyybbyyyyo oyyyyyybyyyo .oybyybyyyo. .oyyybbyyyo. ..ooyyyyoo.. ....oooo....',
  mercado: '....oo...... ...obbo.o... ..obbbbobo.. ..obwbbbdo.. .obobbbbdo.. .obbbbbbbdo. obbbbbbbbdo. owbobbbbbdo. obbo.obbbbdo .oo.obbbbbdo ...obbbbbbdo ...ooooooooo',
  estabulo: '.....oo..... ....orro.... ...orrrro... ..orrrrrro.. .orrrrrrrro. orrrroorrrro oooobbbboooo .obboddobbo. .obodddddbo. .obodddddbo. .obodddddbo. .oooooooooo.',
  loja: '..oo....oo.. .osso..osso. ossso..ossso osoo....ooso osso....osso ossso..ossso osoo....ooso osso....osso .ossooooosso .osssososso. ..osssssso.. ....oooo....',
  ajuda: '.ooooooooo.. ooyywwwwwwo. oyoywoooowo. .oowwwwwwwo. ..owwooowwo. ..owwwwwwwo. ..owwooowwo. ..owwwwwwwo. ..owwoowwwoo ..owwwwwwoyo ...oyyyyyyyo ....ooooooo.',
  som: '......oo.... .....obo.... .....obo.... .....oboo... ...oobobo... ..obbbbbbo.. .obbboobbbo. .obboddobbo. .obbboobbbo. .obbbddbbbo. ..obbbbbbo.. ...oooooo...',
  galope: '..oo....oo.. .odoo..oodo. .oddo..oddo. oddo....oddo odoo....oodo oddo....oddo oddo....oddo odoo....oodo .oddo..oddo. .odddooddo.. ..odddddoo.. ....oooo....',
  chicote: '......ooo... ....oowwwo.. ...owwoowwo. ..owoo..owo. ..owo...owo. .owo....owo. .owo...owo.. ..o..oowo... ....owwo.... ...oyo...... ..oyyo...... .oyyo.......',
};
export function icone(n, cv = document.createElement('canvas')) { cv.width = cv.height = 12; const g = cv.getContext('2d'); I[n].split(' ').forEach((l, y) => [...l].forEach((c, x) => { if (C[c]) { g.fillStyle = C[c]; g.fillRect(x, y, 1, 1); } })); return cv; }
const u = {}; export const iconeImg = n => `<img src="${u[n] ||= icone(n).toDataURL()}" alt="">`;
