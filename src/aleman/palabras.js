// Todo el texto en alemán y español de los cuatro juegos. Sale de la web alemán.turel.es (ia4you/aleman); lo que se ha añadido está marcado.
// Si cambias una frase, hay que crear otra vez su voz (modelado/voces.py).

// ---------- La casa ---------- [id, artículo, palabra, español], ocho por habitación
export const CASA = [
  { id: 'salon', nombre: 'El salón', art: 'das', de: 'Wohnzimmer', cosas: [['sofa', 'das', 'Sofa', 'el sofá'], ['tisch', 'der', 'Tisch', 'la mesa'], ['lampe', 'die', 'Lampe', 'la lámpara'], ['regal', 'das', 'Regal', 'la estantería'], ['fernseher', 'der', 'Fernseher', 'la tele'], ['pflanze', 'die', 'Pflanze', 'la planta'], ['teppich', 'der', 'Teppich', 'la alfombra'], ['uhr', 'die', 'Uhr', 'el reloj']] },
  { id: 'agua', nombre: 'Cocina y baño', art: 'die', de: 'Küche', cosas: [['kuehlschrank', 'der', 'Kühlschrank', 'el frigorífico'], ['herd', 'der', 'Herd', 'la cocina (los fogones)'], ['waschmaschine', 'die', 'Waschmaschine', 'la lavadora'], ['badewanne', 'die', 'Badewanne', 'la bañera'], ['dusche', 'die', 'Dusche', 'la ducha'], ['toilette', 'die', 'Toilette', 'el váter'], ['waschbecken', 'das', 'Waschbecken', 'el lavabo'], ['spiegel', 'der', 'Spiegel', 'el espejo']] },
  { id: 'cuarto', nombre: 'El dormitorio', art: 'das', de: 'Schlafzimmer', cosas: [['bett', 'das', 'Bett', 'la cama'], ['schrank', 'der', 'Schrank', 'el armario'], ['stuhl', 'der', 'Stuhl', 'la silla'], ['kissen', 'das', 'Kissen', 'la almohada'], ['schluessel', 'der', 'Schlüssel', 'la llave'], ['fenster', 'das', 'Fenster', 'la ventana'], ['tuer', 'die', 'Tür', 'la puerta'], ['haus', 'das', 'Haus', 'la casa']] }
];

// ---------- El café ---------- lo que se pide va en acusativo. Zumo, panecillo, sopa y helado son añadidos
export const COSAS = [
  { id: 'kaffee', art: 'einen', de: 'Kaffee', es: 'un café', r: 'milch' }, { id: 'tee', art: 'einen', de: 'Tee', es: 'un té', r: 'milch' }, { id: 'wasser', art: 'ein', de: 'Wasser', es: 'un agua', r: 'noch' }, { id: 'kuchen', art: 'ein', de: 'Stück Kuchen', es: 'un trozo de tarta', r: 'noch' },
  { id: 'saft', art: 'einen', de: 'Saft', es: 'un zumo', r: 'noch' }, { id: 'broetchen', art: 'ein', de: 'Brötchen', es: 'un panecillo', r: 'noch' }, { id: 'suppe', art: 'eine', de: 'Suppe', es: 'una sopa', r: 'noch' }, { id: 'eis', art: 'ein', de: 'Eis', es: 'un helado', r: 'noch' }
];
export const DICE = { hola: ['Guten Tag! Was möchten Sie?', '¡Buenas! ¿Qué desea?'], milch: ['Gern! Mit Milch?', '¡Claro! ¿Con leche?'], noch: ['Gern! Sonst noch etwas?', '¡Claro! ¿Algo más?'], como: ['Wie bitte?', '¿Cómo dice?'] };
// Frases hechas: qué quieres decir, cómo se dice y qué te contestan
export const HECHAS = [
  { id: 'frei', es: '¿Está libre este sitio?', de: 'Ist hier noch frei?', r: ['Ja, klar!', '¡Sí, claro!'], al: 'principio' }, { id: 'setzen', es: '¿Me puedo sentar?', de: 'Darf ich mich setzen?', r: ['Ja, gern.', 'Sí, con gusto.'], al: 'principio' },
  { id: 'rechnung', es: 'La cuenta, por favor.', de: 'Die Rechnung, bitte.', r: ['Zusammen oder getrennt?', '¿Junto o por separado?'] }, { id: 'karte', es: '¿Puedo pagar con tarjeta?', de: 'Kann ich mit Karte zahlen?', r: ['Ja, natürlich.', 'Sí, claro.'] }, { id: 'stimmt', es: 'Quédese con el cambio.', de: 'Stimmt so.', r: ['Danke schön!', '¡Muchas gracias!'] }
];

// ---------- La gata ---------- adonde va (acusativo) y donde está (dativo)
export const SITIOS = [
  { id: 'auf-tisch', p: 'auf', ac: 'den', da: 'dem', de: 'Tisch', es: 'encima de la mesa' }, { id: 'unter-tisch', p: 'unter', ac: 'den', da: 'dem', de: 'Tisch', es: 'debajo de la mesa' },
  { id: 'auf-stuhl', p: 'auf', ac: 'den', da: 'dem', de: 'Stuhl', es: 'encima de la silla' }, { id: 'hinter-stuhl', p: 'hinter', ac: 'den', da: 'dem', de: 'Stuhl', es: 'detrás de la silla' },
  { id: 'auf-sofa', p: 'auf', ac: 'das', da: 'dem', de: 'Sofa', es: 'encima del sofá' }, { id: 'neben-sofa', p: 'neben', ac: 'das', da: 'dem', de: 'Sofa', es: 'al lado del sofá' }, { id: 'vor-sofa', p: 'vor', ac: 'das', da: 'dem', de: 'Sofa', es: 'delante del sofá' },
  { id: 'neben-lampe', p: 'neben', ac: 'die', da: 'der', de: 'Lampe', es: 'al lado de la lámpara' }
];
export const ponla = (s) => [`Setz die Katze ${s.p} ${s.ac} ${s.de}!`, `Pon la gata ${s.es}.`], esta = (s) => [`Die Katze sitzt ${s.p} ${s.da} ${s.de}.`, `La gata está ${s.es}.`];

