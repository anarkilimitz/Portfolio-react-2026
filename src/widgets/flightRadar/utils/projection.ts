import { geoConicConformal, geoPath } from 'd3-geo';
import type { GeoPermissibleObjects, GeoProjection } from 'd3-geo';

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 620;

const MAP_PADDING = 32;

/**
 * Creates a geographic projection centered on Russia.
 *
 * The same projection must be used for both the country geometry
 * and aircraft coordinates.
 */
export const createRussiaProjection = (
	geometry: GeoPermissibleObjects
): GeoProjection => {
	return geoConicConformal()
		.parallels([40, 70])
		.rotate([-100, 0])
		.fitExtent(
			[
				[MAP_PADDING, MAP_PADDING],
				[MAP_WIDTH - MAP_PADDING, MAP_HEIGHT - MAP_PADDING],
			],
			geometry
		)
		.precision(0.5);
};

export const createRussiaPath = (
	geometry: GeoPermissibleObjects,
	projection: GeoProjection
): string | null => {
	return geoPath(projection)(geometry);
};

export const MAP_VIEWBOX = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;
