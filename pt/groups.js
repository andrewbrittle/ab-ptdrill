// Word groups for the navigation (12 Dec 2026, as Japanese's ja/groups.js -
// see the drill map's Portuguese groups tab). Eight headings, every word in
// exactly one group. Made by tools/nav/pt-groups.js - edit the list there
// and re-run, rather than here. A word joins a group by being listed: on
// load it gets a grp-<key> tag, and each group is a tag-query Group (show:
// 'nav', so it stays off the old Groups pill). Loads straight after vocab.js.
window.PT_NAV_SECTIONS = [
  { title: "Talking", groups: [
    { key: "hellos", label: "Hellos and goodbyes", words: [
      "olá|hello", "bom dia|good morning", "boa tarde|good afternoon", "boa noite|good evening / good night", "adeus|goodbye", "até logo|see you later",
      "até amanhã|see you tomorrow", "tchau|bye (casual)", "obrigado / obrigada|thank you", "muito obrigado|thank you very much", "de nada|you're welcome", "por favor|please",
      "desculpe|sorry / excuse me", "com licença|excuse me (to get past)", "sim|yes", "não|no", "tudo bem?|how's it going?", "está bem|OK / fine",
      "como está?|how are you? (polite)", "muito prazer|pleased to meet you", "bem-vindo|welcome", "bom fim de semana|have a good weekend", "boa viagem|have a good trip", "saúde!|cheers!",
      "parabéns|congratulations / happy birthday", "não faz mal|never mind / no problem",
    ] },
    { key: "phrases", label: "Polite phrases", words: [
      "não percebo|I don't understand", "fala inglês?|do you speak English?", "pode repetir?|could you repeat that?", "mais devagar, por favor|more slowly, please", "não sei|I don't know", "quanto custa?|how much does it cost?",
      "queria um café|I'd like a coffee", "pode ajudar-me?|can you help me?", "estou perdido|I'm lost", "como se chama?|what's your name?", "chamo-me…|my name is…", "de onde é?|where are you from?",
      "sou do Reino Unido|I'm from the UK", "aceita cartão?|do you take cards?", "só estou a ver|I'm just looking", "estou a aprender português|I'm learning Portuguese", "o que é isto?|what is this?", "pode escrever?|could you write it down?",
      "como se diz isto em português?|how do you say this in Portuguese?", "vou levar este|I'll take this one", "não faz mal, obrigado|it's fine, thanks", "pode tirar uma fotografia?|could you take a photo?", "onde fica a casa de banho?|where's the toilet?", "tenho uma reserva|I have a reservation",
      "queria…|I'd like…", "tem…?|do you have…?",
    ] },
    { key: "questions", label: "Question words", words: [
      "o quê?|what?", "quem?|who?", "onde?|where?", "quando?|when?", "porquê?|why?", "como?|how?",
      "quanto?|how much?", "quantos?|how many?", "qual?|which?", "a que horas?|at what time?", "de onde?|where from?", "para onde?|where to?",
    ] },
    { key: "little", label: "Little words", words: [
      "eu|I", "tu|you (informal)", "você|you (neutral)", "ele|he", "ela|she", "nós|we",
      "vocês|you (plural)", "eles|they", "e|and", "mas|but", "ou|or", "porque|because",
      "com|with", "sem|without", "para|for / to", "de|of / from", "em|in / on", "muito|very / a lot",
      "pouco|a little", "também|also", "já|already", "ainda|still / yet", "sempre|always", "nunca|never",
      "aqui|here", "ali|there (near you)", "lá|over there", "isto|this", "isso|that", "agora|now",
      "depois|later / after", "antes|before", "só|only", "aquilo|that (over there)", "alguém|someone / anyone", "ninguém|no one / nobody",
      "alguma coisa|something / anything", "também não|neither / me neither",
    ] },
    { key: "expressions", label: "Expressions", words: [
      "se calhar|maybe / probably", "talvez|perhaps", "pois|yes / right / well", "pois é|that's right / exactly", "então|so / well then", "olha|look / listen",
      "pronto|right then / OK, that's it", "claro|of course", "ainda bem|thank goodness / just as well", "acho que sim|I think so", "acho que não|I don't think so", "de certeza|definitely / for sure",
      "com certeza|certainly", "se faz favor|excuse me / please", "já está|done / that's it", "é isso|that's it / exactly", "nem pensar|no way", "que pena|what a shame",
      "tanto faz|I don't mind", "à vontade|feel free / make yourself at home", "vá lá|come on", "quer dizer|I mean / that is", "ou seja|in other words", "fixe|cool / great",
      "bem|well / OK", "claro que não|of course not",
    ] },
    { key: "quantities", label: "How much and how many", words: [
      "um bocado|a bit", "um pouco|a little", "metade|half", "meio / meia|half (a…)", "mais|more", "menos|less / fewer",
      "bastante|quite / quite a lot", "demasiado|too / too much", "tudo|everything", "nada|nothing", "algum / alguma|some", "nenhum / nenhuma|no / none",
      "cada|each", "outro / outra|another / other", "o resto|the rest", "suficiente|enough", "chega|that's enough", "não chega|it's not enough",
      "não é suficiente|that's not enough", "demasiado pouco|too little", "muitos / muitas|many / a lot of", "poucos / poucas|few / not many", "demasiados / demasiadas|too many", "um bocadinho|a tiny bit",
      "quase nada|hardly anything", "quase nenhum / quase nenhuma|hardly any", "nem um / nem uma|not a single one", "falta…|… is missing / short", "mais ou menos|more or less / so-so", "a maior parte|most (of it)",
      "um quilo|a kilo", "meio quilo|half a kilo", "cem gramas|100 grams", "uma dúzia|a dozen", "uma fatia|a slice", "um pedaço|a piece",
      "mais alguma coisa?|anything else?", "só isso, obrigado|that's all, thanks", "vários / várias|several / various",
    ] },
  ] },
  { title: "Time", groups: [
    { key: "dates", label: "Days, months and dates", words: [
      "segunda-feira|Monday", "terça-feira|Tuesday", "quarta-feira|Wednesday", "quinta-feira|Thursday", "sexta-feira|Friday", "sábado|Saturday",
      "domingo|Sunday", "janeiro|January", "fevereiro|February", "março|March", "abril|April", "maio|May",
      "junho|June", "julho|July", "agosto|August", "setembro|September", "outubro|October", "novembro|November",
      "dezembro|December", "hoje|today", "amanhã|tomorrow", "ontem|yesterday", "a manhã|morning", "a tarde|afternoon",
      "a noite|night / evening", "o dia|day", "a semana|week", "o mês|month", "o ano|year", "o fim de semana|weekend",
      "a hora|hour", "o minuto|minute", "que horas são?|what time is it?", "o meio-dia|midday", "a meia-noite|midnight", "e meia|half past",
      "cedo|early", "tarde|late", "anteontem|the day before yesterday", "depois de amanhã|the day after tomorrow",
    ] },
    { key: "timewords", label: "Time words", words: [
      "daqui a|in (time from now)", "há|ago", "ainda não|not yet", "logo|later / soon", "mais tarde|later", "às vezes|sometimes",
      "todos os dias|every day", "muitas vezes|often", "de vez em quando|now and then", "raramente|rarely", "agora mesmo|right now", "já agora|by the way",
      "entretanto|meanwhile", "primeiro|first (of all)", "a seguir|next / afterwards", "no fim|in the end", "de manhã|in the morning", "à tarde|in the afternoon",
      "à noite|at night / in the evening", "esta semana|this week", "na próxima semana|next week", "na semana passada|last week", "o ano passado|last year", "para o ano|next year",
    ] },
    { key: "numbers", label: "Numbers", words: [
      "zero|0", "um / uma|1", "dois / duas|2", "três|3", "quatro|4", "cinco|5",
      "seis|6", "sete|7", "oito|8", "nove|9", "dez|10", "onze|11",
      "doze|12", "treze|13", "catorze|14", "quinze|15", "dezasseis|16", "dezassete|17",
      "dezoito|18", "dezanove|19", "vinte|20", "vinte e um|21", "trinta|30", "quarenta|40",
      "cinquenta|50", "sessenta|60", "setenta|70", "oitenta|80", "noventa|90", "cem|100",
      "duzentos|200", "quinhentos|500", "mil|1,000", "um milhão|1,000,000", "o primeiro / a primeira|first", "o segundo / a segunda|second",
      "o terceiro / a terceira|third",
    ] },
  ] },
  { title: "People", groups: [
    { key: "people", label: "People and family", words: [
      "o homem|man", "a mulher|woman / wife", "o rapaz|boy", "a rapariga|girl", "o amigo / a amiga|friend", "a família|family",
      "o pai|father", "a mãe|mother", "os pais|parents", "o filho|son", "a filha|daughter", "o irmão|brother",
      "a irmã|sister", "o avô|grandfather", "a avó|grandmother", "o marido|husband", "o namorado / a namorada|boyfriend / girlfriend", "o bebé|baby",
      "a criança|child", "as pessoas|people", "o senhor|sir / gentleman", "a senhora|madam / lady", "o tio / a tia|uncle / aunt", "o primo / a prima|cousin",
      "o vizinho / a vizinha|neighbour", "o colega / a colega|colleague",
    ] },
    { key: "countries", label: "Countries", words: [
      "o Reino Unido|the UK", "a Inglaterra|England", "a Escócia|Scotland", "o País de Gales|Wales", "a Irlanda|Ireland", "Portugal|Portugal",
      "o Brasil|Brazil", "a Espanha|Spain", "a França|France", "a Alemanha|Germany", "a Itália|Italy", "os Estados Unidos|the United States",
      "o Japão|Japan", "a Roménia|Romania", "a Bulgária|Bulgaria", "a Austrália|Australia", "o Canadá|Canada", "a China|China",
      "o Egito|Egypt", "a Índia|India", "a Indonésia|Indonesia", "o Irão|Iran", "a Coreia do Sul|South Korea", "a Malásia|Malaysia",
      "o México|Mexico", "as Filipinas|the Philippines", "a Polónia|Poland", "a Rússia|Russia", "a Arábia Saudita|Saudi Arabia", "Singapura|Singapore",
      "a Suíça|Switzerland", "a Tailândia|Thailand", "o Vietname|Vietnam",
    ] },
    { key: "nationalities", label: "Nationalities", words: [
      "inglês / inglesa|English", "escocês / escocesa|Scottish", "britânico / britânica|British", "português / portuguesa|Portuguese", "brasileiro / brasileira|Brazilian", "espanhol / espanhola|Spanish",
      "francês / francesa|French", "japonês / japonesa|Japanese",
    ] },
    { key: "body", label: "The body", words: [
      "a cabeça|head", "o estômago|stomach", "a barriga|belly / tummy", "a garganta|throat", "o dente|tooth", "as costas|back",
      "o braço|arm", "a perna|leg", "o pé|foot", "a mão|hand", "o olho|eye", "a orelha|ear",
      "o nariz|nose", "a boca|mouth", "o joelho|knee", "a pele|skin", "a língua|tongue / language", "a cara|face",
      "o cabelo|hair", "a altura|height",
    ] },
    { key: "ill", label: "Being ill and the chemist", words: [
      "dói-me a cabeça|I've got a headache", "tenho tosse|I've got a cough", "tenho febre|I've got a temperature", "estou constipado|I've got a cold", "a receita|prescription", "o comprimido|tablet / pill",
      "o xarope|cough syrup", "o penso rápido|plaster", "o protetor solar|suncream", "a farmácia de serviço|duty pharmacy (open late)", "a picada|bite / sting", "a vacina|vaccine",
      "a radiografia|X-ray",
    ] },
    { key: "emergencies", label: "Emergencies", words: [
      "socorro!|help!", "a polícia|police", "a ambulância|ambulance", "o médico / a médica|doctor", "chame uma ambulância!|call an ambulance!", "estou doente|I'm ill",
      "dói-me aqui|it hurts here", "a dor|pain", "o medicamento|medicine", "perdi a carteira|I've lost my wallet", "a carteira|wallet", "o passaporte|passport",
      "é urgente|it's urgent", "sou alérgico a…|I'm allergic to…", "o seguro|insurance", "estou melhor|I'm better",
    ] },
  ] },
  { title: "Food and drink", groups: [
    { key: "food", label: "Food basics", words: [
      "o pão|bread", "a manteiga|butter", "o queijo|cheese", "o fiambre|ham", "o presunto|cured ham", "o ovo|egg",
      "a carne|meat", "o frango|chicken", "a carne de porco|pork", "a carne de vaca|beef", "o peixe|fish", "o bacalhau|salt cod",
      "as sardinhas|sardines", "o polvo|octopus", "o marisco|seafood", "o arroz|rice", "as batatas|potatoes", "os legumes|vegetables",
      "a fruta|fruit", "a maçã|apple", "a laranja|orange (fruit)", "o tomate|tomato", "a cebola|onion", "o alho|garlic",
      "o sal|salt", "a pimenta|pepper", "o açúcar|sugar", "o azeite|olive oil", "a banana|banana", "a melancia|watermelon",
      "as uvas|grapes", "o camarão|prawn / shrimp", "as lulas|squid", "o iogurte|yoghurt", "os cereais|cereal", "a massa|pasta",
      "o esparguete|spaghetti", "o tofu|tofu", "o molho de soja|soy sauce", "a comida|food",
    ] },
    { key: "dishes", label: "Meals and snacks", words: [
      "as batatas fritas|chips", "a sopa|soup", "o caldo verde|kale soup", "a salada|salad", "o bolo|cake", "o pastel de nata|custard tart",
      "a sobremesa|dessert", "o gelado|ice cream", "a bifana|pork sandwich", "o prego|steak sandwich", "a francesinha|francesinha (Porto sandwich)", "a tosta mista|toasted ham and cheese sandwich",
      "o pequeno-almoço|breakfast", "o almoço|lunch", "o jantar|dinner", "o lanche|afternoon snack", "o petisco|small plate / snack", "as bolachas|biscuits",
      "o chocolate|chocolate", "as batatas fritas de pacote|crisps", "a sandes|sandwich", "a sandes de fiambre|ham sandwich", "o hambúrguer|hamburger", "a pizza|pizza",
      "o bife|steak", "a omelete|omelette", "o croquete|croquette", "o caril|curry", "o sushi|sushi", "as panquecas|pancakes",
      "o donut|doughnut", "o bolo de morango|strawberry cake", "os rebuçados|sweets (boiled)", "o bufete|buffet",
    ] },
    { key: "cafe", label: "At the café", words: [
      "a água|water", "a água com gás|sparkling water", "a água sem gás|still water", "o café|coffee / espresso", "a bica|espresso (Lisbon)", "o galão|milky coffee (in a glass)",
      "a meia de leite|white coffee (in a cup)", "o chá|tea", "o leite|milk", "o sumo|juice", "a cerveja|beer", "a imperial|small draught beer (Lisbon)",
      "o fino|small draught beer (Porto)", "o vinho|wine", "o vinho tinto|red wine", "o vinho branco|white wine", "o vinho verde|young \"green\" wine", "o vinho do Porto|port",
      "a garrafa|bottle", "o copo|glass", "a chávena|cup", "o gelo|ice", "a esplanada|café terrace", "a pastelaria|pastry shop / café",
      "a torrada|toast", "as bebidas|drinks", "o café gelado|iced coffee", "o chá verde|green tea", "a tisana|herbal tea", "a bebida isotónica|sports drink",
    ] },
    { key: "restaurant", label: "At the restaurant", words: [
      "a ementa|menu", "a conta|bill", "a conta, por favor|the bill, please", "a mesa|table", "tem mesa para dois?|do you have a table for two?", "a reserva|reservation",
      "o empregado / a empregada|waiter / waitress", "a gorjeta|tip", "o prato|dish / plate", "o prato do dia|dish of the day", "a entrada|starter", "o couvert|bread and olives brought to the table",
      "o garfo|fork", "a faca|knife", "a colher|spoon", "o guardanapo|napkin", "sou vegetariano|I'm vegetarian", "estava ótimo|it was great",
      "mais um, por favor|one more, please", "para levar|to take away",
    ] },
  ] },
  { title: "Things", groups: [
    { key: "house", label: "Everyday things", words: [
      "o livro|book", "o telemóvel|mobile phone", "a mala|bag / suitcase", "a mochila|backpack", "os óculos|glasses", "o relógio|watch / clock",
      "o computador|computer", "a coisa|thing", "a prenda|present / gift", "o porta-chaves|keyring", "a capa do telemóvel|phone case", "a máquina fotográfica|camera",
      "o tablet|tablet (computer)", "o CD|CD", "o jornal|newspaper", "a revista|magazine", "as cartas|playing cards", "o ursinho de peluche|teddy bear",
      "o carrinho de bebé|pushchair", "a garrafa de plástico|plastic bottle", "o saco reutilizável|reusable bag", "a máquina de venda automática|vending machine", "os cigarros|cigarettes", "a fotografia|photograph",
      "o vídeo|video", "as notícias|the news", "o programa de televisão|TV programme", "o sonho|dream", "a boneca|doll",
    ] },
    { key: "athome", label: "Around the house", words: [
      "a casa|house / home", "o apartamento|flat", "a porta|door", "a janela|window", "a televisão|television", "a cadeira|chair",
      "a secretária|desk", "o frigorífico|fridge", "a ventoinha|fan (electric)", "o cobertor|blanket", "o caixote do lixo|bin", "a caneca|mug",
      "o copo de vinho|wine glass", "a faca de cozinha|kitchen knife", "os pauzinhos|chopsticks", "a película aderente|cling film", "as bases para copos|coasters", "o sabonete|soap (bar)",
      "a planta em vaso|pot plant", "o quadro|picture / painting", "o rádio|radio (the set)", "o telefone|telephone", "o micro-ondas|microwave", "a fita métrica|tape measure",
      "o banho|bath", "a mudança de casa|moving house", "o enfeite|ornament / decoration",
    ] },
    { key: "clothes", label: "Clothes", words: [
      "a roupa|clothes", "a camisa|shirt", "a t-shirt|T-shirt", "a camisola|jumper", "o casaco|coat", "os sapatos|shoes",
      "o vestido|dress", "as calças de ganga|jeans", "a camisola com capuz|hoodie", "as meias|socks", "o cinto|belt", "o chapéu|hat",
      "a gravata|tie", "o pijama|pyjamas", "o lenço|handkerchief",
    ] },
    { key: "desk", label: "Pens and paper", words: [
      "a caneta|pen", "a esferográfica|ballpoint pen", "o lápis|pencil", "a lapiseira|propelling pencil", "a borracha|rubber (eraser)", "o estojo|pencil case",
      "o papel|paper", "o caderno|notebook", "a agenda|diary (for appointments)", "o calendário|calendar", "o dicionário|dictionary", "o recado|message (left for someone)",
      "o envelope|envelope", "o cartão de visita|business card", "a tesoura|scissors", "a fita-cola|sticky tape", "o agrafador|stapler", "o furador|hole punch",
      "os autocolantes|stickers",
    ] },
    { key: "animals", label: "Animals", words: [
      "o cão|dog", "o gato|cat", "os animais|animals", "o animal de estimação|pet", "o pássaro|bird", "a galinha|hen",
      "o corvo|crow", "a vaca|cow", "o porco|pig", "a ovelha|sheep", "o cavalo|horse", "o coelho|rabbit",
      "o rato|mouse / rat", "o hamster|hamster", "a rã|frog", "a cobra|snake", "o veado|deer", "o javali|wild boar",
      "o lobo|wolf", "o urso|bear", "o leão|lion", "o tigre|tiger", "o elefante|elephant", "a girafa|giraffe",
      "o macaco|monkey", "o panda|panda", "o dragão|dragon",
    ] },
    { key: "nature", label: "Flowers and nature", words: [
      "a flor|flower", "a rosa|rose", "o girassol|sunflower", "o lírio|lily", "a violeta|violet (flower)", "a flor de cerejeira|cherry blossom",
      "o arco-íris|rainbow", "a neve|snow", "o sismo|earthquake",
    ] },
    { key: "twomeanings", label: "One word, two meanings", words: [
      "a manga|sleeve / mango", "a vela|candle / sail", "a carta|letter / menu", "a cozinha|kitchen / cuisine", "a nota|note / banknote / mark", "o ponto|point / full stop",
      "a fila|queue / row", "a pena|feather / pity", "o canto|corner / singing", "a sede|thirst / headquarters",
    ] },
    { key: "kit", label: "Tech and travel kit", words: [
      "o carregador|charger", "a tomada|socket", "a ficha|plug", "o adaptador|adapter", "a bateria|battery (phone)", "a pilha|battery (AA etc.)",
      "a rede|signal / network", "os auscultadores|headphones", "o portátil|laptop", "a mensagem|message", "a chamada|call", "ligar|to call / to switch on",
      "desligar|to hang up / to switch off", "carregar|to charge / to load", "os óculos de sol|sunglasses", "a escova de dentes|toothbrush", "a pasta de dentes|toothpaste", "o cartão de embarque|boarding pass",
      "a bagagem|luggage", "a mala de mão|hand luggage", "o email|email", "o robô|robot",
    ] },
  ] },
  { title: "Places", groups: [
    { key: "town", label: "Around town", words: [
      "o hotel|hotel", "o restaurante|restaurant", "a farmácia|pharmacy", "o hospital|hospital", "o banco|bank", "o multibanco|cash machine",
      "os correios|post office", "o mercado|market", "o supermercado|supermarket", "a loja|shop", "a igreja|church", "o museu|museum",
      "o castelo|castle", "a praia|beach", "o rio|river", "o miradouro|viewpoint", "a ponte|bridge", "o jardim|garden / park",
      "a casa de banho|toilet / bathroom", "a bilheteira|ticket office", "o centro|town centre", "a cidade|city / town", "a Baixa|downtown", "o posto de turismo|tourist office",
      "a esquadra|police station",
    ] },
    { key: "daysout", label: "Days and nights out", words: [
      "o parque de diversões|amusement park", "o jardim zoológico|zoo", "o museu de arte|art museum", "o planetário|planetarium", "a piscina|swimming pool", "o campo|countryside / field",
      "a montanha|mountain", "o bar|bar", "a discoteca|nightclub", "o templo|temple",
    ] },
    { key: "cities", label: "Cities of the world", words: [
      "Banguecoque|Bangkok", "Honolulu|Honolulu", "Quioto|Kyoto", "Los Angeles|Los Angeles", "a Cidade do México|Mexico City", "Moscovo|Moscow",
      "Nova Iorque|New York", "Paris|Paris", "São Paulo|São Paulo", "Seul|Seoul", "Sydney|Sydney", "Tóquio|Tokyo",
      "Toronto|Toronto",
    ] },
    { key: "rooms", label: "Rooms and buildings", words: [
      "a sala de estar|living room", "as escadas|stairs", "as escadas rolantes|escalator", "o átrio|lobby", "o balcão|counter (in a shop)", "a sala de reuniões|meeting room",
      "a sala de aula|classroom", "a cantina|canteen", "a residência de estudantes|student halls",
    ] },
    { key: "shops", label: "Shops", words: [
      "a padaria|bakery", "o talho|butcher's", "a peixaria|fishmonger's", "a mercearia|grocer's", "a lavandaria|launderette / laundry", "o cabeleireiro|hairdresser's",
      "a tabacaria|tobacconist / newsagent", "o quiosque|kiosk", "a livraria|bookshop", "a biblioteca|library", "a papelaria|stationer's", "a sapataria|shoe shop",
      "a loja de roupa|clothes shop", "o centro comercial|shopping centre", "a garrafeira|wine shop", "a drogaria|household / hardware shop", "a bomba de gasolina|petrol station", "os grandes armazéns|department store",
    ] },
    { key: "shopping", label: "Shopping and money", words: [
      "o dinheiro|money", "o euro|euro", "os cêntimos|cents", "o cartão|card", "pagar com cartão|to pay by card", "o troco|change",
      "o recibo|receipt", "a fatura|receipt (with tax number)", "número de contribuinte?|tax number?", "o preço|price", "os saldos|sales", "o desconto|discount",
      "o saco|bag", "a caixa|till / checkout", "o tamanho|size", "experimentar|to try on", "quanto é?|how much is it?", "a lembrança|souvenir",
      "o postal|postcard", "o selo|stamp", "o cartão de crédito|credit card", "ver montras|to go window-shopping",
    ] },
    { key: "hotel", label: "At the hotel", words: [
      "o quarto|room", "a chave|key", "a cama|bed", "o duche|shower", "a toalha|towel", "o elevador|lift",
      "o andar|floor (storey)", "o rés-do-chão|ground floor", "a receção|reception", "a palavra-passe|password", "o ar condicionado|air conditioning", "a almofada|pillow",
      "o lençol|sheet", "a varanda|balcony", "a que horas é o pequeno-almoço?|what time is breakfast?", "o cofre|safe",
    ] },
    { key: "transport", label: "Getting around", words: [
      "o comboio|train", "o autocarro|bus", "o elétrico|tram", "o metro|underground / metro", "o táxi|taxi", "o avião|plane",
      "o barco|boat", "o carro|car", "a bicicleta|bike", "a estação|station", "a paragem|bus or tram stop", "o aeroporto|airport",
      "o bilhete|ticket", "ida e volta|return (ticket)", "só ida|single (ticket)", "a partida|departure", "a chegada|arrival", "a linha|platform / line",
      "o horário|timetable", "atrasado|late / delayed", "a portagem|toll", "a rua|street", "a avenida|avenue", "a praça|square",
      "o mapa|map", "a viagem|journey / trip", "a horas|on time", "adiantado|early / ahead of time", "a máquina de bilhetes|ticket machine", "o bilhete de comboio|train ticket",
      "o comboio de alta velocidade|high-speed train", "a mota|motorbike", "o camião|lorry", "o helicóptero|helicopter", "o submarino|submarine", "os veículos|vehicles",
    ] },
    { key: "directions", label: "Directions", words: [
      "à esquerda|on the left", "à direita|on the right", "sempre em frente|straight ahead", "aqui perto|nearby", "fica longe?|is it far?", "ao lado de|next to",
      "em frente de|opposite / in front of", "atrás de|behind", "a esquina|corner", "o semáforo|traffic lights", "vire à esquerda|turn left", "vire à direita|turn right",
      "a pé|on foot", "onde fica?|where is it?", "a subir|uphill", "a descer|downhill", "o cruzamento|crossroads", "a passadeira|zebra crossing",
    ] },
    { key: "position", label: "Where things are", words: [
      "o norte|north", "o sul|south", "o este|east", "o oeste|west", "dentro|inside", "fora|outside",
      "em cima|on top / above / upstairs", "em baixo|below / downstairs", "debaixo de|underneath / under", "para cima|up / upwards", "para baixo|down / downwards", "à frente de|in front of",
      "ao fundo de|at the end of", "no meio de|in the middle of", "entre|between", "à volta de|around", "do outro lado de|on the other side of", "através de|through / across",
      "junto a|next to / by", "lá em cima|up there", "lá em baixo|down there", "antes de|before (a place)", "depois de|after (a place)", "até|as far as / until",
      "em cima de|on (top of)",
    ] },
    { key: "signs", label: "Signs", words: [
      "Entrada|entrance", "Saída|exit", "Empurre|push", "Puxe|pull", "Aberto|open", "Fechado|closed",
      "Proibido fumar|no smoking", "Avariado|out of order", "Homens|men", "Senhoras|ladies", "Lavabos|toilets", "Perigo|danger",
      "Obras|building work / roadworks", "Livre|free / vacant", "Ocupado|occupied", "Pare|stop", "Atenção|caution", "Esgotado|sold out",
      "Partidas|departures", "Chegadas|arrivals", "Saída Norte|north exit", "Saída Sul|south exit", "Piso|floor / level", "Horário de funcionamento|opening hours",
      "Fechado para férias|closed for holidays", "Entrada proibida|no entry", "Informações|information", "Proibido fotografar|no photography",
    ] },
  ] },
  { title: "Doing", groups: [
    { key: "verbs-big", label: "The big verbs", words: [
      "ser|to be (permanent)", "estar|to be (for now)", "ter|to have", "ir|to go", "vir|to come", "fazer|to do / to make",
      "dizer|to say", "poder|to be able to / can", "querer|to want", "saber|to know (a fact)", "conhecer|to know (a person or place)", "ver|to see",
      "dar|to give", "ficar|to stay", "pôr|to put", "gostar de|to like", "adorar|to love (a thing or doing it)", "não gostar de|to dislike",
      "detestar|to hate", "precisar de|to need", "pensar|to think",
    ] },
    { key: "verbs-moving", label: "Going and moving", words: [
      "chegar|to arrive", "sair|to go out / to leave", "entrar|to go in", "voltar|to come back", "partir|to leave / to depart", "andar|to walk / to go around",
      "conduzir|to drive", "viajar|to travel", "apanhar|to catch (a bus)", "subir|to go up / to climb", "descer|to go down / to get off", "atravessar|to cross",
      "virar|to turn", "seguir|to carry on / to follow", "levar|to take / to carry", "trazer|to bring", "esperar|to wait / to hope", "perder|to lose / to miss (a train)",
      "encontrar|to find / to meet", "procurar|to look for", "ir para casa|to go home",
    ] },
    { key: "verbs-day", label: "Day to day", words: [
      "falar|to speak", "comer|to eat", "beber|to drink", "dormir|to sleep", "morar|to live (somewhere)", "abrir|to open",
      "fechar|to close", "perceber|to understand", "ouvir|to hear", "ajudar|to help", "começar|to begin", "acabar|to finish",
      "tomar|to take / to have (a drink)", "tirar|to take off / to take out", "lembrar-se de|to remember", "esquecer-se de|to forget", "acordar|to wake up", "levantar-se|to get up",
      "deitar-se|to go to bed", "telefonar|to phone", "usar|to use", "cortar|to cut", "dobrar|to fold", "brincar|to play (as children do)",
      "descansar|to rest", "fazer exercício|to exercise", "cantar|to sing", "fumar|to smoke", "apanhar fruta|to pick fruit",
    ] },
    { key: "verbs-study", label: "Studying and working", words: [
      "trabalhar|to work", "aprender|to learn", "ler|to read", "escrever|to write", "perguntar|to ask (a question)", "responder|to answer",
      "estudar|to study", "ensinar|to teach", "traduzir|to translate", "apagar|to rub out / to delete", "enviar|to send",
    ] },
    { key: "verbs-give", label: "Buying, giving and lending", words: [
      "comprar|to buy", "pagar|to pay", "vender|to sell", "receber|to receive / to get", "pedir|to ask for / to order", "emprestar|to lend",
      "pedir emprestado|to borrow", "devolver|to give back / to return (a thing)",
    ] },
    { key: "jobs", label: "Jobs", words: [
      "o professor / a professora|teacher", "o enfermeiro / a enfermeira|nurse", "o engenheiro / a engenheira|engineer", "o advogado / a advogada|lawyer", "o estudante / a estudante|student", "reformado / reformada|retired",
      "desempregado / desempregada|unemployed", "o gestor / a gestora|manager", "o contabilista / a contabilista|accountant", "o arquiteto / a arquiteta|architect", "o bancário / a bancária|bank clerk", "o funcionário público / a funcionária pública|civil servant",
      "o designer / a designer|designer", "o florista / a florista|florist", "o músico / a música|musician", "o educador de infância / a educadora de infância|nursery teacher", "o pintor / a pintora|painter", "o farmacêutico / a farmacêutica|pharmacist",
      "o investigador / a investigadora|researcher", "o secretário / a secretária|secretary", "o segurança / a segurança|security guard", "o empregado de loja / a empregada de loja|shop assistant", "o padre|priest", "o pastor|pastor / shepherd",
    ] },
    { key: "work", label: "Work and school", words: [
      "o trabalho|work / job", "a escola|school", "a universidade|university", "o escritório|office", "a empresa|company", "a entrevista|interview",
      "o salário|salary", "o trabalho em part-time|part-time job", "o teletrabalho|working from home", "a hora de almoço|lunch break", "a viagem de negócios|business trip", "o seminário|seminar",
      "o relatório|report", "o questionário|questionnaire", "o exame|exam", "os trabalhos de casa|homework", "o material escolar|school things (pens, paper)", "a história|history / story",
    ] },
    { key: "hobbies", label: "Hobbies and free time", words: [
      "os tempos livres|free time", "o passatempo|hobby", "a música|music", "o cinema|cinema", "o teatro|theatre", "cozinhar|to cook",
      "tirar fotografias|to take photos", "aprender línguas|to learn languages", "a leitura|reading", "o piano|piano", "a música pop|pop music", "o concerto|concert",
      "a dança|dance / dancing", "o karaoke|karaoke", "a série|TV series", "o passeio|walk / outing", "o campismo|camping", "o piquenique|picnic",
      "o churrasco|barbecue", "o passeio de carro|drive (for fun)", "a observação de aves|birdwatching", "a jardinagem|gardening", "a bricolage|DIY", "as compras|shopping",
      "o chá da tarde|afternoon tea", "o encontro|date / meeting", "a pesca|fishing", "o jogo|game / match", "a selfie|selfie", "o turismo|sightseeing / tourism",
    ] },
    { key: "sport", label: "Sport", words: [
      "o desporto|sport", "o futebol|football", "o ginásio|gym", "caminhar|to walk / to go hiking", "nadar|to swim", "as caminhadas|hiking",
      "o jogging|jogging", "o ciclismo|cycling", "a natação|swimming", "o esqui|skiing", "o golfe|golf", "o judo|judo",
      "o montanhismo|mountain climbing", "o ténis|tennis", "a corrida|race / run",
    ] },
    { key: "shows", label: "Shows, films and special days", words: [
      "o ballet|ballet", "a ópera|opera", "o musical|musical", "a peça de teatro|play (at the theatre)", "o concerto de rock|rock concert", "o desfile de moda|fashion show",
      "o festival|festival (music, film)", "o filme de ação|action film", "o filme romântico|romantic film", "o filme de terror|horror film", "o filme de fantasia|fantasy film", "o filme de espiões|spy film",
      "o anime|anime", "o Dia da Mãe|Mother's Day", "o Dia do Pai|Father's Day", "o Dia dos Namorados|Valentine's Day", "o Halloween|Halloween", "a prenda de casamento|wedding present",
      "a visita ao hospital|hospital visit",
    ] },
  ] },
  { title: "Describing", groups: [
    { key: "describing", label: "Describing words", words: [
      "grande|big", "pequeno|small", "bom|good", "mau|bad", "bonito|pretty / nice-looking", "novo|new / young",
      "velho|old", "quente|hot", "frio|cold", "caro|expensive", "barato|cheap", "cheio|full",
      "vazio|empty", "fácil|easy", "difícil|difficult", "rápido|fast", "lento|slow", "cansado|tired",
      "contente|pleased", "feliz|happy", "triste|sad", "simpático|friendly / nice", "giro|lovely / cute", "delicioso|delicious",
      "limpo|clean", "sujo|dirty", "alto|tall / high / loud", "baixo|short / low", "certo|right / correct", "errado|wrong",
      "igual|the same", "diferente|different", "último|last", "próximo|next", "perto|near", "longe|far",
      "ótimo|great", "feio|ugly", "forte|strong", "fraco|weak", "pesado|heavy", "leve|light (not heavy)",
      "comprido|long", "curto|short (not long)", "largo|wide", "estreito|narrow", "seco|dry", "molhado|wet",
      "claro / clara|light (colour)", "escuro / escura|dark", "calmo|quiet / calm", "barulhento|noisy", "interessante|interesting", "aborrecido|boring",
      "melhor|better", "pior|worse", "doce|sweet", "salgado|salty", "ocupado|busy", "prático|convenient / handy",
      "pouco prático|inconvenient", "divertido|fun", "animado|lively", "famoso|famous", "enérgico|energetic", "sozinho / sozinha|alone",
    ] },
    { key: "colours", label: "Colours", words: [
      "vermelho|red", "azul|blue", "amarelo|yellow", "verde|green", "castanho|brown", "roxo|purple",
      "cor-de-rosa|pink", "laranja|orange", "preto|black", "branco|white", "cinzento|grey",
    ] },
    { key: "feel", label: "How you feel", words: [
      "tenho fome|I'm hungry", "tenho sede|I'm thirsty", "tenho frio|I'm cold", "tenho calor|I'm hot", "tenho sono|I'm sleepy", "tenho pressa|I'm in a hurry",
      "tenho medo|I'm scared", "tenho razão|I'm right", "tenho saudades|I miss (you / it)", "estou bem|I'm fine", "estou cheio|I'm full", "estou atrasado|I'm late",
      "estou pronto|I'm ready", "estou com dores|I'm in pain", "estou com sorte|I'm in luck", "estou mal|I'm not well / I'm in a bad way", "que azar!|what bad luck!",
    ] },
    { key: "weather", label: "Weather and seasons", words: [
      "o tempo|weather / time", "está sol|it's sunny", "está calor|it's hot", "está frio|it's cold", "está a chover|it's raining", "a chuva|rain",
      "o vento|wind", "a nuvem|cloud", "o guarda-chuva|umbrella", "o céu|sky", "o nevoeiro|fog", "a tempestade|storm",
      "está bom tempo|the weather's nice", "está mau tempo|the weather's bad", "a primavera|spring", "o verão|summer", "o outono|autumn", "o inverno|winter",
      "o Natal|Christmas", "a Consoada|Christmas Eve dinner", "a passagem de ano|New Year's Eve", "o Ano Novo|New Year", "a Páscoa|Easter", "o feriado|public holiday",
      "as férias|holidays / vacation", "o São Martinho|St Martin's Day (11 November)", "as castanhas assadas|roast chestnuts", "as luzes de Natal|Christmas lights", "o mercado de Natal|Christmas market", "a festa|party / festival",
      "o aniversário|birthday", "Feliz Natal!|Merry Christmas!", "Bom Ano!|Happy New Year!", "a previsão do tempo|weather forecast", "as quatro estações|the four seasons",
    ] },
  ] },
];
(function () {
  const tagFor = {};
  window.PT_NAV_SECTIONS.forEach(s => s.groups.forEach(g => {
    g.words.forEach(w => { tagFor[w] = 'grp-' + g.key; });
    const grp = { key: 'grp-' + g.key, show: 'nav', label: g.label, tagQuery: 'grp-' + g.key };
    // Colours keeps the old Colours group's colour tiles and notes.
    const like = { colours: 'theme-colours' }[g.key] && window.PT_DRILL_GROUPS.find(x => x.key === 'theme-colours');
    if (like) { grp.colourTiles = like.colourTiles; grp.about = like.about; }
    window.PT_DRILL_GROUPS.push(grp);
  }));
  const done = {};
  Object.values(window.PT_DRILL_VOCAB).forEach(cat => (cat.items || []).forEach(item => {
    const k = item.pt + '|' + item.en;
    if (!tagFor[k] || done[k]) return;
    done[k] = true;
    item.tags = (item.tags || []).concat(tagFor[k]);
  }));
})();
