import { geoConicConformal, geoGraticule, geoPath } from 'd3-geo';
import type { GeoPermissibleObjects, GeoProjection } from 'd3-geo';

const MAP_WIDTH = 1000;
const MAP_HEIGHT = 620;
const MAP_PADDING = 32;

export const createRussiaProjection = (
	geometry: GeoPermissibleObjects
): GeoProjection =>
	geoConicConformal()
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

export const createRussiaPath = (
	geometry: GeoPermissibleObjects,
	projection: GeoProjection
): string | null => geoPath(projection)(geometry);

export const createRussiaGraticulePath = (
	projection: GeoProjection
): string | null => {
	const graticule = geoGraticule().step([20, 10])();

	return geoPath(projection)(graticule);
};

export const projectCoordinates = (
	projection: GeoProjection,
	longitude: number,
	latitude: number
): [number, number] | null => {
	const coordinates = projection([longitude, latitude]);

	if (!coordinates) return null;

	return coordinates as [number, number];
};

export const MAP_VIEWBOX = `0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`;
