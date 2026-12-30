// Datos del recorrido. Coordenadas en metros: x hacia el este, y hacia el norte.
// Medidas y precios leídos en ikea.com/es el 30-12-2026. Para cambiar un precio, edita "precio".
export const FECHA = '30-12-2026';
const U = 'https://www.ikea.com/es/es/p/';
// id: nombre de la pieza en Blender. giro en grados (0 = mira al sur). grupo: solo uno puesto a la vez.
export const MUEBLES = [
  {id:'kivik', zona:'salon', grupo:'sofa', nombre:'KIVIK', tipo:'Sofá de 3 plazas, Tibbleby beis/gris', med:'228 × 95 × 83 cm', precio:429, url:U+'kivik-sofa-3-plazas-tibbleby-beis-gris-s49440597/', x:2.0, y:2.57, giro:0, on:1, pared:1},
  {id:'glostad', zona:'salon', grupo:'sofa', nombre:'GLOSTAD', tipo:'Sofá de 3 plazas, Knisa gris oscuro', med:'178 × 78 × 68 cm', precio:199, url:U+'glostad-sofa-3-plazas-knisa-gris-oscuro-40573285/', x:2.0, y:2.65, giro:0, pared:1},
  {id:'listerby', zona:'salon', grupo:'centro', nombre:'LISTERBY', tipo:'Mesa de centro, chapa de haya marrón oscuro', med:'Ø 90 × 37 cm', precio:169, url:U+'listerby-mesa-centro-marron-oscuro-chapa-haya-40562244/', x:2.05, y:1.42, giro:0, on:1},
  {id:'lack', zona:'salon', grupo:'centro', nombre:'LACK', tipo:'Mesa de centro, blanco', med:'90 × 55 × 45 cm', precio:19.99, url:U+'lack-mesa-centro-blanco-90449905/', x:2.05, y:1.42, giro:0},
  {id:'stoense', zona:'salon', nombre:'STOENSE', tipo:'Alfombra de pelo corto, hueso', med:'200 × 300 cm', precio:129, url:U+'stoense-alfombra-pelo-corto-hueso-20426808/', x:2.1, y:1.5, giro:0, on:1, plano:1},
  {id:'besta', zona:'salon', nombre:'BESTÅ', tipo:'Mueble TV, blanco/Lappviken blanco', med:'180 × 42 × 38 cm', precio:135, url:U+'besta-mueble-tv-blanco-lappviken-blanco-s89330691/', x:2.75, y:.12, giro:191.9, on:1, pared:1},
  {id:'strandmon', zona:'salon', nombre:'STRANDMON', tipo:'Sillón orejero, Nordvalla gris oscuro', med:'82 × 96 × 101 cm', precio:199, url:U+'strandmon-sillon-orejero-nordvalla-gris-oscuro-20343224/', x:1.05, y:.42, giro:130, on:1},
  {id:'hektar', zona:'salon', nombre:'HEKTAR', tipo:'Lámpara de pie, gris oscuro', med:'181 cm de alto', precio:69.99, url:U+'hektar-lampara-pie-gris-oscuro-00215307/', x:.5, y:2.72, giro:30, on:1},
  {id:'kallax', zona:'salon', nombre:'KALLAX', tipo:'Estantería, blanco (separa salón y comedor)', med:'77 × 39 × 147 cm', precio:54.99, url:U+'kallax-estanteria-blanco-80275887/', x:3.78, y:2.66, giro:90, on:1},
  {id:'lisabo_mesa', zona:'comedor', nombre:'LISABO', tipo:'Mesa, chapa de fresno', med:'140 × 78 × 74 cm', precio:139, url:U+'lisabo-mesa-chapa-fresno-70294339/', x:6.7, y:1.7, giro:0, on:1},
  {id:'lisabo_sillas', zona:'comedor', nombre:'LISABO, 4 sillas', tipo:'Silla de fresno, 49 € cada una', med:'46 × 51 × 80 cm', precio:196, url:U+'lisabo-silla-fresno-00457235/', x:6.7, y:1.7, giro:0, on:1},
  {id:'sinnerlig', zona:'comedor', nombre:'SINNERLIG', tipo:'Lámpara de techo, bambú', med:'Ø 50 × 54 cm', precio:49.99, url:U+'sinnerlig-lampara-techo-bambu-a-mano-70311697/', x:6.7, y:1.7, giro:0, on:1, sinsombra:1},
  {id:'billy', zona:'comedor', nombre:'BILLY', tipo:'Librería, blanco', med:'80 × 28 × 202 cm', precio:59.99, url:U+'billy-libreria-blanco-20522046/', x:8.45, y:.15, giro:180, on:1, pared:1},
  {id:'poang', zona:'comedor', nombre:'POÄNG', tipo:'Sillón, chapa de roble/Gunnared beige claro', med:'68 × 82 × 100 cm', precio:129, url:U+'poang-sillon-roble-gunnared-beige-claro-s09641593/', x:9.75, y:1.55, giro:-65, on:1},
  {id:'fejka', zona:'comedor', nombre:'FEJKA', tipo:'Planta artificial, bambú', med:'180 cm, maceta Ø 21 cm', precio:49.99, url:U+'fejka-planta-artificial-interior-exterior-bambu-40610607/', x:10.02, y:2.42, giro:0, on:1},
  {id:'malm_cama', zona:'dorm2', grupo:'cama', nombre:'MALM', tipo:'Estructura de cama 140 × 200, blanco/Luröy', med:'156 × 209 × 100 cm', precio:169, url:U+'malm-estructura-cama-blanco-luroy-s69002431/', nota:'Colchón y ropa de cama aparte.', x:11.45, y:5.76, giro:0, on:1, pared:1},
  {id:'tarva', zona:'dorm2', grupo:'cama', nombre:'TARVA', tipo:'Estructura de cama 140 × 200, pino', med:'148 × 209 × 92 cm', precio:119, url:U+'tarva-estructura-cama-pino-s89929232/', nota:'Colchón y ropa de cama aparte.', x:11.45, y:5.76, giro:0, pared:1},
  {id:'storklinta_mesillas', zona:'dorm2', nombre:'STORKLINTA, 2 mesillas', tipo:'Cómoda de 2 cajones, blanco, 39,99 € cada una', med:'40 × 50 × 53 cm', precio:79.98, url:U+'storklinta-comoda-2-cajones-blanco-00631414/', x:11.45, y:6.55, giro:0, on:1, pared:1},
  {id:'storklinta_comoda', zona:'dorm2', nombre:'STORKLINTA', tipo:'Cómoda de 4 cajones, efecto roble', med:'70 × 50 × 98 cm', precio:99, url:U+'storklinta-comoda-4-cajones-efecto-roble-80627535/', x:9.6, y:5.31, giro:0, on:1, pared:1},
  {id:'hemnes', zona:'dorm1', nombre:'HEMNES', tipo:'Estructura de diván con 3 cajones, blanco', med:'209 × 89 × 83 cm', precio:299, url:U+'hemnes-estructura-divan-con-3-cajones-blanco-90349326/', nota:'Colchones y cojines aparte.', x:1.2, y:4.7, giro:0, on:1, pared:1},
  {id:'micke', zona:'dorm1', nombre:'MICKE', tipo:'Escritorio, blanco', med:'105 × 50 × 75 cm', precio:79.99, url:U+'micke-escritorio-blanco-80213074/', x:3.2, y:4.9, giro:0, on:1, pared:1},
  {id:'markus', zona:'dorm1', nombre:'MARKUS', tipo:'Silla de trabajo, Vissle gris oscuro', med:'62 × 60 × 129-140 cm', precio:159, url:U+'markus-silla-trabajo-vissle-gris-oscuro-70261150/', x:3.05, y:4.42, giro:172, on:1},
  {id:'brimnes', zona:'dorm1', nombre:'BRIMNES', tipo:'Armario con 3 puertas, blanco', med:'117 × 50 × 190 cm', precio:139, url:U+'brimnes-armario-con-3-puertas-blanco-40407922/', x:1.75, y:3.43, giro:180, on:1, pared:1},
  {id:'nissedal', zona:'pasillo', nombre:'NISSEDAL', tipo:'Espejo, blanco', med:'65 × 150 cm', precio:49.99, url:U+'nissedal-espejo-blanco-10320317/', x:7.85, y:5.15, giro:0, on:1, sinsombra:1},
];
// punto de vista (x, y) y hacia dónde se mira (mx, my, altura)
export const ESTANCIAS = [
  {id:'salon', nombre:'Salón', x:4.4, y:1.05, m:[1.4,1.6,.75]},
  {id:'comedor', nombre:'Comedor', x:9.1, y:2.35, m:[6.2,1.35,.95]},
  {id:'mirador', nombre:'Mirador', x:7.7, y:.75, m:[10.3,1.8,1.05], sin:1},
  {id:'cocina', nombre:'Cocina', x:2.6, y:-.95, m:[5.0,-1.75,1.05], sin:1},
  {id:'dorm2', nombre:'Dormitorio', x:9.85, y:4.6, m:[11.6,5.85,.75]},
  {id:'dorm1', nombre:'Habitación pequeña', x:4.62, y:3.85, m:[1.6,4.5,.8]},
  {id:'bano', nombre:'Baño', x:7.06, y:4.2, m:[5.9,4.02,.75], sin:1},
  {id:'pasillo', nombre:'Pasillo', x:7.75, y:2.5, m:[7.9,5.1,1.25]},
];
export const TITULOS = {salon:'Salón', comedor:'Comedor y mirador', dorm2:'Dormitorio', dorm1:'Habitación pequeña', pasillo:'Pasillo'};
