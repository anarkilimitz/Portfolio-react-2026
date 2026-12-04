import { useMemo } from 'react';
import type { GeoPermissibleObjects } from 'd3-geo';

import russiaRaw from '../data/russia.geojson?raw';
import styles from '../flightRadar.module.scss';

import {
	createRussiaPath,
	createRussiaProjection,
	MAP_VIEWBOX,
} from '../utils/projection';

const russiaGeoJson = JSON.parse(russiaRaw) as GeoPermissibleObjects;

const RussiaMap = () => {
	const mapPath = useMemo(() => {
		const projection = createRussiaProjection(russiaGeoJson);

		return createRussiaPath(russiaGeoJson, projection);
	}, []);

	return (
		<svg
			className={styles.map}
			viewBox={MAP_VIEWBOX}
			preserveAspectRatio="xMidYMid meet"
			role="img"
			aria-label="Географическая карта России"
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
			</defs>

			{mapPath && <path className={styles.land} d={mapPath} />}
		</svg>
	);
};

export default RussiaMap;
