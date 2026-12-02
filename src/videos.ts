import type {PropsAnuncioProducto} from './plantillas/AnuncioProducto';
import type {PropsVideoConCTA} from './plantillas/VideoConCTA';

// Cada entrada es un video. Para hacer uno nuevo: copia una entrada, cambia el
// id (será el nombre del MP4), la marca, el formato y los textos.
// Formatos: vertical = 1080x1920 (Reels, TikTok, historias)
//           cuadrado = 1080x1080 (feed)
//           horizontal = 1920x1080 (YouTube, pantallas)

export type Formato = 'vertical' | 'cuadrado' | 'horizontal';

export const tamanos: Record<Formato, {width: number; height: number}> = {
	vertical: {width: 1080, height: 1920},
	cuadrado: {width: 1080, height: 1080},
	horizontal: {width: 1920, height: 1080},
};

// Plantillas: AnuncioProducto (textos + fotos) o VideoConCTA (mejora un video
// ya grabado: gancho, subtítulos y cierre con llamado a la acción).
export type Video =
	| {
			id: string;
			plantilla: 'AnuncioProducto';
			formato: Formato;
			props: PropsAnuncioProducto;
	  }
	| {
			id: string;
			plantilla: 'VideoConCTA';
			formato: Formato;
			props: PropsVideoConCTA;
	  };

export const videos: Video[] = [
	{
		id: 'fruit-sante-regala-emociones-vertical',
		plantilla: 'AnuncioProducto',
		formato: 'vertical',
		props: {
			marca: 'fruit-sante',
			gancho: '¿Quieres sorprender a alguien hoy?',
			puntos: [
				'Fresas con chocolate, flores y anchetas',
				'Hechos a mano por nuestras floristas',
				'Entrega el mismo día en Bogotá',
			],
			llamado: 'Pide el tuyo hoy',
			imagenes: [
				'marcas/fruit-sante/bouquet-y-fresas.jpg',
				'marcas/fruit-sante/bouquet-florista.jpg',
				'marcas/fruit-sante/bouquet-y-caja.jpg',
			],
		},
	},
	{
		id: 'fruit-sante-regala-emociones-cuadrado',
		plantilla: 'AnuncioProducto',
		formato: 'cuadrado',
		props: {
			marca: 'fruit-sante',
			gancho: 'Regala emociones',
			puntos: [
				'Fresas con chocolate y flores',
				'Entrega el mismo día en Bogotá',
			],
			llamado: 'Pide en fruitsante.co',
			imagenes: [
				'marcas/fruit-sante/bouquet-y-fresas.jpg',
				'marcas/fruit-sante/bouquet-y-caja.jpg',
			],
		},
	},
	{
		// Borrador: revisar textos con el equipo de ProDrivers antes de pautar.
		id: 'prodrivers-unete-vertical',
		plantilla: 'AnuncioProducto',
		formato: 'vertical',
		props: {
			marca: 'prodrivers',
			gancho: '¿Manejas con Yango? Gana más con ProDrivers',
			puntos: [
				'Retos con premios cada mes',
				'Asesoras que te acompañan',
				'Te atendemos por WhatsApp',
			],
			llamado: 'Escríbenos por WhatsApp',
		},
	},
	{
		// Video grabado por el equipo (WhatsApp, 1-dic-2026), mejorado: gancho,
		// subtítulos y cierre hacia la landing. Subtítulos = lo que dice el video.
		// Puntos del cierre tomados de yango-prodrivers.com.
		id: 'prodrivers-navidad-bogota-vertical',
		plantilla: 'VideoConCTA',
		formato: 'vertical',
		props: {
			marca: 'prodrivers',
			video: 'marcas/prodrivers/videos/navidad-bogota.mp4',
			duracionVideo: 30.3,
			gancho: {
				arriba: 'Esta Navidad en Bogotá',
				medio: 'tu moto puede darte',
				remate: 'MUCHO MÁS',
				hasta: 3.2,
			},
			subtitulos: [
				{desde: 3.3, hasta: 4.08, texto: 'Con *ProDrivers*'},
				{desde: 4.08, hasta: 4.8, texto: 'y *Yango*,'},
				{desde: 4.8, hasta: 5.84, texto: 'esa época se convierte'},
				{desde: 5.84, hasta: 6.74, texto: 'en tu mejor herramienta'},
				{desde: 6.74, hasta: 7.62, texto: 'para *ganar más*.'},
				{desde: 7.66, hasta: 8.06, texto: 'Escucha bien'},
				{desde: 8.06, hasta: 8.66, texto: 'los *beneficios*'},
				{desde: 8.66, hasta: 10.05, texto: 'que tenemos para ti.'},
				{desde: 10.12, hasta: 10.8, texto: 'Cuentas con'},
				{desde: 10.8, hasta: 12.0, texto: '*póliza de accidentes*,'},
				{desde: 12.0, hasta: 12.96, texto: 'incluida al completar'},
				{desde: 12.96, hasta: 13.6, texto: 'cierta cantidad'},
				{desde: 13.6, hasta: 14.68, texto: 'de entregas requeridas'},
				{desde: 14.68, hasta: 15.8, texto: 'mes a mes.'},
				{desde: 15.84, hasta: 16.38, texto: '*Ganas* por'},
				{desde: 16.38, hasta: 17.12, texto: 'cada entrega'},
				{desde: 17.12, hasta: 18.22, texto: 'y tienes *alta demanda*'},
				{desde: 18.22, hasta: 19.1, texto: 'en tu ciudad.'},
				{desde: 19.14, hasta: 19.88, texto: 'Podrás obtener'},
				{desde: 19.88, hasta: 20.9, texto: 'la *maleta de Yango*'},
				{desde: 20.9, hasta: 21.6, texto: 'y con ella tendrás'},
				{desde: 21.6, hasta: 22.66, texto: '*prioridad* en la aplicación'},
				{desde: 22.66, hasta: 24.0, texto: 'para recibir *más pedidos*.'},
				{desde: 24.08, hasta: 24.74, texto: 'Y lo mejor:'},
				{desde: 24.74, hasta: 25.4, texto: '*pagos semanales*'},
				{desde: 25.4, hasta: 26.4, texto: 'y puntuales.'},
				{desde: 26.44, hasta: 27.36, texto: 'Tenemos *oficina física*'},
				{desde: 27.36, hasta: 28.1, texto: 'para ayudarte'},
				{desde: 28.1, hasta: 28.9, texto: 'en lo que necesites.'},
			],
			cta: {
				pregunta: '¿Listo para ganar más esta Navidad?',
				titulo: 'Regístrate gratis',
				web: 'yango-prodrivers.com',
				puntos: [
					'Registro 100 % gratis',
					'Pagos cada lunes',
					'Tú eliges tu horario',
				],
				pie: 'Te registras desde tu celular',
			},
			logoCierre: 'marcas/prodrivers/logo-blanco.png',
			sonidoCierre: 'marcas/prodrivers/audio/cierre-cta.m4a',
		},
	},
];
