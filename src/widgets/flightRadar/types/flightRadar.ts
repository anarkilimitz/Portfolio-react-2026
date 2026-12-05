export interface Aircraft {
	icao24: string;
	callsign: string;
	originCountry: string;

	longitude: number;
	latitude: number;

	altitude: number | null;
	velocity: number | null;
	trueTrack: number | null;

	verticalRate: number | null;
	onGround: boolean;

	lastContact: number;
}

export interface FlightRadarResponse {
	source: string;
	updatedAt: string;
	aircraft: Aircraft[];
}
