import React from 'react';
import {
	AbsoluteFill,
	Audio,
	Img,
	interpolate,
	OffthreadVideo,
	Sequence,
	spring,
	staticFile,
	useCurrentFrame,
	useVideoConfig,
	type CalculateMetadataFunction,
} from 'remotion';
import {marcas, type IdMarca, type Marca} from '../marcas';

// Mejora un video ya grabado (por ejemplo, de WhatsApp): gancho grande al
// inicio, subtítulos con palabras clave resaltadas y un cierre con llamado a la
// acción hacia la landing. Pensada para vertical (1080x1920).
export type Subtitulo = {
	/** Segundo en que aparece */
	desde: number;
	/** Segundo en que desaparece */
	hasta: number;
	/** Texto; lo que va entre *asteriscos* se resalta con el color de la marca */
	texto: string;
};

export type PropsVideoConCTA = {
	marca: IdMarca;
	/** Video dentro de public/, ya en 1080x1920 */
	video: string;
	/** Segundos del video que se usan */
	duracionVideo: number;
	/** Gancho grande del inicio: línea de arriba y remate resaltado */
	gancho: {arriba: string; medio: string; remate: string; hasta: number};
	subtitulos: Subtitulo[];
	cta: {
		pregunta: string;
		titulo: string;
		/** Dirección de la landing, tal cual se lee en pantalla */
		web: string;
		/** Beneficios cortos, tomados de la landing */
		puntos: string[];
		pie: string;
	};
	/** Logo del cierre (va sobre el color de la marca); por defecto, el de la marca */
	logoCierre?: string;
	/** Sonido del cierre dentro de public/ (opcional) */
	sonidoCierre?: string;
};

const FPS = 30;
const DUR_CTA = 165;
const TRANSICION = 14;

const inicioCta = (p: PropsVideoConCTA) =>
	Math.round(p.duracionVideo * FPS) - TRANSICION;

export const calcularDuracionVideoConCTA: CalculateMetadataFunction<
	PropsVideoConCTA
> = ({props}) => ({
	durationInFrames: inicioCta(props) + DUR_CTA,
	fps: FPS,
});

/** Unidad de medida: 1 = 1px en un video de 1080 de ancho */
const useU = () => useVideoConfig().width / 1080;

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Parte "hola *mundo* x" en trozos con su marca de resaltado */
const partes = (texto: string) =>
	texto
		.split('*')
		.map((t, i) => ({t, resaltado: i % 2 === 1}))
		.filter((p) => p.t.trim().length > 0)
		.reduce<{t: string; resaltado: boolean}[]>((acc, p) => {
			// Una coma o punto suelto se pega a la palabra anterior
			const previo = acc[acc.length - 1];
			if (previo && /^[.,:;!?]+$/.test(p.t.trim())) {
				previo.t = previo.t.trim() + p.t.trim();
				return acc;
			}
			return [...acc, {...p}];
		}, []);

const Gancho: React.FC<{marca: Marca; g: PropsVideoConCTA['gancho']}> = ({
	marca,
	g,
}) => {
	const u = useU();
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const fin = g.hasta * fps;
	const salida = interpolate(frame, [fin - 8, fin], [1, 0], clamp);
	const entra = (s: number) =>
		spring({frame: frame - s * fps, fps, config: {damping: 13, mass: 0.6}});
	const a = entra(0);
	const b = entra(1.5);
	const c = entra(2.3);
	return (
		<AbsoluteFill style={{opacity: salida}}>
			{/* Velo oscuro arriba: tapa el título original y da contraste */}
			<div
				style={{
					position: 'absolute',
					top: 0,
					left: 0,
					right: 0,
					height: 820 * u,
					background:
						'linear-gradient(180deg, rgba(20,19,18,0.97) 0%, rgba(20,19,18,0.96) 58%, rgba(20,19,18,0) 100%)',
				}}
			/>
			<div
				style={{
					position: 'absolute',
					top: 150 * u,
					left: 60 * u,
					right: 60 * u,
					display: 'flex',
					flexDirection: 'column',
					alignItems: 'center',
					gap: 18 * u,
					fontFamily: marca.fuentes.titulo,
					fontWeight: marca.fuentes.pesoTitulo,
					textAlign: 'center',
				}}
			>
				<div
					style={{
						fontSize: 64 * u,
						letterSpacing: 2 * u,
						color: marca.colores.texto,
						textTransform: 'uppercase',
						opacity: a,
						transform: `translateY(${(1 - a) * -40 * u}px)`,
					}}
				>
					{g.arriba}
				</div>
				<div
					style={{
						fontSize: 84 * u,
						lineHeight: 1.05,
						color: marca.colores.texto,
						opacity: b,
						transform: `translateY(${(1 - b) * 40 * u}px)`,
					}}
				>
					{g.medio}
				</div>
				<div
					style={{
						fontSize: 128 * u,
						lineHeight: 1,
						color: marca.colores.textoSobrePrimario,
						backgroundColor: marca.colores.primario,
						padding: `${14 * u}px ${44 * u}px ${20 * u}px`,
						borderRadius: 24 * u,
						transform: `scale(${c}) rotate(${(1 - c) * -8 - 2}deg)`,
						boxShadow: `0 ${16 * u}px ${40 * u}px rgba(0,0,0,0.45)`,
					}}
				>
					{g.remate}
				</div>
			</div>
		</AbsoluteFill>
	);
};