// ---------- Las bolas de frases ---------- [alemán, español, palabra trampa]
export const FRASES = [
  { id: 'hola', nombre: 'Saludar', pie: 'Conocer a alguien', l: [['Wie heißt du?', '¿Cómo te llamas?', 'heißen'], ['Ich heiße Ana.', 'Me llamo Ana.', 'heißt'], ['Wie geht es dir?', '¿Qué tal estás?', 'dich'], ['Mir geht es gut.', 'Estoy bien.', 'Mich'], ['Woher kommst du?', '¿De dónde eres?', 'kommt'], ['Ich komme aus Spanien.', 'Soy de España.', 'kommst'], ['Ich wohne in Berlin.', 'Vivo en Berlín.', 'wohnt'], ['Was machst du beruflich?', '¿A qué te dedicas?', 'macht']] },
  { id: 'casa', nombre: 'En casa', pie: 'La rutina de cada día', l: [['Wir frühstücken zusammen.', 'Desayunamos juntos.', 'frühstückt'], ['Ich trinke morgens Kaffee.', 'Por las mañanas tomo café.', 'trinkt'], ['Mein Bruder kocht heute.', 'Hoy cocina mi hermano.', 'Meine'], ['Ich dusche am Abend.', 'Me ducho por la noche.', 'den'], ['Die Küche ist sehr klein.', 'La cocina es muy pequeña.', 'Der'], ['Kannst du den Tisch decken?', '¿Puedes poner la mesa?', 'dem'], ['Wer bringt den Müll raus?', '¿Quién saca la basura?', 'der'], ['Wir wohnen im dritten Stock.', 'Vivimos en el tercer piso.', 'wohnt']] },
  { id: 'comp', nombre: 'De compras', pie: 'Preguntar precios y pagar', l: [['Was kostet das?', '¿Cuánto cuesta esto?', 'kosten'], ['Die Rechnung, bitte.', 'La cuenta, por favor.', 'Der'], ['Ich nehme den Kuchen.', 'Tomaré la tarta.', 'dem'], ['Das ist mir zu teuer.', 'Esto es demasiado caro para mí.', 'mich'], ['Brauchen Sie eine Tüte?', '¿Necesita una bolsa?', 'einen'], ['Kann ich mit Karte zahlen?', '¿Puedo pagar con tarjeta?', 'kannst'], ['Wo finde ich die Milch?', '¿Dónde encuentro la leche?', 'der'], ['Ich möchte einen Kaffee, bitte.', 'Quiero un café, por favor.', 'ein']] },
  { id: 'viaje', nombre: 'Por la ciudad', pie: 'Orientarse y viajar', l: [['Gehen Sie geradeaus.', 'Siga recto.', 'Geht'], ['Wo ist der Bahnhof?', '¿Dónde está la estación?', 'die'], ['Der Zug hat Verspätung.', 'El tren lleva retraso.', 'Die'], ['Wie komme ich zum Museum?', '¿Cómo llego al museo?', 'zur'], ['Wann fährt der nächste Bus?', '¿Cuándo sale el próximo autobús?', 'fahrt'], ['Ist das Frühstück inklusive?', '¿El desayuno está incluido?', 'Der'], ['Ich habe ein Zimmer reserviert.', 'He reservado una habitación.', 'reservieren'], ['Können Sie mir den Weg zeigen?', '¿Me puede indicar el camino?', 'mich']] },
  { id: 'ocio', nombre: 'Tiempo libre', pie: 'Quedar y hacer planes', l: [['Wie spät ist es?', '¿Qué hora es?', 'sind'], ['Hast du heute Zeit?', '¿Tienes tiempo hoy?', 'Hat'], ['Ich lese gern Bücher.', 'Me gusta leer libros.', 'liest'], ['Treffen wir uns um acht?', '¿Quedamos a las ocho?', 'euch'], ['Wollen wir ins Kino gehen?', '¿Vamos al cine?', 'im'], ['Kommst du zu meiner Party?', '¿Vienes a mi fiesta?', 'meine'], ['Leider habe ich keine Zeit.', 'Por desgracia no tengo tiempo.', 'kein'], ['Was machst du am Wochenende?', '¿Qué haces el fin de semana?', 'macht']] }
];

// Cada voz: [archivo, texto, quién la dice]. Las usa modelado/voces.py
export const pedida = (c) => `Ich hätte gern ${c.art} ${c.de}.`;
export const voces = () => [
  ...CASA.flatMap((h) => h.cosas.map(([id, art, de]) => [`casa-${id}`, `${art} ${de}`, 'ella'])),
  ...COSAS.map((c) => [`cafe-${c.id}`, pedida(c), 'ella']), ...Object.entries(DICE).map(([k, [de]]) => [`cafe-${k}`, de, 'camarero']), ...HECHAS.flatMap((h) => [[`cafe-${h.id}`, h.de, 'ella'], [`cafe-${h.id}-r`, h.r[0], 'camarero']]),
  ...SITIOS.flatMap((s) => [[`gata-${s.id}`, ponla(s)[0], 'ella'], [`gata-${s.id}-ya`, esta(s)[0], 'ella']]), ...FRASES.flatMap((f) => f.l.map(([de], i) => [`frases-${f.id}${i}`, de, 'ella']))
];
