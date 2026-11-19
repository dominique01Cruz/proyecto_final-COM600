const mongoose = require('mongoose');

const URI = process.env.MONGODB_URI || 'mongodb://rapidfood:rapidfood_dev_pwd@localhost:27017/rapidfood?authSource=admin';

const RESTAURANTES_BOLIVIA = [
  // ==========================================
  // LA PAZ
  // ==========================================
  {
    nombre: 'Paceña La Salteña',
    ciudad: 'La Paz',
    cocina: 'Salteñas & Tradicional',
    descripcion: 'Salteñas tradicionales paceñas horneadas diariamente con masa crocante y caldo jugoso.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Salteña Tradicional de Carne', precio: 12.00, stock: 90, disponible: true, descripcion: 'Salteña clásica de res con papa, arvejas y huevo duro.' },
      { nombre: 'Salteña de Pollo', precio: 12.00, stock: 85, disponible: true, descripcion: 'Salteña jugosa de pechuga de pollo desmenuzada y caldo sazonado.' },
      { nombre: 'Salteña de Hoja', precio: 10.00, stock: 60, disponible: true, descripcion: 'Especialidad vegetariana al horno con masa dorada.' }
    ]
  },
  {
    nombre: 'Popular Cocina Boliviana',
    ciudad: 'La Paz',
    cocina: 'Cocina Contemporánea',
    descripcion: 'Menús rotativos de cocina boliviana contemporánea con técnicas de vanguardia.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Thimpu de Res Tradicional', precio: 45.00, stock: 40, disponible: true, descripcion: 'Carne de res tierna cocinada a fuego lento con repollo, papa y ají amarillo.' },
      { nombre: 'Pipián de Pollo', precio: 38.00, stock: 35, disponible: true, descripcion: 'Pollo en salsa cremosa de maní tostado y especias andinas.' },
      { nombre: 'Escabeche de Vegetales', precio: 28.00, stock: 30, disponible: true, descripcion: 'Vegetales andinos en escabeche aromático de vinagre y hierbas locales.' }
    ]
  },
  {
    nombre: 'Mi Chola',
    ciudad: 'La Paz',
    cocina: 'Comida Criolla Paceña',
    descripcion: 'Sabores tradicionales paceños, choclos tiernos, quesillo frito e ispis del lago Titicaca.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Plato Paceño Monumental', precio: 42.00, stock: 50, disponible: true, descripcion: 'Choclo dulce, habas tiernas cocidas, papa cocida, queso criollo frito y llajwa.' },
      { nombre: 'Quesumacha', precio: 36.00, stock: 30, disponible: true, descripcion: 'Habas salteadas con cebolla, queso derretido y salsa cremosa de ají amarillo.' },
      { nombre: 'Ispis Fritos con Totora', precio: 38.00, stock: 35, disponible: true, descripcion: 'Pececillos ispis crocantes del lago Titicaca acompañados de mote y chuño.' }
    ]
  },
  {
    nombre: 'Gustu',
    ciudad: 'La Paz',
    cocina: 'Alta Cocina Boliviana',
    descripcion: 'Alta cocina boliviana galardonada internacionalmente basada en ingredientes nativos y silvestres.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Menú Degustación Nativo (5 Pasos)', precio: 120.00, stock: 25, disponible: true, descripcion: 'Paseo gastronómico por los pisos ecológicos de Bolivia.' },
      { nombre: 'Trucha del Lago con Quinua Real', precio: 68.00, stock: 30, disponible: true, descripcion: 'Trucha fresca del Titicaca sellada con costra de quinua andina y emulsión de hierbas.' },
      { nombre: 'Llama Braseada a Baja Temperatura', precio: 75.00, stock: 20, disponible: true, descripcion: 'Corte magro de llama cocido 24 horas con reducción de frutos silvestres.' }
    ]
  },
  {
    nombre: 'Ali Pacha',
    ciudad: 'La Paz',
    cocina: 'Alta Cocina Vegana',
    descripcion: 'Alta cocina vegetal de autor con menús degustación de 3, 5 y 7 pasos en el centro paceño.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Menú Degustación (3 Pasos)', precio: 65.00, stock: 30, disponible: true, descripcion: 'Tres tiempos de cocina botánica de autor con tubérculos y flores comestibles.' },
      { nombre: 'Menú Degustación (5 Pasos)', precio: 95.00, stock: 25, disponible: true, descripcion: 'Cinco tiempos que exploran la biodiversidad vegetal de los Andes y Amazonía.' },
      { nombre: 'Menú Degustación (7 Pasos)', precio: 130.00, stock: 20, disponible: true, descripcion: 'La experiencia sensorial completa de alta cocina vegetal de Bolivia.' }
    ]
  },
  {
    nombre: 'Ángelo Colonial',
    ciudad: 'La Paz',
    cocina: 'Criolla & Pique Macho',
    descripcion: 'Ambiente bohemio y colonial en la calle Jaén con pique a lo macho, platos criollos y postres caseros.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Pique a lo Macho Tradicional', precio: 58.00, stock: 45, disponible: true, descripcion: 'Lomo picado jugoso, salchicha vienesa, papas crocantes, huevo cocido, tomate y locoto.' },
      { nombre: 'Plato Criollo Colonial', precio: 42.00, stock: 35, disponible: true, descripcion: 'Combinación tradicional de carnes criollas marinadas y guarniciones vallunas.' },
      { nombre: 'Postres Caseros de la Casa', precio: 18.00, stock: 50, disponible: true, descripcion: 'Dulces tradicionales de convento paceño con miel de caña.' }
    ]
  },

  // ==========================================
  // COCHABAMBA
  // ==========================================
  {
    nombre: 'El Palacio del Silpancho',
    ciudad: 'Cochabamba',
    cocina: 'Silpanchos & Trancapechos',
    descripcion: 'El templo valluno del silpancho tradicional y los famosos trancapechos cochabambinos.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Silpancho Tradicional', precio: 35.00, stock: 80, disponible: true, descripcion: 'Fina carne apanada gigante sobre cama de arroz blanco, papas doradas, dos huevos fritos y sarza fresca.' },
      { nombre: 'Trancapecho Especial', precio: 24.00, stock: 95, disponible: true, descripcion: 'Sándwich monumental con pan sarnita, silpancho, arroz, papas, huevo frito y ensalada criolla.' },
      { nombre: 'Silpancho de Pollo', precio: 32.00, stock: 50, disponible: true, descripcion: 'Versión especial de pechuga apanada crocante con la guarnición completa.' }
    ]
  },
  {
    nombre: 'Casa de Campo',
    ciudad: 'Cochabamba',
    cocina: 'Comida Valluna',
    descripcion: 'Auténtica gastronomía del valle cochabambino: pique macho, chicharrón, pampaku y platos típicos.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Pique Macho Valluno', precio: 58.00, stock: 55, disponible: true, descripcion: 'El rey de la gastronomía valluna con carne tierna, salchicha, papas, huevo y locoto.' },
      { nombre: 'Chicharrón Cochabambino', precio: 50.00, stock: 45, disponible: true, descripcion: 'Costillitas de cerdo doradas en pailas de cobre con mote, papa cocida y llajwa.' },
      { nombre: 'Pampaku Tradicional', precio: 55.00, stock: 35, disponible: true, descripcion: 'Carnes asadas en fosa subterránea a la leña con camote, plátano y choclo.' }
    ]
  },
  {
    nombre: 'Chicharrones de Doña Anita',
    ciudad: 'Cochabamba',
    cocina: 'Chicharrones Tradicionales',
    descripcion: 'La tradición dominical valluna: chicharrón de cerdo en pailas, mote pelado, papa con cáscara y llajwa.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Chicharrón de Cerdo con Mote', precio: 52.00, stock: 65, disponible: true, descripcion: 'Carne y costillas de cerdo crocantes por fuera y tiernas por dentro servidas con mote.' },
      { nombre: 'Papa con Cáscara y Llajwa', precio: 15.00, stock: 120, disponible: true, descripcion: 'Porción clásica de papas cocidas al punto y llajwa molida en batán de piedra.' },
      { nombre: 'Costillitas de Cerdo Crocantes', precio: 56.00, stock: 40, disponible: true, descripcion: 'Costillar seleccionado dorado a la paila con cuerillo crocante.' }
    ]
  },
  {
    nombre: 'La Estancia',
    ciudad: 'Cochabamba',
    cocina: 'Carnes & Parrillada',
    descripcion: 'Carnes a la parrilla con cortes tradicionales a las brasas de quebracho blanco.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Parrillada Criolla Completa', precio: 78.00, stock: 35, disponible: true, descripcion: 'Cortes de bife de chorizo, tira de asado, morcilla, chorizo y guarniciones.' },
      { nombre: 'Bife de Chorizo a la Brasa', precio: 68.00, stock: 40, disponible: true, descripcion: 'Corte de 400g madurado cocido al punto en brasas de carbón.' },
      { nombre: 'Cortes Tradicionales al Carbón', precio: 62.00, stock: 40, disponible: true, descripcion: 'Selección de asado de tira servido con papas fritas y ensalada fresca.' }
    ]
  },
  {
    nombre: 'Paprika',
    ciudad: 'Cochabamba',
    cocina: 'Cocina de Autor',
    descripcion: 'Cocina nacional e internacional de autor en un ambiente acogedor y moderno.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Plato de Autor Paprika', precio: 65.00, stock: 30, disponible: true, descripcion: 'Fusión de carnes selectas con reducciones de especias y papas andinas.' },
      { nombre: 'Risotto Criollo con Hongos Nativos', precio: 52.00, stock: 35, disponible: true, descripcion: 'Arroz cremoso con hongos silvestres bolivianos y queso madurado.' },
      { nombre: 'Postre de Autor Paprika', precio: 24.00, stock: 45, disponible: true, descripcion: 'Creación dulce del chef con texturas de cacao y frutas de temporada.' }
    ]
  },

  // ==========================================
  // TARIJA
  // ==========================================
  {
    nombre: 'Saice Don Ñato',
    ciudad: 'Tarija',
    cocina: 'Saice Chapaco Tradicional',
    descripcion: 'El legendario saice chapaco tradicional tarijeño, servido con fideo corbata, chuño y sarza fresca.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Saice Chapaco Tradicional', precio: 32.00, stock: 90, disponible: true, descripcion: 'Carne picada en suculento ahogado de ají colorado, fideo corbatita, chuño y ensalada criolla.' },
      { nombre: 'Ranga Ranga Don Ñato', precio: 28.00, stock: 50, disponible: true, descripcion: 'Panza de res tierna en salsa amarilla con papas y cebolla fresca.' },
      { nombre: 'Picante Chapaco Tradicional', precio: 35.00, stock: 45, disponible: true, descripcion: 'Guiso picante de pollo criollo y carne con chuño phuti.' }
    ]
  },
  {
    nombre: 'La Pastora',
    ciudad: 'Tarija',
    cocina: 'Comida Típica Tarijeña',
    descripcion: 'Gastronomía tarijeña auténtica: saice, ranga, picante mixto, chancho a la olla y sopa de maní.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Saice Tarijeño de la Casa', precio: 30.00, stock: 65, disponible: true, descripcion: 'Saice chapaco con fideo, chuño y carne picada en jugo sazonado.' },
      { nombre: 'Ranga Ranga Criolla', precio: 28.00, stock: 45, disponible: true, descripcion: 'Tradicional ranga tarijeña con papa cocida y salsa de ají amarillo.' },
      { nombre: 'Picante Mixto', precio: 40.00, stock: 40, disponible: true, descripcion: 'Pollo y carne en ají colorado con chuño y fideo.' },
      { nombre: 'Chancho a la Olla', precio: 46.00, stock: 35, disponible: true, descripcion: 'Cerdo cocinado a fuego lento en sus propios jugos con papas y mote.' },
      { nombre: 'Sopa de Maní Tradicional', precio: 22.00, stock: 60, disponible: true, descripcion: 'Clásica sopa espesa de maní con costillitas, verduras y papas pay crocantes.' }
    ]
  },
  {
    nombre: 'Casona del Molino',
    ciudad: 'Tarija',
    cocina: 'Platos Típicos & Carnes',
    descripcion: 'Casona colonial con platos típicos tarijeños: saice, ranga ranga, chancao y carnes a las brasas.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Saice de la Casona', precio: 34.00, stock: 55, disponible: true, descripcion: 'Saice gourmet preparado según la receta colonial de San Lorenzo.' },
      { nombre: 'Ranga Ranga Tradicional', precio: 30.00, stock: 45, disponible: true, descripcion: 'Panza de res tierna picada con papa y ají amarillo tarijeño.' },
      { nombre: 'Chancao de Pollo', precio: 36.00, stock: 40, disponible: true, descripcion: 'Pollo cocinado al vapor en caldo sazonado con cebollas, arvejas y ají.' },
      { nombre: 'Carnes a la Brasa Chapacas', precio: 62.00, stock: 35, disponible: true, descripcion: 'Asado a la parrilla con chimichurri casero y ensalada del huerto.' }
    ]
  },
  {
    nombre: 'El Asador Chaqueño',
    ciudad: 'Tarija',
    cocina: 'Asados & Chancho a la Cruz',
    descripcion: 'El auténtico sabor del Gran Chaco: chancho a la cruz a fuego lento de leña y cortes a la parrilla.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Chancho a la Cruz Tradicional', precio: 62.00, stock: 50, disponible: true, descripcion: 'Cerdo asado a la cruz durante 5 horas con leña de quebracho, cuero crocante y mote.' },
      { nombre: 'Cortes de Carne a la Parrilla', precio: 65.00, stock: 40, disponible: true, descripcion: 'Costillar y cuadril jugoso con sal gruesa y mandioca.' },
      { nombre: 'Costillar Chaqueño a la Brasa', precio: 58.00, stock: 35, disponible: true, descripcion: 'Costillas tiernas doradas a las brasas con limón y yuca frita.' }
    ]
  },
  {
    nombre: 'Empanadas Vicky',
    ciudad: 'Tarija',
    cocina: 'Pastelería & Empanadas',
    descripcion: 'Famosas empanadas blanqueadas y pastelitos tradicionales de la repostería chapaca.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Empanadas Blanqueadas (Docena)', precio: 36.00, stock: 80, disponible: true, descripcion: 'Empanadas tradicionales con dulce de cayote y blanqueado de merengue horneado.' },
      { nombre: 'Empanadas Blanqueadas (Media Docena)', precio: 20.00, stock: 90, disponible: true, descripcion: 'Seis unidades de las clásicas empanadas tarijeñas dulces.' },
      { nombre: 'Pastelitos Tradicionales (x6)', precio: 18.00, stock: 100, disponible: true, descripcion: 'Pastelitos dorados rellenos de queso y dulce criollo.' }
    ]
  },

  // ==========================================
  // SANTA CRUZ
  // ==========================================
  {
    nombre: 'El Aljibe Comida Típica',
    ciudad: 'Santa Cruz',
    cocina: 'Comida Típica Oriental',
    descripcion: 'Museo y restaurante tradicional cruceño: majaditos, keperí al horno, locro, patasca y pescados de río.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Majadito de Charque', precio: 38.00, stock: 70, disponible: true, descripcion: 'Arroz con charque de res tostado, plátano frito y huevo estrellado.' },
      { nombre: 'Majadito de Pato', precio: 42.00, stock: 50, disponible: true, descripcion: 'Arroz con carne tierna de pato criollo marinada en urucú.' },
      { nombre: 'Keperí al Horno', precio: 48.00, stock: 55, disponible: true, descripcion: 'Corte de keperí horneado durante 6 horas hasta deshacerse, con arroz con queso y yuca.' },
      { nombre: 'Locro de Gallina', precio: 32.00, stock: 50, disponible: true, descripcion: 'Sopa espesa y reconfortante de gallina criolla con arroz y plátano verde.' },
      { nombre: 'Patasca Cruceña', precio: 30.00, stock: 40, disponible: true, descripcion: 'Sopa caliente de maíz pelado gigante y cabeza de cerdo sazonada con cebollín.' },
      { nombre: 'Pipián de Pollo Oriental', precio: 36.00, stock: 45, disponible: true, descripcion: 'Pollo en salsa espesa de maní tostado y ají amarillo con arroz blanco.' },
      { nombre: 'Chicharrón de Lagarto', precio: 55.00, stock: 30, disponible: true, descripcion: 'Bocados tiernos y crocantes de carne magra de lagarto con yuca frita.' },
      { nombre: 'Surubí a la Plancha', precio: 58.00, stock: 35, disponible: true, descripcion: 'Filete de pescado surubí de río a la plancha con limón y ensalada fresca.' }
    ]
  },
  {
    nombre: 'La Casa del Camba',
    ciudad: 'Santa Cruz',
    cocina: 'Tradición Cruceña',
    descripcion: 'El ícono de la gastronomía cruceña: majadito, keperí, locro carretero, sonso, cuñapé y buffet oriental.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Majadito Tostado Tradicional', precio: 40.00, stock: 80, disponible: true, descripcion: 'Majadito seco con charque cruceño, huevo frito y plátano maduro.' },
      { nombre: 'Keperí al Horno con Arroz con Queso', precio: 50.00, stock: 65, disponible: true, descripcion: 'Carne jugosa y suave con arroz cremoso rebosante de queso y yuca hervida.' },
      { nombre: 'Locro Carretero', precio: 34.00, stock: 55, disponible: true, descripcion: 'Sopa tradicional de charque desmenuzado, arroz y huevo escalfado.' },
      { nombre: 'Sonso a la Brasa', precio: 18.00, stock: 90, disponible: true, descripcion: 'Yuca amasada con abundante queso criollo dorada en palos a la brasa.' },
      { nombre: 'Cuñapé Caliente (x4)', precio: 16.00, stock: 150, disponible: true, descripcion: 'Panecillos horneados al instante de almidón de yuca y queso derretido.' },
      { nombre: 'Buffet de Comida Típica Oriental', precio: 85.00, stock: 40, disponible: true, descripcion: 'Degustación ilimitada de todos los platos típicos cruceños.' }
    ]
  },
  {
    nombre: 'Rincón Vallegrandino',
    ciudad: 'Santa Cruz',
    cocina: 'Valles Cruceños',
    descripcion: 'Platos típicos de los valles cruceños: k\'jaras, chicharrón de cerdo y asadito colorado.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'K\'jaras Vallegrandinas', precio: 45.00, stock: 50, disponible: true, descripcion: 'Cuerillo de cerdo crocante y chuleta a la brasa con papa, mote y llajwa.' },
      { nombre: 'Chicharrón Vallegrandino', precio: 48.00, stock: 45, disponible: true, descripcion: 'Costillas y carne doradas al estilo de los valles con mote caliente.' },
      { nombre: 'Asadito Colorado Tradicional', precio: 35.00, stock: 55, disponible: true, descripcion: 'Tortitas de carne molida sazonada con urucú, cebolla y yuca frita.' }
    ]
  },
  {
    nombre: 'Hapo (by Camila Lechín)',
    ciudad: 'Santa Cruz',
    cocina: 'Cocina de Autor Cruceña',
    descripcion: 'Cocina de autor contemporánea creada por Camila Lechín con ingredientes nativos de la Amazonía y Chiquitanía.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Menú de Autor Hapo con Ingredientes Locales', precio: 78.00, stock: 30, disponible: true, descripcion: 'Propuesta gastronómica creativa basada en frutos y pesca silvestre boliviana.' },
      { nombre: 'Pesca del Río con Yuca Tostada', precio: 68.00, stock: 35, disponible: true, descripcion: 'Pescado fresco amazónico con puré rústico de yuca y reducción de asaí.' },
      { nombre: 'Postre Amazónico de Cacao Silvestre', precio: 28.00, stock: 40, disponible: true, descripcion: 'Ganache de cacao boliviano de origen silvestre con crocante de castaña.' }
    ]
  },
  {
    nombre: 'Jarana (by Inés España)',
    ciudad: 'Santa Cruz',
    cocina: 'Fusión Boliviana',
    descripcion: 'Cocina fusión boliviana e internacional de alta escuela por la chef Inés España.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Cocina Fusión Jarana', precio: 80.00, stock: 35, disponible: true, descripcion: 'Creación insignia de la chef integrando ajíes locales y cocina internacional.' },
      { nombre: 'Tiradito de Trucha y Maracuyá', precio: 55.00, stock: 40, disponible: true, descripcion: 'Láminas finas de trucha con leche de tigre tropical y choclo crujiente.' },
      { nombre: 'Lomo Saltado Fusión Criolla', precio: 68.00, stock: 45, disponible: true, descripcion: 'Lomo salteado al wok con cebollas moradas, tomate, papas y arroz con choclo.' }
    ]
  },

  // ==========================================
  // SUCRE (CHUQUISACA)
  // ==========================================
  {
    nombre: 'Salteñería El Patio',
    ciudad: 'Sucre',
    cocina: 'Salteñas Sucrenses',
    descripcion: 'Las salteñas más afamadas de la capital: masa dorada dulce y relleno caldoso con ají chuquisaqueño.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Salteñas Tradicionales Sucrenses de Carne', precio: 12.00, stock: 110, disponible: true, descripcion: 'Salteña clásica de res con masa dulce tostada y caldo aromático.' },
      { nombre: 'Salteñas de Pollo Sucrense', precio: 12.00, stock: 100, disponible: true, descripcion: 'Relleno jugoso de pollo con arvejas, aceituna y huevo duro.' },
      { nombre: 'Salteña Especial Extra Picante', precio: 14.00, stock: 65, disponible: true, descripcion: 'Para los amantes del ají colorado de Padilla con caldo picante intenso.' }
    ]
  },
  {
    nombre: 'El Paso de los Abuelos',
    ciudad: 'Sucre',
    cocina: 'Salteñas & Empanadas',
    descripcion: 'Tradición repostera chuquisaqueña: salteñas caseras y empanadas coloniales de Santa Clara.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Salteñas Tradicionales de la Casa', precio: 11.00, stock: 90, disponible: true, descripcion: 'Salteña horneada a leña con caldo suave y masa crocante.' },
      { nombre: 'Empanadas Tradicionales de Queso', precio: 9.00, stock: 80, disponible: true, descripcion: 'Empanada frita y esponjosa rellena de queso criollo derretido.' },
      { nombre: 'Empanadas de Santa Clara', precio: 10.00, stock: 70, disponible: true, descripcion: 'Histórica empanada chuquisaqueña horneada con masa hojaldrada y pollo picado.' }
    ]
  },
  {
    nombre: 'El Huerto',
    ciudad: 'Sucre',
    cocina: 'Parrilla & Mondongo',
    descripcion: 'Elegante restaurante campestre en Sucre: mondongo, chorizo chuquisaqueño, carnes a la parrilla y cocina internacional.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Mondongo Chuquisaqueño Tradicional', precio: 48.00, stock: 55, disponible: true, descripcion: 'Carne de cerdo en ají colorado de Padilla, mote cocido con ají amarillo y cuerillo crocante.' },
      { nombre: 'Chorizo Chuquisaqueño', precio: 42.00, stock: 65, disponible: true, descripcion: 'Chorizos criollos artesanales con ensalada de lechuga, cebolla, tomate y panecillo.' },
      { nombre: 'Carnes a la Parrilla al Carbón', precio: 65.00, stock: 45, disponible: true, descripcion: 'Bife y cuadril seleccionados con ensaladas del huerto orgánico.' },
      { nombre: 'Cocina Internacional del Chef', precio: 60.00, stock: 35, disponible: true, descripcion: 'Plato contemporáneo que combina sabores europeos con ingredientes locales.' }
    ]
  },
  {
    nombre: 'Nativa',
    ciudad: 'Sucre',
    cocina: 'Neo Bistró Boliviano',
    descripcion: 'Neo bistró de cocina boliviana contemporánea con ingredientes de los valles y alturas de Chuquisaca.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Degustación Neo Bistró Contemporáneo', precio: 72.00, stock: 30, disponible: true, descripcion: 'Menú de cuatro pasos inspirado en los valles de Chuquisaca.' },
      { nombre: 'Pato Confitado en Reducción de Ají', precio: 64.00, stock: 35, disponible: true, descripcion: 'Pierna de pato crocante con salsa brillante de ají dulce y puré de camote.' },
      { nombre: 'Tartar de Res con Hierbas Silvestres', precio: 46.00, stock: 30, disponible: true, descripcion: 'Carne magra fresca cortada a cuchillo con alcaparras locales y yema curada.' }
    ]
  },
  {
    nombre: 'La Taverne',
    ciudad: 'Sucre',
    cocina: 'Cocina Francesa & Carnes',
    descripcion: 'Espacio elegante en la Alianza Francesa: cocina francesa clásica, mariscos, carnes nobles y postres finos.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Filet Mignon a la Pimienta Negra', precio: 72.00, stock: 35, disponible: true, descripcion: 'Medallón de lomo tierno con salsa cremosa de pimienta verde y papas dauphinoise.' },
      { nombre: 'Cazuela de Mariscos Gratinada', precio: 68.00, stock: 30, disponible: true, descripcion: 'Camarones y calamares horneados en salsa bechamel con queso gratín.' },
      { nombre: 'Crêpe Suzette Tradicional', precio: 26.00, stock: 45, disponible: true, descripcion: 'Crêpes finos flameados al licor de naranja con helado artesanal de vainilla.' }
    ]
  },
  {
    nombre: 'Espacio Cultural Orígenes',
    ciudad: 'Sucre',
    cocina: 'Cena Show & Platos Chuquisaqueños',
    descripcion: 'Cenas show con platos tradicionales chuquisaqueños: mondongo, q\'oqo de pollo, fritanga y cocina gourmet.',
    destacado: 1,
    activo: true,
    menu: [
      { nombre: 'Mondongo Chuquisaqueño Típico', precio: 50.00, stock: 50, disponible: true, descripcion: 'Plato bandera de Sucre: cerdo en ají colorado, mote con palillo y cuerillo crocante.' },
      { nombre: 'Q\'oqo de Pollo Tradicional', precio: 45.00, stock: 45, disponible: true, descripcion: 'Pollo cocinado en salsa suave de arvejas y ají dulce con papas y arroz.' },
      { nombre: 'Fritanga Sucrense con Ají Colorado', precio: 48.00, stock: 45, disponible: true, descripcion: 'Costillitas de cerdo tiernas bañadas en ají colorado con mote pelado y chuño.' },
      { nombre: 'Cena Show Gourmet Tradicional', precio: 95.00, stock: 60, disponible: true, descripcion: 'Menú degustación chuquisaqueño de tres tiempos con acceso al show folklórico.' }
    ]
  }
];