const Subtitulos: React.FC<{marca: Marca; lista: Subtitulo[]}> = ({
	marca,
	lista,
}) => {
	const u = useU();
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const t = frame / fps;
	const actual = lista.find((s) => t >= s.desde && t < s.hasta);
	if (!actual) return null;
	const s = spring({
		frame: frame - Math.round(actual.desde * fps),
		fps,
		config: {damping: 12, mass: 0.5},
	});
	return (
		<AbsoluteFill
			style={{
				justifyContent: 'flex-start',
				alignItems: 'center',
				paddingTop: 1380 * u,
				paddingLeft: 70 * u,
				paddingRight: 70 * u,
			}}
		>
			<div
				style={{
					display: 'flex',
					flexWrap: 'wrap',
					justifyContent: 'center',
					alignItems: 'center',
					columnGap: 20 * u,
					rowGap: 10 * u,
					fontFamily: marca.fuentes.titulo,
					fontWeight: marca.fuentes.pesoTitulo,
					fontSize: 76 * u,
					lineHeight: 1.12,
					textAlign: 'center',
					color: '#ffffff',
					transform: `scale(${0.82 + 0.18 * s})`,
					opacity: Math.min(1, s * 1.6),
					textShadow: `0 ${4 * u}px ${18 * u}px rgba(0,0,0,0.85), 0 0 ${4 * u}px rgba(0,0,0,0.9)`,
					WebkitTextStroke: `${2 * u}px rgba(0,0,0,0.55)`,
				}}
			>
				{partes(actual.texto).map((p, i) =>
					p.resaltado ? (
						<span
							key={i}
							style={{
								backgroundColor: marca.colores.primario,
								color: marca.colores.textoSobrePrimario,
								padding: `${2 * u}px ${18 * u}px ${8 * u}px`,
								borderRadius: 16 * u,
								textShadow: 'none',
								WebkitTextStroke: '0px transparent',
								transform: 'rotate(-1.5deg)',
								display: 'inline-block',
							}}
						>
							{p.t.trim()}
						</span>
					) : (
						<span key={i}>{p.t.trim()}</span>
					),
				)}
			</div>
		</AbsoluteFill>
	);
};

const Check: React.FC<{color: string; size: number}> = ({color, size}) => (
	<svg width={size} height={size} viewBox="0 0 24 24">
		<circle cx="12" cy="12" r="12" fill={color} />
		<path
			d="M6.5 12.5l3.5 3.5 7.5-8"
			stroke="#e8231a"
			strokeWidth="3"
			fill="none"
			strokeLinecap="round"
			strokeLinejoin="round"
		/>
	</svg>
);

