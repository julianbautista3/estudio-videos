import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	interpolate,
	random,
	Sequence,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
	type CalculateMetadataFunction,
} from 'remotion';
import {marcas, type IdMarca, type Marca} from '../marcas';

// Anuncio animado de captación: gancho (3 variantes) → problema (todos
// prometen millones) → giro (te lo decimos claro) → respuestas en tarjetas
// → cierre con llamado a la acción. Pensado para vertical (1080x1920).

export type Icono = 'calendario' | 'documento' | 'escudo' | 'chat' | 'grafica';

export type PropsAnunciaPreguntas = {
	marca: IdMarca;
	gancho:
		| {tipo: 'texto'; arriba: string; remate: string}
		| {tipo: 'carro'; arriba: string; remate: string}
		| {tipo: 'escudo'; arriba: string; remate: string};
	problema: {letrero: string; texto: string; preguntas: string[]};
	giro: string;
	respuestas: {
		pregunta: string;
		respuesta: string;
		/** Lista corta debajo de la respuesta (opcional) */
		lista?: string[];
		/** Número grande que cuenta hacia arriba en lugar de la respuesta */
		numero?: {valor: number; antes?: string; despues: string};
		nota?: string;
		icono: Icono;
	}[];
	cta: {
		titulo: string;
		web: string;
		puntos: string[];
		ciudades: string[];
		pie: string;
	};
	logo: string;
	musica?: string;
};

const FPS = 30;
const DUR_GANCHO = 90;
const DUR_PROBLEMA = 120;
const DUR_GIRO = 60;
const DUR_RESPUESTA = 84;
const DUR_CTA = 195;

const inicioRespuestas = DUR_GANCHO + DUR_PROBLEMA + DUR_GIRO;
const inicioCta = (n: number) => inicioRespuestas + n * DUR_RESPUESTA;

export const calcularDuracionPreguntas: CalculateMetadataFunction<
	PropsAnunciaPreguntas
> = ({props}) => ({
	durationInFrames: inicioCta(props.respuestas.length) + DUR_CTA,
	fps: FPS,
});

/** Unidad de medida: 1 = 1px en un video de 1080 de ancho */
const useU = () => useVideoConfig().width / 1080;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const CARBON = '#141312';
const GRIS = '#a8a29e';

const useResorte = (retraso: number, damping = 13) => {
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	return spring({frame: frame - retraso, fps, config: {damping, mass: 0.6}});
};

/** Aparece y desaparece en los bordes de la escena */
const Escena: React.FC<{
	duracion: number;
	children: React.ReactNode;
	entrada?: number;
	salida?: number;
}> = ({duracion, children, entrada = 6, salida = 6}) => {
	const frame = useCurrentFrame();
	const aparece = entrada ? interpolate(frame, [0, entrada], [0, 1], clamp) : 1;
	const desaparece = salida
		? interpolate(frame, [duracion - salida, duracion], [1, 0], clamp)
		: 1;
	const opacity = Math.min(aparece, desaparece);
	return <AbsoluteFill style={{opacity}}>{children}</AbsoluteFill>;
};

