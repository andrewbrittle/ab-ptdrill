// Português Drill - Portuguese: the reading passages, as data (25 Dec 2026).
//
// Andrew: "they always tend to feel like the same pattern, the same things
// over and over". The first passage (a day out, 11 Nov) is still built in
// reading.js; these are the others, each a different kind of piece. To add
// one, add an entry to PT_PASSAGES - no code needed.
//
// A PASSAGE
//   id      its name (so the same kind doesn't come up twice running)
//   who     'me' (I), 'other' (Rui, Ana...) or 'any' (either)
//   pick    the things that vary: name -> a pool from PT_POOLS, a list of its
//           own, or { clock: [hours], min: [minutes] } for a time of day
//   lines   [Portuguese, English, facts?] - or { any: [...] } to use just one
//           of several lines, or { maybe: line } to use it half the time
//   facts   what can be asked about, beside the line that says it:
//           [English, name] - the false version swaps that thing for another
//           from the same pool; [English, English] - the false one written out
//
// IN THE PORTUGUESE
//   {name}        one of the things picked
//   {ir:pret}     a verb, for whoever it's about (pres, pret, imp, fut, prog);
//                 {levantar-se:pret} reflexive; {ir:pret:4} for a set person
//   {who}         the person's name, nothing for eu
//   {~cansado}    an adjective that agrees with them
//   {minha}       "minha " when it's me, nothing for someone else (a {minha}irmã)
//   {meu}, {meus}, {minhas}   the same
//   {lhe}         me, or lhe for someone else (dói-me, dói-lhe)
//   {~dream}      one of the things picked, agreeing with the person
// A capital first letter ({Ir:pret}, {He}) gives a capital. A fact whose false
// version is '!' is only ever asked as a false one.
// IN THE ENGLISH
//   {name}, {who}, {he} (I / he / she), {his} (my / his / her), {him},
//   {is} (am / is), {live|lives} (I live / she lives)
// A list entry can hold these too: ['{ver:pret} um filme', 'watched a film'].