async function main() {
  console.log('Conectando a MongoDB en:', URI.replace(/:[^:@]+@/, ':****@'));
  await mongoose.connect(URI, { serverSelectionTimeoutMS: 10000 });
  const col = mongoose.connection.db.collection('restaurantes');

  console.log(`Upserting ${RESTAURANTES_BOLIVIA.length} restaurantes bolivianos icónicos...`);

  for (const r of RESTAURANTES_BOLIVIA) {
    const menuConIds = r.menu.map((p) => ({
      _id: new mongoose.Types.ObjectId(),
      nombre: p.nombre,
      precio: p.precio,
      stock: p.stock || 50,
      disponible: true,
      descripcion: p.descripcion || `Especialidad de ${r.nombre}`
    }));

    await col.updateOne(
      { nombre: r.nombre, ciudad: r.ciudad },
      {
        $set: {
          nombre: r.nombre,
          ciudad: r.ciudad,
          cocina: r.cocina,
          descripcion: r.descripcion,
          destacado: 1,
          activo: true,
          menu: menuConIds,
          updatedAt: new Date()
        },
        $setOnInsert: {
          createdAt: new Date()
        }
      },
      { upsert: true }
    );
    console.log(`✓ [${r.ciudad}] ${r.nombre} (${r.menu.length} platos)`);
  }

  // Asegurar índices compuestos
  await col.createIndex({ destacado: -1, nombre: 1 });
  await col.createIndex({ ciudad: 1 });
  await col.createIndex({ cocina: 1 });

  console.log('\nSeed de platos y restaurantes reales completado con éxito!');
  await mongoose.disconnect();
  process.exit(0);
}

main().catch((err) => {
  console.error('Error durante el seed:', err);
  process.exit(1);
});

