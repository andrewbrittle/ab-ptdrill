// Português Drill - word pictures (9 Dec 2026). The shared pictures
// (pictures/<category>/<concept>.webp, see pictures/README.md) that the
// Portuguese words use; the drills themselves are the core's
// (core/pictures.js): See it, say it; Hear it, pick the picture; See it,
// pick the word; and the picture after an answer.
//
// Each word: "the Portuguese as in vocab.js": "category/concept", or two
// pictures (one is picked at random). A word with the same Portuguese and a
// different meaning would be keyed "pt|en". publish.sh copies only the
// pictures named here.
//
// Matched 8 Dec 2026 from the Japanese words' pictures by meaning, every
// pair checked by eye, and approved by Andrew as a set ("pretty close").
// Words that share a picture (andar, caminhar, a pé...) are left as they are
// for now. Six Portuguese pictures drawn 8 Dec (prompts/portugal.txt) replaced
// the Japanese-looking breakfast, lunch, dinner, money (Gemini's euros) and
// train, and gave a laranja the fruit its own (it had the colour's T-shirt).
const PT_WORD_PICTURES = {
  // verbs
  "ir": "verbs/go",
  "vir": "verbs/come",
  "ver": "verbs/watch", // shows watching TV - fine for "see"?
  "dar": "verbs/give",
  "comer": "verbs/eat",
  "beber": "verbs/drink",
  "dormir": "verbs/sleep",
  "trabalhar": "verbs/work",
  "morar": "verbs/live",
  "gostar de": "adjectives/like",
  "adorar": "adjectives/love",
  "detestar": "adjectives/hate",
  "comprar": "verbs/buy",
  "fechar": "verbs/close-window",
  "entrar": "verbs/enter",
  "perceber": "verbs/understand",
  "ouvir": "verbs/listen",
  "ler": "verbs/read",
  "escrever": "verbs/write",
  "aprender": "verbs/learn",
  "ajudar": "verbs/help",
  "andar": "leisure/walk", // same walk picture as caminhar and a pé
  "conduzir": "verbs/drive",
  "acabar": "verbs/finish",
  "encontrar": "verbs/meet", // meeting someone (not finding)
  "viajar": "hobbies/travel",
  "receber": "verbs/receive",
  "esquecer-se de": "verbs/forget",
  "levantar-se": "verbs/get-up",
  "deitar-se": "verbs/sleep", // same picture as dormir (sleeping)
  // adjectives
  "grande": "adjectives/big",
  "pequeno": "adjectives/small",
  "bom": "adjectives/good",
  "mau": "adjectives/bad",
  "bonito": "adjectives/lovely",
  "novo": "adjectives/new", // new things (novo is also young)
  "velho": "adjectives/old", // the picture is old things, not an old person
  "quente": ["adjectives/hot-to-touch", "adjectives/hot-weather"], // random between hot to touch and hot weather
  "frio": ["adjectives/cold-to-touch", "adjectives/cold-weather"], // random between cold to touch and cold weather
  "caro": "adjectives/expensive",
  "barato": "adjectives/cheap",
  "fácil": "adjectives/easy",
  "difícil": "adjectives/difficult",
  "feliz": "adjectives/happy",
  "triste": "adjectives/sad",
  "simpático": "adjectives/kind",
  "giro": "adjectives/cute",
  "delicioso": "adjectives/delicious",
  "limpo": "adjectives/clean",
  "sujo": "adjectives/dirty",
  "alto": "adjectives/tall",
  "baixo": ["adjectives/short", "adjectives/low"], // random between short and low
  "ótimo": "adjectives/amazing",
  "comprido": "adjectives/long",
  "curto": "adjectives/short",
  "calmo": "adjectives/quiet",
  "interessante": "adjectives/interesting",
  "aborrecido": "adjectives/boring",
  // colours
  "vermelho": "adjectives/red",
  "azul": "adjectives/blue",
  "amarelo": "adjectives/yellow",
  "verde": "adjectives/green",
  "castanho": "adjectives/brown",
  "roxo": "adjectives/purple",
  "cor-de-rosa": "adjectives/pink",
  "laranja": "adjectives/orange",
  "preto": "adjectives/black",
  "branco": "adjectives/white",
  "cinzento": "adjectives/grey",
  // feelings
  "fixe": "adjectives/cool",
  // food
  "o pão": "food/bread",
  "o ovo": "food/egg",
  "a carne": "food/meat",
  "o frango": "food/chicken",
  "a carne de porco": "food/pork",
  "a carne de vaca": "food/beef",
  "o peixe": "food/fish",
  "o polvo": "food/octopus",
  "o arroz": "food/rice",
  "as batatas fritas": "food/french-fries",
  "a sopa": "food/soup",
  "a salada": "food/salad",
  "os legumes": "food/vegetables",
  "a fruta": "food/fruit",
  "a maçã": "food/apple",
  "a laranja": "food/orange",
  "o sal": "food/salt",
  "a pimenta": "food/pepper",
  "o bolo": "food/cake",
  "o gelado": "food/ice-cream",
  "o pequeno-almoço": "food/cafe-breakfast",
  "o almoço": "food/lunch-plate",
  "o jantar": "food/evening-meal",
  // cafe
  "a água": "food/water",
  "o café": "food/coffee",
  "o chá": "food/black-tea", // black tea (green tea is Japanese-looking)
  "o leite": "food/milk",
  "o sumo": "food/juice",
  "a cerveja": "food/beer",
  "o vinho": "food/wine",
  "o copo": "objects/tumbler",
  "a chávena": "objects/cup",
  "o gelo": "objects/ice",
  "a torrada": "food/toast",
  "o prato": "objects/plate",
  "o garfo": "objects/fork",
  "a faca": "objects/knife",
  "a colher": "objects/spoon",
  "sou vegetariano": "life/vegetarian",
  // transport
  "o comboio": "transport/european-train",
  "o autocarro": "transport/bus",
  "o metro": "transport/underground-train",
  "o táxi": "transport/taxi",
  "o avião": "transport/plane",
  "o barco": "transport/ship",
  "o carro": "transport/car",
  "a bicicleta": "transport/bicycle",
  "a estação": "places/station",
  "a paragem": "places/bus-stop",
  "o bilhete": "items/ticket",
  "o mapa": "objects/map",
  // directions
  "a pé": "leisure/walk", // same walk picture as andar
  // town
  "o restaurante": "places/restaurant",
  "o hospital": "places/hospital",
  "o banco": "places/bank",
  "os correios": "places/post-office",
  "o mercado": "hobbies/market",
  "o supermercado": "places/supermarket",
  "a igreja": "places/church",
  "o museu": "places/museum",
  "a praia": "nature/sea", // the sea picture
  "o jardim": ["places/garden", "places/park"], // random between garden and park
  "a casa de banho": "places/toilet",
  "a cidade": "places/town",
  "a lavandaria": "places/launderette",
  "o quiosque": "places/kiosk",
  "a livraria": "places/bookshop",
  "a biblioteca": "places/library",
  "a bomba de gasolina": "places/petrol-station",
  // shopping
  "o dinheiro": "objects/euros",
  "o cartão": "objects/card",
  "o saco": "objects/plastic-bag",
  "a lembrança": "items/souvenirs",
  "o postal": "items/postcard",
  // hotel
  "o quarto": "places/bedroom", // a bedroom
  "a chave": "objects/key",
  "a cama": "items/bed",
  "a toalha": "objects/towel",
  "o elevador": "places/lift",
  "a receção": "places/reception",
  "o ar condicionado": "items/air-conditioner",
  "a tomada": "objects/socket",
  "a bateria": "objects/battery",
  "a pilha": "objects/battery", // same battery picture as a bateria
  "o portátil": "objects/computer", // same as o computador
  "a mensagem": "items/phone-message",
  "ligar": "verbs/switch-on",
  "a bagagem": "objects/luggage",
  // signs
  "Entrada": "places/entrance",
  "Saída": "places/exit",
  // health
  "a polícia": "jobs/police-officer", // a police officer
  "o médico / a médica": "jobs/doctor",
  "estou doente": "items/sick",
  "o medicamento": "objects/medicine",
  "a carteira": "objects/wallet",
  "o passaporte": "items/passport",
  "a mão": "people/hand",
  // people
  "o homem": "people/man",
  "o rapaz": "people/boy",
  "a família": "people/family",
  // jobs-hobbies
  "o professor / a professora": "jobs/teacher",
  "o enfermeiro / a enfermeira": "jobs/nurse",
  "o engenheiro / a engenheira": "jobs/engineer",
  "o advogado / a advogada": "jobs/lawyer",
  "o estudante / a estudante": "jobs/student",
  "o escritório": "places/office",
  "a empresa": "places/office-building",
  "os tempos livres": "adjectives/free-time",
  "o desporto": "leisure/sports",
  "o futebol": "hobbies/football",
  "o ginásio": "places/gym",
  "a música": "leisure/music",
  "o cinema": "places/cinema",
  "o teatro": "hobbies/theatre-building",
  "caminhar": "leisure/walk", // same walk picture as andar
  "nadar": "verbs/swim",
  "cozinhar": "leisure/cooking",
  "tirar fotografias": "verbs/take-photo",
  // home
  "a casa": "places/house",
  "o apartamento": "places/apartment-block",
  "a janela": "items/window",
  "o livro": "objects/book",
  "o telemóvel": "objects/mobile-phone",
  "a mala": "objects/bag", // a handbag - mala is also a suitcase
  "o relógio": "objects/watch",
  "a roupa": "objects/clothes",
  "os sapatos": "objects/shoes",
  "o casaco": "objects/coat",
  "a camisa": "objects/shirt",
  "o computador": "objects/computer", // same as o portátil
  "a televisão": "objects/television",
  "o trabalho": "verbs/work", // same as trabalhar
  "a escola": "places/school",
  "a universidade": "places/university",
  "o cão": "animals/dog",
  "o gato": "animals/cat",
  "a vela": "objects/candle",
  "a carta": "items/letter", // a letter (not a menu)
  "a cozinha": "places/kitchen",
  // weather
  "está calor": "adjectives/hot-weather", // same as quente (hot weather)
  "está frio": "adjectives/cold-weather", // same as frio (cold weather)
  "está a chover": "nature/rain", // same rain picture as a chuva
  "a chuva": "nature/rain",
  "o guarda-chuva": "objects/umbrella",
  "a primavera": "seasons/spring",
  "o verão": "seasons/summer",
  "o outono": "seasons/autumn",
  "o inverno": "seasons/winter",
  "o Natal": "events/christmas",
  "o Ano Novo": "events/fireworks", // fireworks (the Japanese New Year picture dropped)
  "a Páscoa": "events/easter",
  "a festa": "leisure/party",
  "o aniversário": "events/birthday",
  // Shared batch 1 (9 Dec 2026): body parts (greyscale, the part in colour)
  // and describing words, each a picture of its own.
  "a cabeça": "body/head",
  "a cara": "body/face",
  "o olho": "body/eye",
  "a orelha": "body/ear",
  "o nariz": "body/nose",
  "a boca": "body/mouth",
  "o dente": "body/tooth",
  "a língua": "body/tongue",
  "o braço": "body/arm",
  "a perna": "body/leg",
  "o joelho": "body/knee",
  "o pé": "body/foot",
  "as costas": "body/back",
  "a barriga": "body/tummy",
  "cheio": "adjectives/full",
  "vazio": "adjectives/empty",
  "rápido": "adjectives/fast",
  "lento": "adjectives/slow",
  "cansado": "adjectives/tired",
  "pesado": "adjectives/heavy",
  "leve": "adjectives/light-weight",
  "molhado": "adjectives/wet",
  "seco": "adjectives/dry",
  "forte": "adjectives/strong",
  "fraco": "adjectives/weak",
  "perto": "adjectives/near",
  "longe": "adjectives/far",
  "barulhento": "adjectives/noisy",
  "doce": "adjectives/sweet",
  "salgado": "adjectives/salty",
  // Shared batch 2 (10 Dec 2026): town and shops, the hotel, things to
  // carry, weather.
  "o hotel": "places/hotel",
  "a farmácia": "places/pharmacy",
  "o multibanco": "places/cash-machine",
  "o castelo": "places/castle",
  "o rio": "nature/river",
  "a ponte": "places/bridge",
  "a padaria": "places/bakery",
  "o talho": "places/butchers",
  "o cabeleireiro": "places/hairdressers",
  "a sapataria": "places/shoe-shop",
  "o centro comercial": "places/shopping-centre",
  "o duche": "items/shower",
  "a almofada": "items/pillow",
  "a varanda": "places/balcony",
  "o carregador": "objects/charger",
  "a ficha": "objects/plug",
  "os auscultadores": "objects/headphones",
  "os óculos de sol": "objects/sunglasses",
  "a escova de dentes": "objects/toothbrush",
  "a porta": "objects/door",
  "a mochila": "objects/backpack",
  "os óculos": "objects/glasses",
  "a camisola": "objects/jumper",
  "está sol": "nature/sun",
  "o vento": "nature/wind",
  "a nuvem": "nature/cloud",
  "o nevoeiro": "nature/fog",
};

// The picture question types (core/pictures.js), with the meaning named in
// the feedback.
registerQuestionType(Object.assign({}, PICTURE_TYPES.picword, {
  badge: tx("page.pictures"), scoring: "item",
  feedbackExtra: q => ` — ${escapeHtmlText(q.answerEn)}`,
}));
registerQuestionType(Object.assign({}, PICTURE_TYPES.picpick, {
  badge: tx("page.pictures"), scoring: "item",
  feedbackExtra: q => ` — ${escapeHtmlText(q.answerEn)}`,
}));