const PT_POOLS = {
  weekday: [['Na segunda-feira', 'On Monday'], ['Na terça-feira', 'On Tuesday'], ['Na quarta-feira', 'On Wednesday'], ['Na quinta-feira', 'On Thursday']],
  weekend: [['No sábado passado', 'Last Saturday'], ['No domingo passado', 'Last Sunday'], ['No fim de semana passado', 'Last weekend']],
  local: [['de metro', 'on the metro'], ['de autocarro', 'by bus'], ['a pé', 'on foot'], ['de bicicleta', 'by bike'], ['de carro', 'by car'], ['de mota', 'by motorbike']],
  trip: [['de comboio', 'by train'], ['de carro', 'by car'], ['de autocarro', 'by bus']],
  city: [['Coimbra', 'Coimbra', { em: ['em Coimbra', 'in Coimbra'], a: ['a Coimbra', 'to Coimbra'] }], ['Braga', 'Braga', { em: ['em Braga', 'in Braga'], a: ['a Braga', 'to Braga'] }], ['Sintra', 'Sintra', { em: ['em Sintra', 'in Sintra'], a: ['a Sintra', 'to Sintra'] }],
    ['o Porto', 'Porto', { em: ['no Porto', 'in Porto'], a: ['ao Porto', 'to Porto'] }], ['Lisboa', 'Lisbon', { em: ['em Lisboa', 'in Lisbon'], a: ['a Lisboa', 'to Lisbon'] }], ['Évora', 'Évora', { em: ['em Évora', 'in Évora'], a: ['a Évora', 'to Évora'] }]],
  abroad: [['à Tailândia', 'to Thailand'], ['ao Egito', 'to Egypt'], ['a Quioto', 'to Kyoto'], ['a Nova Iorque', 'to New York'], ['à Suíça', 'to Switzerland'], ['ao Canadá', 'to Canada'], ['a Paris', 'to Paris']],
  comp: [['com uma amiga', 'with a friend'], ['com a {minha}irmã', 'with {his} sister'], ['com o {meu}irmão', 'with {his} brother'], ['com uns colegas', 'with some colleagues'], ['com os {meus}pais', 'with {his} parents']],
  lunch: [['uma sopa e uma sandes', 'a soup and a sandwich'], ['uma omelete com salada', 'an omelette with salad'], ['massa com camarão', 'pasta with prawns'], ['caril de frango', 'chicken curry'], ['um hambúrguer', 'a hamburger'], ['bacalhau com batatas', 'salt cod with potatoes'], ['um iogurte e uma banana', 'a yoghurt and a banana']],
  dinner: [['arroz de marisco', 'seafood rice'], ['polvo grelhado', 'grilled octopus'], ['uma pizza', 'a pizza'], ['sushi', 'sushi'], ['um bife com batatas fritas', 'steak and chips'], ['lulas grelhadas', 'grilled squid'], ['uma francesinha', 'a francesinha']],
  work: [['{escrever:pret} um relatório', 'wrote a report'], ['{responder:pret} a muitos emails', 'answered a lot of emails'], ['{ter:pret} uma reunião', 'had a meeting'], ['{telefonar:pret} a uns clientes', 'phoned some clients'], ['{traduzir:pret} umas cartas', 'translated some letters'], ['{fazer:pret} uma entrevista', 'did an interview'], ['{ler:pret} um questionário', 'read a questionnaire']],
  evening: [['{ver:pret} um filme de terror', 'watched a horror film'], ['{ver:pret} uma série', 'watched a series'], ['{jogar:pret} às cartas', 'played cards'], ['{ler:pret} uma revista', 'read a magazine'], ['{ouvir:pret} música', 'listened to music'], ['{tocar:pret} piano', 'played the piano'], ['{tomar:pret} um banho', 'had a bath']],
  chores: [['{limpar:pret} a cozinha', 'cleaned the kitchen'], ['{lavar:pret} a roupa', 'washed the clothes'], ['{fazer:pret} um bolo de morango', 'made a strawberry cake'], ['{fazer:pret} uma sopa', 'made a soup'], ['{ver:pret} um filme romântico', 'watched a romantic film'], ['{telefonar:pret} a uma amiga', 'phoned a friend'], ['{estudar:pret} português', 'studied Portuguese'], ['{fazer:pret} bricolage', 'did some DIY']],
  gift: [['um cinto', 'a belt', { c: ['doze', 'twelve'] }], ['um chapéu', 'a hat', { c: ['dezoito', 'eighteen'] }], ['uma caneca', 'a mug', { c: ['oito', 'eight'] }], ['um livro', 'a book', { c: ['quinze', 'fifteen'] }], ['uma planta', 'a plant', { c: ['dez', 'ten'] }], ['um porta-chaves', 'a keyring', { c: ['cinco', 'five'] }], ['um pijama', 'some pyjamas', { c: ['vinte e cinco', 'twenty-five'] }], ['uma agenda', 'a diary', { c: ['nove', 'nine'] }]],
  relative: [['da {minha}mãe', "{his} mother's", { a: ['a {minha}mãe', '{his} mother'], she: 'she' }], ['do {meu}pai', "{his} father's", { a: ['o {meu}pai', '{his} father'], she: 'he' }], ['da {minha}irmã', "{his} sister's", { a: ['a {minha}irmã', '{his} sister'], she: 'she' }], ['do {meu}primo', "{his} cousin's", { a: ['o {meu}primo', '{his} cousin'], she: 'he' }]],
  animal: [['os elefantes', 'the elephants'], ['os leões', 'the lions'], ['os macacos', 'the monkeys'], ['as girafas', 'the giraffes'], ['os pandas', 'the pandas'], ['os tigres', 'the tigers'], ['os ursos', 'the bears'], ['as cobras', 'the snakes']],
  pet: [['um gato preto', 'a black cat'], ['um cão castanho', 'a brown dog'], ['um coelho branco', 'a white rabbit'], ['dois pássaros amarelos', 'two yellow birds'], ['um hamster', 'a hamster'], ['um cavalo', 'a horse']],
  hobby: [['ciclismo', 'cycling'], ['jardinagem', 'gardening'], ['ténis', 'tennis'], ['ópera', 'opera'], ['fado', 'fado'], ['campismo', 'camping'], ['filmes de fantasia', 'fantasy films'], ['karaoke', 'karaoke'], ['cozinhar', 'cooking'], ['pesca', 'fishing']],
  sight: [['um templo antigo', 'an ancient temple'], ['o museu de arte', 'the art museum'], ['o castelo', 'the castle'], ['a sé', 'the cathedral'], ['o mercado', 'the market'], ['o planetário', 'the planetarium']],
  weather: [['estava sol', 'it was sunny'], ['estava muito calor', 'it was very hot'], ['estava frio', 'it was cold'], ['estava muito vento', 'it was very windy']],
};

