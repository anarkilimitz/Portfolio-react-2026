import type { FlightRadarResponse } from '../types/flightRadar';

export const getAircraft = async (): Promise<FlightRadarResponse> => {
	const response = await fetch('/backend/api/flight-radar.php');

	if (!response.ok) {
		throw new Error(`Flight Radar API error: ${response.status}`);
	}

	return response.json() as Promise<FlightRadarResponse>;
};
