import type {PropsAnuncioProducto} from './plantillas/AnuncioProducto';
import type {PropsVideoConCTA} from './plantillas/VideoConCTA';
import type {PropsAnunciaPreguntas} from './plantillas/AnunciaPreguntas';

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
	  }
	| {
			id: string;
			plantilla: 'AnunciaPreguntas';
			formato: Formato;
			props: PropsAnunciaPreguntas;
	  };

// Cuerpo común de los anuncios de taxi "Te lo decimos claro". Textos tomados de
// yango-prodrivers.com. Dato de viajes: Supabase (growth.driver_daily), parques
// taxi, semanas del 2 al 29-nov-2026, mediana de conductores con 5+ días
// activos en la semana: 51 viajes (Cali 52, Barranquilla 50, Medellín 48).
const cuerpoTaxi: Omit<PropsAnunciaPreguntas, 'gancho'> = {
	marca: 'prodrivers',
	problema: {
		texto: 'Todos te prometen millones…',
		letrero: 'GANA HASTA',
		preguntas: ['¿Cuándo te pagan?', '¿Qué necesitas?', '¿Si te pasa algo?'],
	},
	giro: 'Aquí te lo decimos claro',
	respuestas: [
		{
			icono: 'calendario',
			pregunta: '¿Cuándo te pagan?',
			respuesta: 'Cada lunes, automático a tu cuenta',
			nota: 'Pago automático desde $25.000 de saldo.',
		},
		{
			icono: 'documento',
			pregunta: '¿Qué necesitas?',
			respuesta: 'Carro o moto modelo 2008 en adelante',
			lista: [
				'Licencia de conducción original',
				'Tarjeta de propiedad original',
				'Celular con WhatsApp',
			],
		},
		{
			icono: 'escudo',
			pregunta: '¿Si te pasa algo?',
			respuesta: 'Póliza de accidentes con Colmena Seguros, pagada por Pro Drivers',
			nota: 'Aplican términos y condiciones.',
		},
		{
			icono: 'chat',
			pregunta: '¿Quién te responde?',
			respuesta: 'Nosotros, por WhatsApp',
			nota: 'Y en nuestras oficinas de Cali y Bogotá, de lunes a viernes.',
		},
		{
			icono: 'grafica',
			pregunta: '¿Cuánto se mueve?',
			respuesta: '',
			numero: {antes: '~', valor: 50, despues: 'viajes por semana'},
			nota: 'Lo que hacen nuestros conductores que manejan 5 días o más. Mediana, noviembre de 2026.',
		},
	],
	cta: {
		titulo: 'Regístrate gratis',
		web: 'yango-prodrivers.com',
		puntos: ['Cada viaje te suma estrellas para premios', 'Tú eliges tu horario'],
		ciudades: ['Cali', 'Barranquilla', 'Medellín', 'Bucaramanga', 'Cúcuta'],
		pie: '¿Ya estás en otra flota? Cámbiate desde la app, sin registrarte de nuevo.',
	},
	logo: 'marcas/prodrivers/logo-blanco.png',
	musica: 'marcas/prodrivers/audio/musica-preguntas.m4a',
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
	{
		id: 'prodrivers-cargo-bogota-vertical',
		plantilla: 'VideoConCTA',
		formato: 'vertical',
		props: {
			marca: 'prodrivers',
			// Video original sin el tramo de "te esperamos en nuestra oficina".
			video: 'marcas/prodrivers/videos/carga-bogota.mp4',
			duracionVideo: 23.9,
			gancho: {
				arriba: '¿Tienes van, furgón',
				medio: 'o pick up en Bogotá?',
				remate: 'ESTE ES TU MOMENTO',
				hasta: 3.3,
			},
			subtitulos: [
				{desde: 3.34, hasta: 4.1, texto: 'para unirte'},
				{desde: 4.1, hasta: 5.4, texto: 'a *ProDrivers* y *Yango*'},
				{desde: 5.4, hasta: 6.2, texto: 'y empezar a generar'},
				{desde: 6.2, hasta: 7.3, texto: '*ingresos* con tu ruta.'},
				{desde: 7.4, hasta: 8.2, texto: 'Escucha bien'},
				{desde: 8.2, hasta: 9.6, texto: 'los *beneficios* para ti.'},
				{desde: 21.6, hasta: 23.8, texto: 'Siempre *a cargo* de tus ingresos.'},
			],
			cta: {
				pregunta: '¿Listo para trabajar con tu vehículo de carga?',
				titulo: 'Regístrate fácil y rápido',
				web: 'yango-prodrivers.com/carga',
				puntos: [
					'Póliza de accidentes al cumplir tus entregas',
					'Pagos puntuales cada semana',
					'Soporte personalizado',
				],
				pie: 'Te registras desde tu celular en minutos',
			},
			logoCierre: 'marcas/prodrivers/logo-blanco.png',
			sonidoCierre: 'marcas/prodrivers/audio/cierre-cta.m4a',
		},
	},
	{
		id: 'prodrivers-taxi-barranquilla-diciembre-vertical',
		plantilla: 'VideoConCTA',
		formato: 'vertical',
		props: {
			marca: 'prodrivers',
			// Pauta Meta Ads. Video original sin el tramo de "te esperamos en nuestra oficina".
			// Puntos del CTA tomados de la landing /taxi-barranquilla/ (promo 1 % solo nuevos).
			video: 'marcas/prodrivers/videos/taxi-barranquilla-diciembre.mp4',
			duracionVideo: 24.3,
			gancho: {
				arriba: 'Conductores de Barranquilla:',
				medio: 'llegó diciembre con',
				remate: 'ALTA DEMANDA',
				hasta: 3.3,
			},
			subtitulos: [
				{desde: 3.34, hasta: 4.7, texto: 'para tu *carro*, tu *moto*.'},
				{desde: 5.0, hasta: 6.2, texto: 'Escucha bien los *beneficios*'},
				{desde: 6.2, hasta: 7.1, texto: 'que tenemos para ti:'},
				{desde: 7.15, hasta: 8.2, texto: '*ganas* por kilómetros.'},
				{desde: 11.9, hasta: 13.6, texto: 'Conduce con *total tranquilidad*.'},
				{desde: 19.5, hasta: 21.2, texto: 'Toca el botón en pantalla'},
				{desde: 21.2, hasta: 22.1, texto: 'y *regístrate hoy*'},
				{desde: 22.1, hasta: 24.2, texto: 'para *generar más* esta temporada.'},
			],
			cta: {
				pregunta: '¿Manejas en Barranquilla?',
				titulo: 'Regístrate en 1 minuto',
				web: 'yango-prodrivers.com/taxi-barranquilla',
				puntos: [
					'Registro 100 % gratis',
					'Pagos cada lunes',
					'1 % de comisión tus primeros 14 días*',
				],
				pie: '*Promoción para conductores nuevos en carro y moto',
			},
			logoCierre: 'marcas/prodrivers/logo-blanco.png',
			sonidoCierre: 'marcas/prodrivers/audio/cierre-cta.m4a',
		},
	},
	{
		id: 'prodrivers-taxi-cali-diciembre-vertical',
		plantilla: 'VideoConCTA',
		formato: 'vertical',
		props: {
			marca: 'prodrivers',
			// Pauta Meta Ads. Video original sin el tramo de la oficina ni "tarifas mínimas garantizadas"
			// (el rótulo de ese tramo se tapó con "EN DICIEMBRE").
			// Puntos del CTA tomados de la landing /taxi-cali/ (promo 1 % solo nuevos).
			video: 'marcas/prodrivers/videos/taxi-cali-diciembre.mp4',
			duracionVideo: 25.9,
			gancho: {
				arriba: 'Conductores de Cali:',
				medio: 'este diciembre tu carro o moto',
				remate: 'PUEDE DARTE MÁS',
				hasta: 3.7,
			},
			subtitulos: [
				{desde: 3.72, hasta: 4.6, texto: 'La *sucursal del cielo*'},
				{desde: 4.6, hasta: 5.5, texto: 'está en pleno *movimiento*'},
				{desde: 5.5, hasta: 6.5, texto: 'y esta es la oportunidad'},
				{desde: 6.5, hasta: 7.3, texto: 'para *ganar todos los días*'},
				{desde: 7.3, hasta: 8.3, texto: 'con *respaldo real*.'},
				{desde: 8.44, hasta: 9.6, texto: 'Con *ProDrivers* y *Yango*,'},
				{desde: 9.6, hasta: 10.6, texto: 'cada viaje cuenta.'},
				{desde: 21.1, hasta: 22.8, texto: 'Toca el botón en pantalla'},
				{desde: 22.8, hasta: 23.7, texto: 'y *regístrate hoy*'},
				{desde: 23.7, hasta: 25.7, texto: 'para *generar más* esta temporada.'},
			],
			cta: {
				pregunta: '¿Manejas en Cali?',
				titulo: 'Regístrate en 1 minuto',
				web: 'yango-prodrivers.com/taxi-cali',
				puntos: [
					'Registro 100 % gratis',
					'Pagos cada lunes',
					'1 % de comisión tus primeros 14 días*',
				],
				pie: '*Promoción para conductores nuevos en carro y moto',
			},
			logoCierre: 'marcas/prodrivers/logo-blanco.png',
			sonidoCierre: 'marcas/prodrivers/audio/cierre-cta.m4a',
		},
	},
	{
		id: 'prodrivers-taxi-transparencia-vertical',
		plantilla: 'AnunciaPreguntas',
		formato: 'vertical',
		props: {
			...cuerpoTaxi,
			gancho: {
				tipo: 'texto',
				arriba: 'Antes de preguntar cuánto ganas…',
				remate: 'pregunta cuándo te pagan',
			},
		},
	},
	{
		id: 'prodrivers-taxi-carro-parado-vertical',
		plantilla: 'AnunciaPreguntas',
		formato: 'vertical',
		props: {
			...cuerpoTaxi,
			gancho: {
				tipo: 'carro',
				arriba: '¿Tu carro pasa la semana parqueado?',
				remate: 'Ponlo a rodar',
			},
		},
	},
	{
		id: 'prodrivers-taxi-seguridad-vertical',
		plantilla: 'AnunciaPreguntas',
		formato: 'vertical',
		props: {
			...cuerpoTaxi,
			gancho: {
				tipo: 'escudo',
				arriba: 'Si te pasa algo en la vía,',
				remate: '¿quién responde por ti?',
			},
		},
	},
];