const PT_PASSAGES = [
  // A day at work.
  { id: 'work', who: 'any',
    pick: { day: 'weekday', h: { clock: [6, 7, 8], min: [0, 30] }, how: 'local', a: 'work', b: 'work', where: [['na cantina', 'in the canteen'], ['num café', 'in a café'], ['no jardim', 'in the park'], ['no escritório', 'at the office']], comp: 'comp', food: 'lunch', end: { clock: [17, 18, 19], min: [0, 30] }, eve: 'evening' },
    lines: [
      ['{day} {who}{levantar-se:pret} {h} e {ir:pret} para o trabalho {how}.', '{day} {who} got up at {h} and went to work {how}.', [['{He} got up at {h}.', 'h'], ['{He} went to work {how}.', 'how']]],
      { any: [['De manhã {a} e à tarde {b}.', 'In the morning {he} {a} and in the afternoon {he} {b}.', [['{He} {a} in the morning.', '{He} {b} in the morning.']]],
        ['Primeiro {a}. Depois {b}.', 'First {he} {a}. Then {he} {b}.', [['{He} {a} first.', '{He} {b} first.']]]] },
      { any: [['À hora de almoço {comer:pret} {food} {where}.', 'At lunchtime {he} ate {food} {where}.', [['{He} had lunch {where}.', 'where'], ['For lunch, {he} ate {food}.', 'food']]],
        ['Não {ter:pret} muito tempo: {comer:pret} {food} à secretária.', "{He} didn't have much time: {he} ate {food} at the desk.", [['For lunch, {he} ate {food}.', 'food'], ['{He} had lunch at the desk.', '{He} had lunch in the canteen.']]]] },
      { maybe: ['O dia foi comprido e {ficar:pret} {~cansado}.', 'It was a long day and {he} got tired.', [['The day was long.', 'The day was short.']]] },
      ['{Sair:pret} do escritório {end} e à noite {eve}.', '{He} left the office at {end} and in the evening {he} {eve}.', [['{He} left the office at {end}.', 'end'], ['In the evening, {he} {eve}.', 'eve']]],
    ] },
  // Shopping for a present.
  { id: 'shopping', who: 'any',
    pick: { rel: 'relative', day: [['Amanhã', 'Tomorrow'], ['No sábado', 'Saturday'], ['No domingo', 'Sunday']], where: [['ao centro comercial', 'to the shopping centre'], ['aos grandes armazéns', 'to the department store'], ['ao mercado', 'to the market'], ['à Baixa', 'to the town centre']], dear: [['um vestido', 'a dress', { c: ['noventa', 'ninety'] }], ['uma máquina fotográfica', 'a camera', { c: ['trezentos', 'three hundred'] }], ['um casaco', 'a coat', { c: ['cento e vinte', 'a hundred and twenty'] }], ['um quadro', 'a picture', { c: ['oitenta', 'eighty'] }]], gift: 'gift', pay: [['com cartão', 'by card'], ['em dinheiro', 'in cash']], treat: [['um café gelado', 'an iced coffee'], ['um pastel de nata', 'a custard tart'], ['um gelado', 'an ice cream'], ['um donut', 'a doughnut']] },
    lines: [
      ['{day} é o aniversário {rel}, por isso hoje {who}{ir:pret} {where}.', "{day} is {rel} birthday, so today {who} went {where}.", [["It's {rel} birthday.", 'rel'], ['{He} went {where}.', 'where']]],
      ['Primeiro {ver:pret} {dear} de que {gostar:pret} muito, mas custava {dear.c} euros.', 'First {he} saw {dear} {he} really liked, but it cost {dear.c} euros.', [['{He} saw {dear} {he} really liked.', 'dear'], ['{He} bought {dear}.', '!']]],
      { any: [['Era muito caro! Então {comprar:pret} {gift}, que só custou {gift.c} euros.', 'It was very expensive! So {he} bought {gift}, which only cost {gift.c} euros.', [['{He} bought {gift}.', 'gift'], ['The present cost {gift.c} euros.', 'The present cost {dear.c} euros.']]],
        ['Era demasiado. No fim, {comprar:pret} {gift} por {gift.c} euros.', 'It was too much. In the end, {he} bought {gift} for {gift.c} euros.', [['{He} bought {gift}.', 'gift'], ['The present cost {gift.c} euros.', 'The present cost {dear.c} euros.']]]] },
      ['{Pagar:pret} {pay} e a empregada foi muito simpática.', '{He} paid {pay} and the shop assistant was very friendly.', [['{He} paid {pay}.', 'pay']]],
      { maybe: ['Antes de voltar para casa, {pedir:pret} {treat} num café.', 'Before going home, {he} ordered {treat} in a café.', [['{He} ordered {treat}.', 'treat']]] },
    ] },
  // A weekend away.
  { id: 'weekend', who: 'any',
    pick: { city: 'city', how: 'trip', comp: 'comp', hotel: [['pequeno mas confortável', 'small but comfortable'], ['velho e barulhento', 'old and noisy'], ['novo e muito limpo', 'new and very clean'], ['caro, mas muito bonito', 'expensive, but very beautiful']], s1: 'sight', s2: 'sight', food: 'dinner', weather: 'weather', back: [['no domingo à tarde', 'on Sunday afternoon'], ['no domingo à noite', 'on Sunday evening'], ['na segunda-feira de manhã', 'on Monday morning']] },
    lines: [
      ['Na sexta-feira à noite {who}{ir:pret} {city.a} {how}, {comp}.', 'On Friday evening {who} went {city.a} {how}, {comp}.', [['{He} went {city.a}.', 'city'], ['{He} travelled {how}.', 'how']]],
      ['O hotel era {hotel}.', 'The hotel was {hotel}.', [['The hotel was {hotel}.', 'hotel']]],
      { any: [['No sábado {weather}. De manhã {visitar:pret} {s1} e depois {s2}.', 'On Saturday {weather}. In the morning {he} visited {s1} and then {s2}.', [['On Saturday {weather}.', 'weather'], ['{He} visited {s1} first.', '{He} visited {s2} first.']]],
        ['No sábado {querer:imp} visitar {s1}, mas estava fechado, por isso {ver:pret} {s2}.', 'On Saturday {he} wanted to visit {s1}, but it was closed, so {he} saw {s2}.', [['{He} saw {s2}.', '{He} saw {s1}.']]]] },
      ['À noite {jantar:pret} num restaurante típico e {comer:pret} {food}.', 'In the evening {he} had dinner in a traditional restaurant and ate {food}.', [['{He} ate {food}.', 'food']]],
      ['{Voltar:pret} {back} com muitas fotografias.', '{He} came back {back} with a lot of photos.', [['{He} came back {back}.', 'back']]],
    ] },
  // A birthday party.
  { id: 'party', who: 'me',
    pick: { day: 'weekend', rel: 'relative', where: [['em casa', 'at home'], ['num restaurante', 'in a restaurant'], ['na praia', 'on the beach'], ['num bar', 'in a bar']], n: [['dez', 'ten'], ['quinze', 'fifteen'], ['vinte', 'twenty'], ['trinta', 'thirty']], gift: 'gift', cake: [['de chocolate', 'a chocolate'], ['de morango', 'a strawberry'], ['de laranja', 'an orange']], act: [['Toda a gente dançou', 'Everybody danced'], ['Toda a gente cantou karaoke', 'Everybody sang karaoke'], ['As crianças jogaram futebol', 'The children played football'], ['Os avós jogaram às cartas', 'The grandparents played cards']], end: { clock: [22, 23, 0], min: [0, 30] } },
    lines: [
      ['{day} foi o aniversário {rel}. A festa foi {where} e estavam lá {n} pessoas.', "{day} was {rel} birthday. The party was {where} and there were {n} people there.", [['The party was {where}.', 'where'], ['There were {n} people.', 'n']]],
      { any: [['{who}{oferecer:pret} {gift} e {rel.a} gostou muito.', '{who} gave {gift} and {rel.a} really liked it.', [['The present was {gift}.', 'gift']]],
        ['A prenda? {who}{Comprar:pret} {gift}.', 'The present? {who} bought {gift}.', [['The present was {gift}.', 'gift']]]] },
      ['Havia sandes, croquetes e um bolo {cake}.', 'There were sandwiches, croquettes and {cake} cake.', [['There was {cake} cake.', 'cake']]],
      { any: [['{act} e a música era ótima.', '{act} and the music was great.', [['{act}.', 'act']]], ['{act}. Os vizinhos não gostaram do barulho!', '{act}. The neighbours didn\'t like the noise!', [['{act}.', 'act'], ["The neighbours didn't like the noise.", 'The neighbours came to the party.']]]] },
      ['A festa acabou {end}.', 'The party finished at {end}.', [['The party finished at {end}.', 'end']]],
    ] },
  // A rainy day at home.
  { id: 'rain', who: 'any',
    pick: { plan: [['ir à praia', 'go to the beach'], ['jogar ténis', 'play tennis'], ['fazer um piquenique', 'have a picnic'], ['ir ao jardim zoológico', 'go to the zoo']], a: 'chores', b: 'chores', food: [['panquecas', 'pancakes'], ['cereais', 'cereal'], ['uma torrada', 'toast'], ['um iogurte', 'a yoghurt']], bed: { clock: [21, 22, 23], min: [0, 30] } },
    lines: [
      ['{who}{querer:imp} {plan} hoje, mas {acordar:pret} e estava a chover.', '{who} wanted to {plan} today, but woke up and it was raining.', [['{He} wanted to {plan}.', 'plan'], ['It was raining.', 'It was sunny.']]],
      ['{Ficar:pret} em casa e {comer:pret} {food} ao pequeno-almoço.', '{He} stayed at home and ate {food} for breakfast.', [['{He} had {food} for breakfast.', 'food']]],
      { any: [['Depois {a} e {b}.', 'Then {he} {a} and {b}.', [['{He} {a}.', 'a'], ['{He} {b}.', 'b']]], ['De manhã {a}. À tarde, no sofá, {estar:imp} {~aborrecido} e {b}.', 'In the morning {he} {a}. In the afternoon {he} was bored and {b}.', [['{He} {a} in the morning.', 'a'], ['{He} was bored in the afternoon.', '{He} was busy in the afternoon.']]]] },
      { maybe: ['Às cinco parou de chover, mas já era tarde.', 'At five it stopped raining, but it was already late.', [['It stopped raining at five.', 'It rained all day.']]] },
      ['{Deitar-se:pret} {bed}. Amanhã {querer:pres} {plan}!', '{He} went to bed at {bed}. Tomorrow {he} {want|wants} to {plan}!', [['{He} went to bed at {bed}.', 'bed']]],
    ] },
  // Someone you know: a portrait, in the present.
  { id: 'portrait', who: 'other',
    pick: { city: 'city', age: [['vinte e oito', '28'], ['trinta e cinco', '35'], ['quarenta e dois', '42'], ['cinquenta', '50']], job: '@jobs', pet: 'pet', like: 'hobby', dislike: 'hobby', hair: [['curto e preto', 'short black'], ['comprido e castanho', 'long brown'], ['curto e branco', 'short white']], wknd: [['{ir:pres} à piscina', 'goes to the swimming pool'], ['{fazer:pres} um churrasco com os amigos', 'has a barbecue with friends'], ['{visitar:pres} os pais', 'visits {his} parents'], ['{ir:pres} à discoteca', 'goes to the nightclub'], ['{fazer:pres} caminhadas na montanha', 'goes hiking in the mountains']], dream: 'abroad' },
    lines: [
      ['{who}{ter:pres} {age} anos e {morar:pres} {city.em}.', '{who} is {age} and lives {city.em}.', [['{He} is {age}.', 'age'], ['{He} lives {city.em}.', 'city']]],
      ['{Ser:pres} {job} e {ter:pres} o cabelo {hair}.', '{He} is {job} and has {hair} hair.', [['{He} is {job}.', 'job'], ['{He} has {hair} hair.', 'hair']]],
      ['Em casa {ter:pres} {pet}.', 'At home {he} has {pet}.', [['{He} has {pet}.', 'pet']]],
      { any: [['{Gostar:pres} muito de {like}, mas não {gostar:pres} nada de {dislike}.', '{He} really likes {like}, but doesn\'t like {dislike} at all.', [['{He} likes {like}.', '{He} likes {dislike}.']]], ['Ao fim de semana {wknd}.', 'At weekends {he} {wknd}.', [['At weekends {he} {wknd}.', 'wknd']]]] },
      { maybe: ['Para o ano {querer:pres} ir {dream}.', 'Next year {he} wants to go {dream}.', [['{He} wants to go {dream}.', 'dream']]] },
    ] },
  // Plans: the future with ir.
  { id: 'plans', who: 'any',
    pick: { city: 'city', how: 'trip', h: { clock: [7, 8, 9], min: [0, 30] }, comp: 'comp', s1: 'sight', food: 'dinner', pack: [['um casaco', 'a coat'], ['uma máquina fotográfica', 'a camera'], ['um guarda-chuva', 'an umbrella'], ['um chapéu', 'a hat']], nights: [['duas noites', 'two nights'], ['três noites', 'three nights'], ['uma semana', 'a week']] },
    lines: [
      ['Na próxima semana {who}{ir:pres} {city.a} {comp}. {Ir:pres} ficar {nights}.', 'Next week {who} {is} going {city.a} {comp}. {He} {is} going to stay {nights}.', [['{He} {is} going {city.a}.', 'city'], ['{He} {is} going to stay {nights}.', 'nights']]],
      ['{Ter:pres} de acordar cedo, porque {ir:pres} {how} {h}.', '{He} {have|has} to wake up early, because {he} {is} going {how} at {h}.', [['{He} {is} travelling {how}.', 'how'], ['{He} {is} leaving at {h}.', 'h']]],
      { any: [['Já {reservar:pret} o hotel, mas ainda não {fazer:pret} a mala.', "{He} {have|has} already booked the hotel, but {he} {haven't|hasn't} packed yet.", [["{He} {haven't|hasn't} packed yet.", '{He} {have|has} already packed.']]], ['A previsão do tempo não é boa, por isso {ir:pres} levar {pack}.', "The weather forecast isn't good, so {he} {is} going to take {pack}.", [['{He} {is} going to take {pack}.', 'pack'], ["The forecast isn't good.", 'The forecast is good.']]]] },
      ['{Querer:pres} visitar {s1} e comer {food}.', '{He} {want|wants} to visit {s1} and eat {food}.', [['{He} {want|wants} to visit {s1}.', 's1'], ['{He} {want|wants} to eat {food}.', 'food']]],
    ] },
  // A day at the zoo.
  { id: 'zoo', who: 'any',
    pick: { day: 'weekend', comp: [['com os sobrinhos', 'with {his} nephews'], ['com uma amiga', 'with a friend'], ['com os filhos de uma amiga', "with a friend's children"]], how: 'local', a: 'animal', b: 'animal', c: 'animal', price: [['doze', 'twelve'], ['quinze', 'fifteen'], ['vinte', 'twenty']], food: [['um gelado', 'an ice cream'], ['uma sandes de fiambre', 'a ham sandwich'], ['batatas fritas de pacote', 'crisps'], ['uvas', 'grapes']], toy: [['um ursinho de peluche', 'a teddy bear'], ['um porta-chaves', 'a keyring'], ['uma t-shirt', 'a T-shirt'], ['uns autocolantes', 'some stickers']] },
    lines: [
      ['{day} {who}{ir:pret} ao jardim zoológico {how}, {comp}.', '{day} {who} went to the zoo {how}, {comp}.', [['{He} went {how}.', 'how']]],
      ['Os bilhetes custaram {price} euros.', 'The tickets cost {price} euros.', [['The tickets cost {price} euros.', 'price']]],
      ['Primeiro {ver:pret} {a} e depois {b}.', 'First {he} saw {a} and then {b}.', [['{He} saw {a} first.', '{He} saw {b} first.'], ['{He} saw {b}.', 'b']]],
      { any: [['{Querer:imp} ver {c}, mas estavam a dormir.', '{He} wanted to see {c}, but they were asleep.', [['{C} were asleep.', 'c']]], ['{Ter:pret} medo quando {ver:pret} {c}!', '{He} was scared when {he} saw {c}!', [['{He} was scared of {c}.', 'c']]]] },
      { any: [['Ao almoço {comer:pret} {food} num banco do jardim.', 'For lunch {he} ate {food} on a bench in the park.', [['{He} ate {food}.', 'food']]], ['Na loja {comprar:pret} {toy}.', 'In the shop {he} bought {toy}.', [['{He} bought {toy}.', 'toy']]]] },
    ] },
  // Not feeling well.
  { id: 'ill', who: 'any',
    pick: { ache: [['a cabeça', 'head'], ['a garganta', 'throat'], ['a barriga', 'stomach']], since: [['desde ontem', 'since yesterday'], ['desde sábado', 'since Saturday'], ['há três dias', 'for three days']], doc: { clock: [9, 10, 11, 15], min: [0, 30] }, drink: [['uma tisana', 'a herbal tea'], ['um chá verde', 'a green tea'], ['uma sopa', 'a soup'], ['um sumo de laranja', 'an orange juice']], days: [['dois dias', 'two days'], ['três dias', 'three days'], ['uma semana', 'a week']], miss: [['a um concerto', 'go to a concert'], ['à piscina', 'go to the swimming pool'], ['jogar golfe', 'play golf'], ['fazer uma apresentação', 'do a presentation']] },
    lines: [
      ['{who}{estar:pres} doente {since}.', '{who} {have|has} been ill {since}.', [['{He} {have|has} been ill {since}.', 'since']]],
      ['{Ter:pres} febre e dores: dói-{lhe} {ache}.', '{He} {have|has} a temperature and pain: {his} {ache} hurts.', [['{His} {ache} hurts.', 'ache']]],
      ['Hoje {ir:pret} ao médico {doc}. Ele disse para ficar em casa {days}.', 'Today {he} went to the doctor at {doc}. He said to stay at home for {days}.', [['{He} went to the doctor at {doc}.', 'doc'], ['{He} {have|has} to stay at home for {days}.', 'days']]],
      { any: [['{Estar:pres} no sofá com um cobertor e {drink}.', '{He} {is} on the sofa with a blanket and {drink}.', [['{He} {have|has} {drink}.', 'drink'], ['{He} {is} on the sofa.', '{He} {is} at the office.']]], ['Que pena! Amanhã {ir:imp} {miss}.', "What a shame! Tomorrow {he} was going to {miss}.", [['{He} was going to {miss} tomorrow.', 'miss']]]] },
    ] },
  // As a child: the imperfect.
  { id: 'childhood', who: 'any',
    pick: { place: [['no campo', 'in the countryside'], ['em Lisboa', 'in Lisbon'], ['perto da praia', 'near the beach'], ['numa cidade pequena', 'in a small town']], pet: 'pet', play: [['{jogar:imp} futebol na rua', 'played football in the street'], ['{brincar:imp} com bonecas', 'played with dolls'], ['{ler:imp} histórias de dragões', 'read stories about dragons'], ['{andar:imp} de bicicleta', 'rode a bike'], ['{apanhar:imp} fruta', 'picked fruit']], fear: [['cobras', 'snakes'], ['lobos', 'wolves'], ['ratos', 'mice'], ['cavalos', 'horses']], dream: [['músico', 'a musician'], ['professor', 'a teacher'], ['médico', 'a doctor'], ['pintor', 'a painter']], no: [['legumes', 'vegetables'], ['peixe', 'fish'], ['iogurte', 'yoghurt'], ['sopa', 'soup']] },
    lines: [
      ['Quando era criança, {who}{morar:imp} {place} e {ter:imp} {pet}.', 'As a child, {who} lived {place} and had {pet}.', [['{He} lived {place}.', 'place'], ['{He} had {pet}.', 'pet']]],
      ['Depois da escola {play} com os amigos.', 'After school {he} {play} with {his} friends.', [['After school {he} {play}.', 'play']]],
      { any: [['{Ter:imp} medo de {fear} e não {comer:imp} {no}.', '{He} was scared of {fear} and didn\'t eat {no}.', [['{He} was scared of {fear}.', 'fear'], ["{He} didn't eat {no}.", 'no']]], ['Aos domingos {visitar:imp} os avós e a avó {fazer:imp:2} sempre um bolo.', 'On Sundays {he} visited {his} grandparents and grandma always made a cake.', [['{He} visited {his} grandparents on Sundays.', '{He} visited {his} grandparents on Fridays.']]]] },
      ['{Querer:imp} ser {~dream}. Agora {trabalhar:pres} num banco!', '{He} wanted to be {dream}. Now {he} {work|works} in a bank!', [['{He} wanted to be {dream}.', 'dream'], ['{He} {work|works} in a bank now.', '{He} {work|works} in a school now.']]],
    ] },
  // A postcard: the present, written from where you are.
  { id: 'postcard', who: 'me',
    pick: { to: [['Olá, Ana', 'Hi Ana'], ['Olá, João', 'Hi João'], ['Querida Inês', 'Dear Inês'], ['Querido Pedro', 'Dear Pedro']], city: 'city', room: [['para o mar', 'of the sea'], ['para o rio', 'of the river'], ['para o jardim', 'of the park'], ['para o castelo', 'of the castle']], now: [['numa esplanada', 'on a terrace'], ['na praia', 'on the beach'], ['no comboio', 'on the train'], ['num café', 'in a café']], food: 'dinner', did: 'sight', next: 'sight', back: [['na terça-feira', 'on Tuesday'], ['na quinta-feira', 'on Thursday'], ['no sábado', 'on Saturday']] },
    lines: [
      ['{to}! Tudo bem? Estou {city.em} e estou a escrever {now}.', "{to}! How are you? I'm {city.em} and I'm writing {now}.", [["I'm {city.em}.", 'city'], ["I'm writing {now}.", 'now']]],
      ['O meu quarto é pequeno, mas tem vista {room}.', 'My room is small, but it has a view {room}.', [['My room has a view {room}.', 'room'], ['My room is small.', 'My room is big.']]],
      ['Ontem comi {food} e visitei {did}. Amanhã vou ver {next}.', "Yesterday I ate {food} and visited {did}. Tomorrow I'm going to see {next}.", [['Yesterday I ate {food}.', 'food'], ["I'm going to see {next} tomorrow.", "I'm going to see {did} tomorrow."]]],
      { any: [['As pessoas são simpáticas, mas falam muito depressa!', 'The people are friendly, but they speak very fast!', [['The people speak fast.', 'The people speak slowly.']]], ['Está muito calor e bebo muita água.', "It's very hot and I drink a lot of water.", [["It's hot.", "It's cold."]]], ['Tenho saudades tuas!', 'I miss you!', []]] },
      ['Volto {back}. Beijinhos!', "I'm coming back {back}. Love!", [["I'm coming back {back}.", 'back']]],
    ] },
  // An evening that went wrong.
  { id: 'evening', who: 'any',
    pick: { show: [['a um concerto de rock', 'to a rock concert'], ['à ópera', 'to the opera'], ['ao teatro', 'to the theatre'], ['ao cinema', 'to the cinema'], ['a um desfile de moda', 'to a fashion show']], comp: 'comp', start: { clock: [20, 21], min: [0, 30] }, bad: [['{perder:pret} o autocarro', 'missed the bus'], ['{esquecer-se:pret} dos bilhetes', 'forgot the tickets'], ['{apanhar:pret} o metro errado', 'took the wrong metro'], ['{perder:pret} o telemóvel no táxi', 'lost {his} phone in the taxi']], late: [['vinte minutos', 'twenty minutes'], ['meia hora', 'half an hour'], ['uma hora', 'an hour']], seat: [['de pé', 'standing up'], ['atrás de um homem muito alto', 'behind a very tall man'], ['ao lado da porta', 'next to the door']], food: 'dinner' },
    lines: [
      ['Ontem à noite {who}{ir:pret} {show} {comp}.', 'Last night {who} went {show} {comp}.', [['{He} went {show}.', 'show']]],
      ['Começava {start}, mas {bad} e {chegar:pret} com {late} de atraso.', 'It started at {start}, but {he} {bad} and arrived {late} late.', [['It started at {start}.', 'start'], ['{He} {bad}.', 'bad'], ['{He} was {late} late.', 'late']]],
      ['{Ficar:pret} {seat} e não {ver:pret} quase nada.', '{He} ended up {seat} and saw almost nothing.', [['{He} was {seat}.', 'seat'], ['{He} saw almost nothing.', '{He} saw everything very well.']]],
      { any: [['Depois {comer:pret} {food} e {rir:pret} muito.', 'Afterwards {he} ate {food} and laughed a lot.', [['Afterwards {he} ate {food}.', 'food']]], ['No fim, a noite foi divertida: {comer:pret} {food} às onze.', 'In the end, it was a fun evening: {he} ate {food} at eleven.', [['{He} ate {food}.', 'food'], ['The evening was fun in the end.', 'The evening was boring in the end.']]]] },
    ] },
];
