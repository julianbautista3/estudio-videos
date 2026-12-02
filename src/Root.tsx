import React from 'react';
import {Composition, Folder} from 'remotion';
import {marcas} from './marcas';
import {
	AnuncioProducto,
	calcularDuracion,
} from './plantillas/AnuncioProducto';
import {
	calcularDuracionVideoConCTA,
	VideoConCTA,
} from './plantillas/VideoConCTA';
import {
	AnunciaPreguntas,
	calcularDuracionPreguntas,
} from './plantillas/AnunciaPreguntas';
import {tamanos, videos} from './videos';

// Arma una composición por video, agrupadas por marca en el editor (npm run dev).
export const Root: React.FC = () => {
	return (
		<>
			{Object.keys(marcas).map((idMarca) => (
				<Folder key={idMarca} name={idMarca}>
					{videos
						.filter((v) => v.props.marca === idMarca)
						.map((v) =>
							v.plantilla === 'AnunciaPreguntas' ? (
								<Composition
									key={v.id}
									id={v.id}
									component={AnunciaPreguntas}
									calculateMetadata={calcularDuracionPreguntas}
									durationInFrames={300}
									fps={30}
									{...tamanos[v.formato]}
									defaultProps={v.props}
								/>
							) : v.plantilla === 'VideoConCTA' ? (
								<Composition
									key={v.id}
									id={v.id}
									component={VideoConCTA}
									calculateMetadata={calcularDuracionVideoConCTA}
									durationInFrames={300}
									fps={30}
									{...tamanos[v.formato]}
									defaultProps={v.props}
								/>
							) : (
								<Composition
									key={v.id}
									id={v.id}
									component={AnuncioProducto}
									calculateMetadata={calcularDuracion}
									durationInFrames={300}
									fps={30}
									{...tamanos[v.formato]}
									defaultProps={v.props}
								/>
							),
						)}
				</Folder>
			))}
		</>
	);
};
