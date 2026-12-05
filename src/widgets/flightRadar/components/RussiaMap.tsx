import type { Aircraft } from '../types/flightRadar';

import { useEffect, useMemo, useState, useRef } from 'react';
import { gsap } from 'gsap';
import type { GeoPermissibleObjects } from 'd3-geo';

import russiaRaw from '../data/russia.geojson?raw';
import airportsRaw from '../data/airports.json?raw';
import styles from '../flightRadar.module.scss';

import {
	createRussiaPath,
	createRussiaProjection,
	createRussiaGraticulePath,
	projectCoordinates,
	MAP_VIEWBOX,
} from '../utils/projection';

const russiaGeoJson = JSON.parse(russiaRaw) as GeoPermissibleObjects;

interface Airport {
	id: string;
	name: string;
	city: string | null;
	iata: string | null;
	icao: string | null;
	latitude: number;
	longitude: number;
	type: string;
}

const airportsData = JSON.parse(airportsRaw) as {
	airports: Airport[];
};

interface RussiaMapProps {
	aircraft: Aircraft[];
}

const RussiaMap = ({ aircraft }: RussiaMapProps) => {
	const mapContainerRef = useRef<HTMLDivElement>(null);
	const mapRef = useRef<SVGSVGElement>(null);

	const aircraftRefs = useRef<Map<string, SVGGElement>>(new Map());
	const previousAircraftPositions = useRef<
		Map<string, { x: number; y: number; rotation: number }>
	>(new Map());

	const [selectedAircraft, setSelectedAircraft] = useState<Aircraft | null>(
		null
	);

	const { mapPath, gridPath, projectedAirports, projectedAircraft } =
		useMemo(() => {
			const projection = createRussiaProjection(russiaGeoJson);

			const path = createRussiaPath(russiaGeoJson, projection);
			const grid = createRussiaGraticulePath(projection);

			const airports = airportsData.airports
				.map((airport) => {
					const coordinates = projectCoordinates(
						projection,
						airport.longitude,
						airport.latitude
					);

					if (!coordinates) return null;

					return {
						...airport,
						x: coordinates[0],
						y: coordinates[1],
					};
				})
				.filter((airport) => airport !== null);

			const projectedAircraft = aircraft
				.map((plane) => {
					const coordinates = projectCoordinates(
						projection,
						plane.longitude,
						plane.latitude
					);

					if (!coordinates) return null;

					return {
						...plane,
						x: coordinates[0],
						y: coordinates[1],
					};
				})
				.filter((plane) => plane !== null);

			return {
				mapPath: path,
				gridPath: grid,
				projectedAirports: airports,
				projectedAircraft,
			};
		}, [aircraft]);

	// AIRCRAFT MOVEMENT ANIMATION
	useEffect(() => {
		const currentIds = new Set<string>();

		projectedAircraft.forEach((plane) => {
			const element = aircraftRefs.current.get(plane.icao24);

			if (!element) return;

			currentIds.add(plane.icao24);

			const previous = previousAircraftPositions.current.get(plane.icao24);

			const currentRotation = plane.trueTrack ?? 0;

			let targetRotation = currentRotation;

			if (previous) {
				const rotationDifference =
					((currentRotation - previous.rotation + 540) % 360) - 180;

				targetRotation = previous.rotation + rotationDifference;
			}

			const transform = `translate(${plane.x}, ${plane.y}) rotate(${targetRotation})`;

			if (!previous) {
				gsap.set(element, {
					attr: { transform },
				});
			} else {
				gsap.to(element, {
					attr: { transform },
					duration: 1.2,
					ease: 'power2.out',
					overwrite: 'auto',
				});
			}

			previousAircraftPositions.current.set(plane.icao24, {
				x: plane.x,
				y: plane.y,
				rotation: targetRotation,
			});
		});

		// Удаляем координаты самолётов, которых больше нет на карте
		previousAircraftPositions.current.forEach((_, icao24) => {
			if (!currentIds.has(icao24)) {
				previousAircraftPositions.current.delete(icao24);
			}
		});
	}, [projectedAircraft]);

	// INTERACTIVE 3D TILT
	useEffect(() => {
		const container = mapContainerRef.current;
		const map = mapRef.current;

		if (!container || !map) return;

		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

		const coarsePointer = window.matchMedia('(hover: none), (pointer: coarse)');

		if (reducedMotion.matches || coarsePointer.matches) return;

		const rotateXTo = gsap.quickTo(map, 'rotationX', {
			duration: 0.8,
			ease: 'power2.out',
		});

		const rotateYTo = gsap.quickTo(map, 'rotationY', {
			duration: 0.8,
			ease: 'power2.out',
		});

		const handlePointerMove = (event: PointerEvent) => {
			if (event.pointerType !== 'mouse') return;

			const rect = container.getBoundingClientRect();

			const x = (event.clientX - rect.left) / rect.width;
			const y = (event.clientY - rect.top) / rect.height;

			const rotationY = (x - 0.5) * 8;
			const rotationX = (0.5 - y) * 6;

			rotateXTo(rotationX);
			rotateYTo(rotationY);
		};

		const resetTilt = () => {
			rotateXTo(0);
			rotateYTo(0);
		};

		container.addEventListener('pointermove', handlePointerMove);
		container.addEventListener('pointerleave', resetTilt);
		container.addEventListener('pointercancel', resetTilt);

		return () => {
			container.removeEventListener('pointermove', handlePointerMove);
			container.removeEventListener('pointerleave', resetTilt);
			container.removeEventListener('pointercancel', resetTilt);

			gsap.killTweensOf(map);
			gsap.set(map, { clearProps: 'transform' });
		};
	}, []);

	return (
		<div ref={mapContainerRef} className={styles.mapContainer}>
			<svg
				ref={mapRef}
				className={styles.map}
				viewBox={MAP_VIEWBOX}
				preserveAspectRatio="xMidYMid meet"
				role="img"
				aria-label="Географическая карта России с аэропортами"
			>
				<defs>
					<linearGradient
						id="russia-map-gradient"
						x1="0%"
						y1="0%"
						x2="0%"
						y2="100%"
					>
						<stop offset="0%" stopColor="var(--map-gradient-start)" />
						<stop offset="100%" stopColor="var(--map-gradient-end)" />
					</linearGradient>

					{mapPath && (
						<clipPath id="russia-map-clip">
							<path d={mapPath} />
						</clipPath>
					)}

					<linearGradient
						id="russia-scan-gradient"
						x1="0%"
						y1="0%"
						x2="100%"
						y2="0%"
					>
						<stop offset="0%" stopColor="#a8dca4" stopOpacity="0" />
						<stop offset="45%" stopColor="#a8dca4" stopOpacity="0" />
						<stop offset="65%" stopColor="#a8dca4" stopOpacity="0.5" />
						<stop offset="55%" stopColor="#a8dca4" stopOpacity="0" />
						<stop offset="100%" stopColor="#a8dca4" stopOpacity="0" />
					</linearGradient>
				</defs>

				{/* ГЕОМЕТРИЯ РОССИИ */}
				{mapPath && <path className={styles.land} d={mapPath} />}

				{/* КООРДИНАТНАЯ СЕТКА */}
				{gridPath && (
					<path
						className={styles.grid}
						d={gridPath}
						clipPath="url(#russia-map-clip)"
					/>
				)}

				{/* СКАНИРУЮЩИЙ ЛУЧ */}
				{mapPath && (
					<g clipPath="url(#russia-map-clip)">
						<rect
							className={styles.scanBeam}
							x="-500"
							y="0"
							width="500"
							height="620"
							fill="url(#russia-scan-gradient)"
						>
							<animate
								attributeName="x"
								from="-500"
								to="1000"
								dur="9s"
								repeatCount="indefinite"
							/>
						</rect>
					</g>
				)}

				{/* АЭРОПОРТЫ */}
				<g className={styles.airports}>
					{projectedAirports.map((airport) => (
						<g
							key={airport.id}
							className={styles.airport}
							transform={`translate(${airport.x}, ${airport.y})`}
						>
							<title>
								{airport.name}
								{airport.city ? ` — ${airport.city}` : ''}
								{airport.iata ? ` | IATA: ${airport.iata}` : ''}
								{airport.icao ? ` | ICAO: ${airport.icao}` : ''}
							</title>

							<circle className={styles.airportHalo} r="6" />

							<circle className={styles.airportMarker} r="2.4" />
						</g>
					))}
				</g>

				{/* САМОЛЁТЫ */}
				<g className={styles.aircrafts}>
					{projectedAircraft.map((plane) => {
						const isSelected = selectedAircraft?.icao24 === plane.icao24;

						return (
							<g
								key={plane.icao24}
								ref={(element) => {
									if (element) {
										aircraftRefs.current.set(plane.icao24, element);
									} else {
										aircraftRefs.current.delete(plane.icao24);
									}
								}}
								className={`${styles.aircraft} ${
									isSelected ? styles.aircraftSelected : ''
								}`}
								role="button"
								tabIndex={0}
								aria-label={`Выбрать самолёт ${plane.callsign || plane.icao24}`}
								aria-pressed={isSelected}
								onClick={() =>
									setSelectedAircraft((current) =>
										current?.icao24 === plane.icao24 ? null : plane
									)
								}
								onKeyDown={(event) => {
									if (event.key === 'Enter' || event.key === ' ') {
										event.preventDefault();

										setSelectedAircraft((current) =>
											current?.icao24 === plane.icao24 ? null : plane
										);
									}
								}}
							>
								<title>
									{plane.callsign || plane.icao24}
									{plane.altitude !== null
										? ` | Высота: ${plane.altitude} м`
										: ''}
									{plane.velocity !== null
										? ` | Скорость: ${plane.velocity} м/с`
										: ''}
								</title>

								<circle className={styles.aircraftHalo} r="13" />

								<line
									className={styles.aircraftDirection}
									x1="0"
									y1="-12"
									x2="0"
									y2="-25"
								/>

								<circle className={styles.aircraftHalo} r="13" />

								<path
									className={styles.aircraftMarker}
									d="M0 -9 L2 -2 L7 2 L7 4 L2 2 L1 7 L3 8 L3 9 L0 8 L-3 9 L-3 8 L-1 7 L-7 4 L-7 2 L-2 -2 Z"
								/>
								<text
									className={styles.aircraftLabel}
									x="14"
									y="-12"
									transform={`rotate(-${plane.trueTrack ?? 0})`}
								>
									<tspan x="14" dy="0">
										{plane.callsign.trim() || plane.icao24}
									</tspan>

									{plane.altitude !== null && (
										<tspan x="14" dy="13">
											{`${Math.round(plane.altitude).toLocaleString(
												'ru-RU'
											)} м`}
										</tspan>
									)}
								</text>
							</g>
						);
					})}
				</g>
			</svg>

			{selectedAircraft && (
				<div className={styles.aircraftPanel}>
					<div className={styles.aircraftPanelHeader}>
						<div>
							<span className={styles.aircraftPanelEyebrow}>
								SELECTED AIRCRAFT
							</span>

							<h3 className={styles.aircraftPanelTitle}>
								{selectedAircraft.callsign || selectedAircraft.icao24}
							</h3>

							<p className={styles.aircraftPanelDescription}>
								ICAO24: {selectedAircraft.icao24}
							</p>
						</div>

						<button
							type="button"
							className={styles.aircraftPanelClose}
							onClick={() => setSelectedAircraft(null)}
							aria-label="Закрыть информацию о самолёте"
						>
							×
						</button>
					</div>

					<div className={styles.aircraftPanelGrid}>
						<div className={styles.aircraftPanelItem}>
							<span>Высота</span>
							<strong>
								{selectedAircraft.altitude !== null
									? `${selectedAircraft.altitude.toLocaleString('ru-RU')} м`
									: 'Нет данных'}
							</strong>
						</div>

						<div className={styles.aircraftPanelItem}>
							<span>Скорость</span>
							<strong>
								{selectedAircraft.velocity !== null
									? `${Math.round(
											selectedAircraft.velocity * 3.6
									  ).toLocaleString('ru-RU')} км/ч`
									: 'Нет данных'}
							</strong>
						</div>

						<div className={styles.aircraftPanelItem}>
							<span>Курс</span>
							<strong>
								{selectedAircraft.trueTrack !== null
									? `${Math.round(selectedAircraft.trueTrack)}°`
									: 'Нет данных'}
							</strong>
						</div>

						<div className={styles.aircraftPanelItem}>
							<span>Вертикальная скорость</span>
							<strong>
								{selectedAircraft.verticalRate !== null
									? `${selectedAircraft.verticalRate} м/с`
									: 'Нет данных'}
							</strong>
						</div>

						<div className={styles.aircraftPanelItem}>
							<span>Широта</span>
							<strong>{selectedAircraft.latitude.toFixed(4)}°</strong>
						</div>

						<div className={styles.aircraftPanelItem}>
							<span>Долгота</span>
							<strong>{selectedAircraft.longitude.toFixed(4)}°</strong>
						</div>
					</div>

					<div className={styles.aircraftPanelFooter}>
						{selectedAircraft.onGround ? 'На земле' : 'В воздухе'}
						<span>{selectedAircraft.originCountry}</span>
					</div>
				</div>
			)}
		</div>
	);
};

export default RussiaMap;