/** Fondo carbón con brillo rojo suave y grano en movimiento */
const Fondo: React.FC<{marca: Marca; intensidad?: number}> = ({
	marca,
	intensidad = 1,
}) => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{backgroundColor: CARBON}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(circle at 50% ${40 + Math.sin(frame / 40) * 6}%, ${marca.colores.primario}${Math.round(
						40 * intensidad,
					)
						.toString(16)
						.padStart(2, '0')} 0%, transparent 60%)`,
				}}
			/>
		</AbsoluteFill>
	);
};

const Resaltado: React.FC<{marca: Marca; children: React.ReactNode; s: number}> = ({
	marca,
	children,
	s,
}) => {
	const u = useU();
	return (
		<span
			style={{
				display: 'inline-block',
				backgroundColor: marca.colores.primario,
				color: '#fff',
				padding: `${8 * u}px ${30 * u}px ${16 * u}px`,
				borderRadius: 22 * u,
				transform: `scale(${s}) rotate(${(1 - s) * -10 - 2}deg)`,
				boxShadow: `0 ${16 * u}px ${44 * u}px rgba(232,35,26,0.35)`,
			}}
		>
			{children}
		</span>
	);
};

// ---------- Íconos ----------
const IconoSvg: React.FC<{tipo: Icono; size: number; avance: number}> = ({
	tipo,
	size,
	avance,
}) => {
	const trazo = {
		stroke: '#fff',
		strokeWidth: 2.2,
		fill: 'none',
		strokeLinecap: 'round' as const,
		strokeLinejoin: 'round' as const,
	};
	const dash = (len: number) => ({
		strokeDasharray: len,
		strokeDashoffset: len * (1 - avance),
	});
	return (
		<svg width={size} height={size} viewBox="0 0 48 48">
			{tipo === 'calendario' && (
				<>
					<rect x="7" y="10" width="34" height="31" rx="5" {...trazo} style={dash(130)} />
					<path d="M7 19h34M16 6v8M32 6v8" {...trazo} style={dash(60)} />
					<path d="M17 30l5 5 9-10" {...trazo} strokeWidth={3} style={dash(30)} />
				</>
			)}
			{tipo === 'documento' && (
				<>
					<path d="M12 5h17l8 8v30H12z" {...trazo} style={dash(120)} />
					<path d="M17 21h14M17 28h14M17 35h9" {...trazo} style={dash(50)} />
				</>
			)}
			{tipo === 'escudo' && (
				<>
					<path d="M24 5l15 6v11c0 10-6.5 17-15 21-8.5-4-15-11-15-21V11z" {...trazo} style={dash(130)} />
					<path d="M17 24l5 5 9-10" {...trazo} strokeWidth={3} style={dash(30)} />
				</>
			)}
			{tipo === 'chat' && (
				<>
					<path d="M8 10h32v22H21l-9 7v-7H8z" {...trazo} style={dash(130)} />
					<path d="M16 21h2M23 21h2M30 21h2" {...trazo} strokeWidth={3.5} style={dash(12)} />
				</>
			)}
			{tipo === 'grafica' && (
				<>
					<path d="M8 40h32" {...trazo} style={dash(32)} />
					<path d="M12 34l9-9 7 6 12-14" {...trazo} strokeWidth={3} style={dash(50)} />
					<path d="M33 17h7v7" {...trazo} strokeWidth={3} style={dash(16)} />
				</>
			)}
		</svg>
	);
};

// ---------- Ganchos ----------
const TextosGancho: React.FC<{
	marca: Marca;
	arriba: string;
	remate: string;
	top: number;
}> = ({marca, arriba, remate, top}) => {
	const u = useU();
	const a = useResorte(2);
	const b = useResorte(38, 10);
	return (
		<div
			style={{
				position: 'absolute',
				top: top * u,
				left: 70 * u,
				right: 70 * u,
				textAlign: 'center',
				fontFamily: marca.fuentes.titulo,
				fontWeight: 900,
				color: '#fff',
			}}
		>
			<div
				style={{
					fontSize: 88 * u,
					lineHeight: 1.08,
					opacity: a,
					transform: `translateY(${(1 - a) * 50 * u}px)`,
				}}
			>
				{arriba}
			</div>
			<div style={{marginTop: 36 * u, fontSize: 104 * u, lineHeight: 1.05}}>
				<Resaltado marca={marca} s={b}>
					{remate}
				</Resaltado>
			</div>
		</div>
	);
};

const GanchoTexto: React.FC<{marca: Marca; arriba: string; remate: string}> = (p) => {
	const u = useU();
	const frame = useCurrentFrame();
	const giro = interpolate(frame, [30, 44], [0, 1], clamp);
	return (
		<AbsoluteFill>
			<Fondo marca={p.marca} />
			{/* Calendario que voltea la hoja */}
			<div
				style={{
					position: 'absolute',
					top: 1180 * u,
					left: 0,
					right: 0,
					display: 'flex',
					justifyContent: 'center',
				}}
			>
				<div
					style={{
						width: 300 * u,
						borderRadius: 34 * u,
						overflow: 'hidden',
						backgroundColor: '#fff',
						boxShadow: `0 ${30 * u}px ${80 * u}px rgba(0,0,0,0.5)`,
						transform: `rotate(${-4 + giro * 4}deg) scale(${0.9 + giro * 0.1})`,
					}}
				>
					<div
						style={{
							backgroundColor: p.marca.colores.primario,
							color: '#fff',
							fontFamily: p.marca.fuentes.titulo,
							fontWeight: 900,
							fontSize: 46 * u,
							textAlign: 'center',
							padding: `${18 * u}px 0`,
						}}
					>
						{giro < 0.5 ? '¿?' : 'LUNES'}
					</div>
					<div
						style={{
							fontFamily: p.marca.fuentes.titulo,
							fontWeight: 900,
							fontSize: 150 * u,
							textAlign: 'center',
							color: CARBON,
							padding: `${10 * u}px 0 ${24 * u}px`,
							transform: `rotateX(${Math.abs(giro - 0.5) < 0.5 ? (0.5 - Math.abs(giro - 0.5)) * 180 : 0}deg)`,
						}}
					>
						{giro < 0.5 ? '?' : '$'}
					</div>
				</div>
			</div>
			<TextosGancho {...p} top={330} />
		</AbsoluteFill>
	);
};

const Carro: React.FC<{color: string; ancho: number; luces: number}> = ({
	color,
	ancho,
	luces,
}) => (
	<svg width={ancho} height={ancho * 0.45} viewBox="0 0 200 90">
		<path
			d="M14 62c0-10 6-14 16-16l22-4 18-16c5-4 10-6 18-6h40c8 0 13 3 18 8l14 14 22 4c8 2 12 6 12 14v8c0 3-2 5-5 5H19c-3 0-5-2-5-5z"
			fill={color}
		/>
		<path d="M76 42l16-14c3-2 6-3 10-3h17v17z" fill="#2b2a29" />
		<path d="M125 25h12c5 0 8 2 11 5l12 12h-35z" fill="#2b2a29" />
		<circle cx="52" cy="72" r="14" fill="#1a1918" stroke="#555" strokeWidth="4" />
		<circle cx="152" cy="72" r="14" fill="#1a1918" stroke="#555" strokeWidth="4" />
		<rect x="180" y="52" width="12" height="7" rx="3" fill={`rgba(255,240,180,${0.25 + luces * 0.75})`} />
		<rect x="10" y="54" width="8" height="6" rx="2" fill={`rgba(255,60,40,${0.3 + luces * 0.7})`} />
	</svg>
);

const GanchoCarro: React.FC<{marca: Marca; arriba: string; remate: string}> = (p) => {
	const u = useU();
	const frame = useCurrentFrame();
	const arranca = interpolate(frame, [42, 54], [0, 1], clamp);
	const mueve = interpolate(frame, [54, 90], [0, 1], {
		...clamp,
		easing: (x) => x * x,
	});
	const vibra = frame > 42 && frame < 56 ? Math.sin(frame * 3) * 4 * u : 0;
	const polvo = 1 - arranca;
	return (
		<AbsoluteFill>
			<Fondo marca={p.marca} intensidad={0.6 + arranca * 0.6} />
			{/* Piso */}
			<div
				style={{
					position: 'absolute',
					top: 1430 * u,
					left: 0,
					right: 0,
					height: 6 * u,
					background: 'rgba(255,255,255,0.12)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: 1170 * u,
					left: 0,
					right: 0,
					display: 'flex',
					justifyContent: 'center',
					transform: `translateX(${mueve * 1200 * u + vibra}px)`,
				}}
			>
				<div style={{position: 'relative'}}>
					<Carro color="#e9e6e3" ancho={720 * u} luces={arranca} />
					{/* Polvo encima del carro parqueado */}
					{new Array(70).fill(0).map((_, i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								left: random(`x${i}`) * 700 * u,
								top: random(`y${i}`) * 260 * u,
								width: (3 + random(`s${i}`) * 7) * u,
								height: (3 + random(`s${i}`) * 7) * u,
								borderRadius: '50%',
								background: '#8a7f73',
								opacity: polvo * (0.4 + random(`o${i}`) * 0.5),
								transform: `translateY(${(1 - polvo) * -80 * u}px)`,
							}}
						/>
					))}
				</div>
			</div>
			{/* Líneas de velocidad */}
			{mueve > 0
				? [0, 1, 2].map((i) => (
						<div
							key={i}
							style={{
								position: 'absolute',
								top: (1240 + i * 70) * u,
								left: (-200 + mueve * 900) * u,
								width: 320 * u * mueve,
								height: 8 * u,
								borderRadius: 8 * u,
								background: p.marca.colores.primario,
								opacity: 0.7 - i * 0.2,
							}}
						/>
					))
				: null}
			<TextosGancho {...p} top={330} />
		</AbsoluteFill>
	);
};

const GanchoEscudo: React.FC<{marca: Marca; arriba: string; remate: string}> = (p) => {
	const u = useU();
	const frame = useCurrentFrame();
	const avance = interpolate(frame, [10, 50], [0, 1], clamp);
	const pulso = 1 + Math.sin(frame / 4) * 0.04;
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{backgroundColor: '#0c0c10'}} />
			{/* Carretera de noche en perspectiva */}
			<svg
				width="100%"
				height="100%"
				viewBox="0 0 1080 1920"
				style={{position: 'absolute', inset: 0}}
			>
				<polygon points="440,1050 640,1050 1080,1920 0,1920" fill="#1d1c1f" />
				{new Array(8).fill(0).map((_, i) => {
					const t = ((i / 8 + frame / 45) % 1) ** 1.8;
					const y = 1050 + t * 870;
					const h = 20 + t * 140;
					const w = 6 + t * 26;
					return (
						<rect
							key={i}
							x={540 - w / 2}
							y={y}
							width={w}
							height={h}
							fill="#f5c542"
							opacity={0.85}
						/>
					);
				})}
			</svg>
			{/* Escudo que se dibuja */}
			<div
				style={{
					position: 'absolute',
					top: 1060 * u,
					left: 0,
					right: 0,
					display: 'flex',
					justifyContent: 'center',
					transform: `scale(${pulso})`,
				}}
			>
				<div
					style={{
						width: 260 * u,
						height: 260 * u,
						borderRadius: '50%',
						background: p.marca.colores.primario,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						boxShadow: `0 0 ${120 * u}px ${p.marca.colores.primario}`,
					}}
				>
					<IconoSvg tipo="escudo" size={170 * u} avance={avance} />
				</div>
			</div>
			<AbsoluteFill
				style={{
					background:
						'linear-gradient(180deg, rgba(12,12,16,0.95) 0%, rgba(12,12,16,0.6) 40%, transparent 55%)',
				}}
			/>
			<TextosGancho {...p} top={300} />
		</AbsoluteFill>
	);
};

// ---------- Problema ----------
const Problema: React.FC<{marca: Marca; p: PropsAnunciaPreguntas['problema']}> = ({
	marca,
	p,
}) => {
	const u = useU();
	const frame = useCurrentFrame();
	const texto = useResorte(0);
	const letrero = useResorte(6, 9);
	const desenfoque = interpolate(frame, [30, 70], [0, 14], clamp);
	const parpadeo = frame % 9 < 2 && frame > 20 ? 0.55 : 1;
	// Dígitos que cambian sin parar: la cifra nunca es clara
	const digitos = (n: number) =>
		new Array(n)
			.fill(0)
			.map((_, i) => Math.floor(random(`d${i}-${Math.floor(frame / 3)}`) * 10))
			.join('');
	const cifra = `$${digitos(1)}.${digitos(3)}.${digitos(3)}`;
	return (
		<AbsoluteFill>
			<Fondo marca={marca} intensidad={0.7} />
			<div
				style={{
					position: 'absolute',
					top: 260 * u,
					left: 70 * u,
					right: 70 * u,
					textAlign: 'center',
					fontFamily: marca.fuentes.titulo,
					fontWeight: 900,
					fontSize: 76 * u,
					color: '#fff',
					opacity: texto,
				}}
			>
				{p.texto}
			</div>
			{/* El letrero inflado */}
			<div
				style={{
					position: 'absolute',
					top: 520 * u,
					left: 60 * u,
					right: 60 * u,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					transform: `scale(${letrero}) rotate(-3deg)`,
					filter: `blur(${desenfoque * u}px)`,
					opacity: parpadeo,
				}}
			>
				<div
					style={{
						fontFamily: marca.fuentes.titulo,
						fontWeight: 900,
						fontSize: 70 * u,
						color: GRIS,
						letterSpacing: 6 * u,
					}}
				>
					{p.letrero}
				</div>
				<div
					style={{
						fontFamily: marca.fuentes.titulo,
						fontWeight: 900,
						fontSize: 170 * u,
						color: '#fff',
						fontVariantNumeric: 'tabular-nums',
					}}
				>
					{cifra}
				</div>
			</div>
			{/* Las preguntas que nadie contesta */}
			<div
				style={{
					position: 'absolute',
					top: 1060 * u,
					left: 80 * u,
					right: 80 * u,
					display: 'flex',
					flexDirection: 'column',
					gap: 34 * u,
				}}
			>
				{p.preguntas.map((q, i) => {
					const s = spring({
						frame: frame - 40 - i * 16,
						fps: FPS,
						config: {damping: 11, mass: 0.5},
					});
					return (
						<div
							key={q}
							style={{
								alignSelf: i % 2 ? 'flex-end' : 'flex-start',
								fontFamily: marca.fuentes.titulo,
								fontWeight: 900,
								fontSize: 64 * u,
								color: '#fff',
								backgroundColor: 'rgba(255,255,255,0.08)',
								border: `${3 * u}px solid rgba(255,255,255,0.18)`,
								padding: `${22 * u}px ${36 * u}px`,
								borderRadius: 28 * u,
								opacity: s,
								transform: `scale(${s}) rotate(${(i % 2 ? 2 : -2) * s}deg)`,
							}}
						>
							{q}
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};

// ---------- Giro ----------
const Giro: React.FC<{marca: Marca; texto: string; logo: string}> = ({
	marca,
	texto,
	logo,
}) => {
	const u = useU();
	const frame = useCurrentFrame();
	const destello = interpolate(frame, [0, 10], [0, 1], clamp);
	const logoS = useResorte(6, 200);
	const t = useResorte(14);
	return (
		<AbsoluteFill>
			<AbsoluteFill style={{backgroundColor: CARBON}} />
			<AbsoluteFill
				style={{
					background: marca.colores.primario,
					clipPath: `circle(${destello * 120}% at 50% 45%)`,
				}}
			/>
			<AbsoluteFill
				style={{
					alignItems: 'center',
					justifyContent: 'center',
					gap: 70 * u,
					padding: 80 * u,
				}}
			>
				<Img
					src={staticFile(logo)}
					style={{width: 620 * u, transform: `scale(${0.8 + logoS * 0.2})`, opacity: logoS}}
				/>
				<div
					style={{
						fontFamily: marca.fuentes.titulo,
						fontWeight: 900,
						fontSize: 88 * u,
						lineHeight: 1.08,
						color: '#fff',
						textAlign: 'center',
						opacity: t,
						transform: `translateY(${(1 - t) * 40 * u}px)`,
					}}
				>
					{texto}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Respuestas ----------
const Respuesta: React.FC<{
	marca: Marca;
	r: PropsAnunciaPreguntas['respuestas'][number];
	indice: number;
	total: number;
}> = ({marca, r, indice, total}) => {
	const u = useU();
	const frame = useCurrentFrame();
	const entra = interpolate(frame, [0, 10], [1, 0], {
		...clamp,
		easing: (x) => 1 - Math.pow(1 - x, 3),
	});
	const sale = interpolate(frame, [DUR_RESPUESTA - 8, DUR_RESPUESTA], [0, 1], {
		...clamp,
		easing: (x) => x * x,
	});
	const icono = useResorte(4, 10);
	const pregunta = useResorte(6);
	const respuesta = useResorte(14, 12);
	const avance = interpolate(frame, [6, 34], [0, 1], clamp);
	const conteo = r.numero
		? Math.round(
				interpolate(frame, [14, 44], [0, r.numero.valor], {
					...clamp,
					easing: (x) => 1 - Math.pow(1 - x, 3),
				}),
			)
		: 0;
	return (
		<AbsoluteFill>
			<Fondo marca={marca} intensidad={0.8} />
			<AbsoluteFill
				style={{
					transform: `translateX(${(entra - sale) * 1080 * u}px)`,
					padding: `0 ${80 * u}px`,
					justifyContent: 'center',
				}}
			>
				{/* Progreso */}
				<div
					style={{
						position: 'absolute',
						top: 230 * u,
						left: 80 * u,
						right: 80 * u,
						display: 'flex',
						gap: 14 * u,
					}}
				>
					{new Array(total).fill(0).map((_, i) => (
						<div
							key={i}
							style={{
								flex: 1,
								height: 10 * u,
								borderRadius: 10 * u,
								background:
									i <= indice ? marca.colores.primario : 'rgba(255,255,255,0.16)',
							}}
						/>
					))}
				</div>
				<div
					style={{
						width: 200 * u,
						height: 200 * u,
						borderRadius: 56 * u,
						background: marca.colores.primario,
						display: 'flex',
						alignItems: 'center',
						justifyContent: 'center',
						transform: `scale(${icono}) rotate(${(1 - icono) * -20}deg)`,
						boxShadow: `0 ${20 * u}px ${70 * u}px rgba(232,35,26,0.4)`,
					}}
				>
					<IconoSvg tipo={r.icono} size={130 * u} avance={avance} />
				</div>
				<div
					style={{
						marginTop: 70 * u,
						fontFamily: marca.fuentes.cuerpo,
						fontWeight: 900,
						fontSize: 52 * u,
						color: GRIS,
						textTransform: 'uppercase',
						letterSpacing: 3 * u,
						opacity: pregunta,
					}}
				>
					{r.pregunta}
				</div>
				{r.numero ? (
					<div
						style={{
							marginTop: 20 * u,
							fontFamily: marca.fuentes.titulo,
							fontWeight: 900,
							color: '#fff',
							opacity: respuesta,
						}}
					>
						<span style={{fontSize: 230 * u, lineHeight: 1}}>
							{r.numero.antes}
							{conteo}
						</span>
						<div style={{fontSize: 76 * u, lineHeight: 1.1}}>{r.numero.despues}</div>
					</div>
				) : (
					<div
						style={{
							marginTop: 20 * u,
							fontFamily: marca.fuentes.titulo,
							fontWeight: 900,
							fontSize: 92 * u,
							lineHeight: 1.06,
							color: '#fff',
							opacity: respuesta,
							transform: `translateY(${(1 - respuesta) * 40 * u}px)`,
						}}
					>
						{r.respuesta}
					</div>
				)}
				{r.lista ? (
					<div
						style={{
							marginTop: 40 * u,
							display: 'flex',
							flexDirection: 'column',
							gap: 22 * u,
						}}
					>
						{r.lista.map((item, i) => {
							const s = spring({
								frame: frame - 24 - i * 7,
								fps: FPS,
								config: {damping: 14},
							});
							return (
								<div
									key={item}
									style={{
										display: 'flex',
										alignItems: 'center',
										gap: 22 * u,
										fontFamily: marca.fuentes.cuerpo,
										fontWeight: 900,
										fontSize: 50 * u,
										color: '#fff',
										opacity: s,
										transform: `translateX(${(1 - s) * -50 * u}px)`,
									}}
								>
									<div
										style={{
											width: 22 * u,
											height: 22 * u,
											borderRadius: '50%',
											flexShrink: 0,
											background: marca.colores.primario,
										}}
									/>
									{item}
								</div>
							);
						})}
					</div>
				) : null}
				{r.nota ? (
					<div
						style={{
							marginTop: 44 * u,
							fontFamily: marca.fuentes.cuerpo,
							fontWeight: 400,
							fontSize: 40 * u,
							lineHeight: 1.3,
							color: GRIS,
							opacity: interpolate(frame, [26, 36], [0, 1], clamp),
						}}
					>
						{r.nota}
					</div>
				) : null}
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

// ---------- Cierre ----------
const Cierre: React.FC<{
	marca: Marca;
	cta: PropsAnunciaPreguntas['cta'];
	logo: string;
}> = ({marca, cta, logo}) => {
	const u = useU();
	const frame = useCurrentFrame();
	const cortina = interpolate(frame, [0, 12], [100, 0], {
		...clamp,
		easing: (x) => 1 - Math.pow(1 - x, 3),
	});
	const logoS = useResorte(8, 200);
	const titulo = useResorte(16, 10);
	const boton = useResorte(30, 10);
	const pulso = frame > 50 ? 1 + Math.max(0, Math.sin((frame - 50) / 5)) * 0.05 : 1;
	const flecha = Math.abs(Math.sin(frame / 6)) * 24 * u;
	return (
		<AbsoluteFill style={{transform: `translateY(${cortina}%)`}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(circle at 50% 35%, ${marca.colores.acento} 0%, ${marca.colores.primario} 45%, #8f100b 100%)`,
				}}
			/>
			<AbsoluteFill
				style={{
					opacity: 0.08,
					backgroundImage: `repeating-linear-gradient(-35deg, #fff 0 ${30 * u}px, transparent ${30 * u}px ${90 * u}px)`,
					backgroundPosition: `${frame * 2 * u}px 0`,
				}}
			/>
			<AbsoluteFill
				style={{
					alignItems: 'center',
					justifyContent: 'center',
					padding: `0 ${70 * u}px`,
					textAlign: 'center',
					color: '#fff',
					fontFamily: marca.fuentes.titulo,
				}}
			>
				<Img
					src={staticFile(logo)}
					style={{width: 440 * u, opacity: logoS, marginBottom: 60 * u}}
				/>
				<div
					style={{
						fontWeight: 900,
						fontSize: 150 * u,
						lineHeight: 0.95,
						textTransform: 'uppercase',
						transform: `scale(${titulo})`,
						textShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.3)`,
					}}
				>
					{cta.titulo}
				</div>
				<div
					style={{
						marginTop: 70 * u,
						display: 'flex',
						alignItems: 'center',
						gap: 20 * u,
						background: '#fff',
						color: marca.colores.primario,
						fontWeight: 900,
						fontSize: 58 * u,
						padding: `${32 * u}px ${52 * u}px`,
						borderRadius: 999,
						boxShadow: `0 ${18 * u}px ${50 * u}px rgba(0,0,0,0.35)`,
						transform: `scale(${boton * pulso})`,
					}}
				>
					{cta.web}
					<svg width={54 * u} height={54 * u} viewBox="0 0 24 24">
						<path
							d="M4 12h14M13 6l6 6-6 6"
							stroke={marca.colores.primario}
							strokeWidth="3.2"
							fill="none"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
				</div>
				<svg
					width={80 * u}
					height={80 * u}
					viewBox="0 0 24 24"
					style={{
						marginTop: 20 * u,
						opacity: boton,
						transform: `translateY(${flecha}px) rotate(180deg)`,
					}}
				>
					<path
						d="M12 20V5M6 11l6-6 6 6"
						stroke="#fff"
						strokeWidth="3"
						fill="none"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
				<div
					style={{
						marginTop: 26 * u,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'center',
						gap: 14 * u,
					}}
				>
					{cta.puntos.map((p, i) => {
						const s = resorte(frame, 46 + i * 8);
						return (
							<div
								key={p}
								style={{
									fontWeight: 900,
									fontSize: 46 * u,
									opacity: s,
									transform: `translateY(${(1 - s) * 20 * u}px)`,
								}}
							>
								✓ {p}
							</div>
						);
					})}
				</div>
				<div
					style={{
						marginTop: 46 * u,
						display: 'flex',
						flexWrap: 'wrap',
						justifyContent: 'center',
						gap: 16 * u,
					}}
				>
					{cta.ciudades.map((c, i) => {
						const s = resorte(frame, 70 + i * 5);
						return (
							<div
								key={c}
								style={{
									fontWeight: 900,
									fontSize: 40 * u,
									background: 'rgba(0,0,0,0.28)',
									border: `${3 * u}px solid rgba(255,255,255,0.5)`,
									borderRadius: 999,
									padding: `${10 * u}px ${28 * u}px`,
									transform: `scale(${s})`,
								}}
							>
								{c}
							</div>
						);
					})}
				</div>
				<div
					style={{
						marginTop: 50 * u,
						fontWeight: 400,
						fontSize: 38 * u,
						lineHeight: 1.3,
						opacity: resorte(frame, 100) * 0.92,
					}}
				>
					{cta.pie}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

/** spring sin hook (para usar dentro de map) */
const resorte = (frame: number, retraso: number) =>
	spring({frame: frame - retraso, fps: FPS, config: {damping: 13, mass: 0.6}});

export const AnunciaPreguntas: React.FC<PropsAnunciaPreguntas> = (props) => {
	const marca = marcas[props.marca];
	const g = props.gancho;
	const n = props.respuestas.length;
	return (
		<AbsoluteFill style={{backgroundColor: CARBON}}>
			<Sequence durationInFrames={DUR_GANCHO}>
				<Escena duracion={DUR_GANCHO} entrada={0}>
					{g.tipo === 'texto' ? (
						<GanchoTexto marca={marca} arriba={g.arriba} remate={g.remate} />
					) : g.tipo === 'carro' ? (
						<GanchoCarro marca={marca} arriba={g.arriba} remate={g.remate} />
					) : (
						<GanchoEscudo marca={marca} arriba={g.arriba} remate={g.remate} />
					)}
				</Escena>
			</Sequence>
			<Sequence from={DUR_GANCHO} durationInFrames={DUR_PROBLEMA}>
				<Escena duracion={DUR_PROBLEMA} salida={0}>
					<Problema marca={marca} p={props.problema} />
				</Escena>
			</Sequence>
			<Sequence from={DUR_GANCHO + DUR_PROBLEMA} durationInFrames={DUR_GIRO}>
				<Escena duracion={DUR_GIRO} entrada={0}>
					<Giro marca={marca} texto={props.giro} logo={props.logo} />
				</Escena>
			</Sequence>
			{props.respuestas.map((r, i) => (
				<Sequence
					key={r.pregunta}
					from={inicioRespuestas + i * DUR_RESPUESTA}
					durationInFrames={DUR_RESPUESTA}
				>
					<Respuesta marca={marca} r={r} indice={i} total={n} />
				</Sequence>
			))}
			<Sequence from={inicioCta(n)}>
				<Cierre marca={marca} cta={props.cta} logo={props.logo} />
			</Sequence>
			{props.musica ? <Audio src={staticFile(props.musica)} volume={0.9} /> : null}
		</AbsoluteFill>
	);
};