const Cierre: React.FC<{
	marca: Marca;
	cta: PropsVideoConCTA['cta'];
	logo: string;
}> = ({marca, cta, logo: rutaLogo}) => {
	const u = useU();
	const frame = useCurrentFrame();
	const {fps} = useVideoConfig();
	const entra = (retraso: number, damping = 14) =>
		spring({frame: frame - retraso, fps, config: {damping, mass: 0.6}});
	// Cortina roja que sube y tapa el video
	const cortina = interpolate(frame, [0, TRANSICION], [100, 0], {
		...clamp,
		easing: (x) => 1 - Math.pow(1 - x, 3),
	});
	const logo = entra(10, 200);
	const pregunta = entra(16);
	const titulo = entra(24, 11);
	const boton = entra(40, 10);
	const pulso = 1 + Math.max(0, Math.sin((frame - 60) / 5)) * 0.05 * (frame > 60 ? 1 : 0);
	const flecha = Math.abs(Math.sin(frame / 6)) * 26 * u;
	const brillo = interpolate((frame - 55) % 60, [0, 25], [-40, 140], clamp);
	return (
		<AbsoluteFill style={{transform: `translateY(${cortina}%)`}}>
			<AbsoluteFill
				style={{
					background: `radial-gradient(circle at 50% 38%, ${marca.colores.acento} 0%, ${marca.colores.primario} 45%, #9c120c 100%)`,
				}}
			/>
			{/* Franjas diagonales de fondo, en movimiento */}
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
					fontFamily: marca.fuentes.titulo,
					color: '#ffffff',
					textAlign: 'center',
				}}
			>
				<Img
					src={staticFile(rutaLogo)}
					style={{
						width: 460 * u,
						opacity: logo,
						transform: `translateY(${(1 - logo) * -30 * u}px)`,
						marginBottom: 70 * u,
					}}
				/>
				<div
					style={{
						fontWeight: 900,
						fontSize: 58 * u,
						lineHeight: 1.15,
						opacity: pregunta,
						transform: `translateY(${(1 - pregunta) * 30 * u}px)`,
					}}
				>
					{cta.pregunta}
				</div>
				<div
					style={{
						fontWeight: 900,
						fontSize: 148 * u,
						lineHeight: 0.95,
						marginTop: 30 * u,
						textTransform: 'uppercase',
						transform: `scale(${titulo})`,
						textShadow: `0 ${10 * u}px ${30 * u}px rgba(0,0,0,0.35)`,
					}}
				>
					{cta.titulo}
				</div>
				{/* Botón con la web */}
				<div
					style={{
						marginTop: 80 * u,
						position: 'relative',
						overflow: 'hidden',
						display: 'flex',
						alignItems: 'center',
						gap: 22 * u,
						backgroundColor: '#ffffff',
						color: marca.colores.primario,
						fontWeight: 900,
						// Webs largas (con ruta) bajan de tamaño para quedar en una línea.
						fontSize: (cta.web.length > 30 ? 36 : cta.web.length > 22 ? 46 : 58) * u,
						whiteSpace: 'nowrap',
						padding: `${34 * u}px ${(cta.web.length > 30 ? 36 : cta.web.length > 22 ? 44 : 54) * u}px`,
						borderRadius: 999,
						boxShadow: `0 ${18 * u}px ${50 * u}px rgba(0,0,0,0.35)`,
						transform: `scale(${boton * pulso})`,
					}}
				>
					{cta.web}
					<svg width={56 * u} height={56 * u} viewBox="0 0 24 24">
						<path
							d="M4 12h14M13 6l6 6-6 6"
							stroke={marca.colores.primario}
							strokeWidth="3.2"
							fill="none"
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</svg>
					<div
						style={{
							position: 'absolute',
							top: 0,
							bottom: 0,
							left: `${brillo}%`,
							width: '22%',
							background:
								'linear-gradient(90deg, transparent, rgba(232,35,26,0.18), transparent)',
							transform: 'skewX(-20deg)',
						}}
					/>
				</div>
				{/* Flecha que señala el botón */}
				<svg
					width={90 * u}
					height={90 * u}
					viewBox="0 0 24 24"
					style={{
						marginTop: 24 * u,
						opacity: boton,
						transform: `translateY(${flecha}px) rotate(180deg)`,
					}}
				>
					<path
						d="M12 20V5M6 11l6-6 6 6"
						stroke="#ffffff"
						strokeWidth="3"
						fill="none"
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				</svg>
				<div
					style={{
						marginTop: 30 * u,
						display: 'flex',
						flexDirection: 'column',
						alignItems: 'flex-start',
						gap: 22 * u,
					}}
				>
					{cta.puntos.map((p, i) => {
						const s = entra(58 + i * 8);
						return (
							<div
								key={p}
								style={{
									display: 'flex',
									alignItems: 'center',
									gap: 22 * u,
									fontWeight: 900,
									fontSize: 48 * u,
									opacity: s,
									transform: `translateX(${(1 - s) * -60 * u}px)`,
								}}
							>
								<Check color="#ffffff" size={52 * u} />
								{p}
							</div>
						);
					})}
				</div>
				<div
					style={{
						marginTop: 70 * u,
						fontWeight: 400,
						fontSize: 40 * u,
						opacity: entra(90) * 0.92,
					}}
				>
					{cta.pie}
				</div>
			</AbsoluteFill>
		</AbsoluteFill>
	);
};

export const VideoConCTA: React.FC<PropsVideoConCTA> = (props) => {
	const marca = marcas[props.marca];
	const frame = useCurrentFrame();
	const desdeCta = inicioCta(props);
	// Acercamiento muy lento para que el video se sienta más vivo
	const zoom = interpolate(frame, [0, desdeCta + TRANSICION], [1, 1.05], clamp);
	return (
		<AbsoluteFill style={{backgroundColor: marca.colores.fondo}}>
			<Sequence durationInFrames={desdeCta + TRANSICION}>
				<AbsoluteFill style={{transform: `scale(${zoom})`}}>
					<OffthreadVideo
						src={staticFile(props.video)}
						style={{width: '100%', height: '100%', objectFit: 'cover'}}
					/>
				</AbsoluteFill>
				<Subtitulos marca={marca} lista={props.subtitulos} />
				<Gancho marca={marca} g={props.gancho} />
			</Sequence>
			<Sequence from={desdeCta}>
				<Cierre
					marca={marca}
					cta={props.cta}
					logo={props.logoCierre ?? marca.logo}
				/>
			</Sequence>
			{props.sonidoCierre ? (
				<Sequence from={desdeCta - 26}>
					<Audio src={staticFile(props.sonidoCierre)} volume={0.8} />
				</Sequence>
			) : null}
		</AbsoluteFill>
	);
};
