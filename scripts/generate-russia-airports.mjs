import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

const SOURCE_URL =
	'https://davidmegginson.github.io/ourairports-data/airports.csv';

const OUTPUT_PATH = resolve('src/widgets/flightRadar/data/airports.json');

function parseCsv(csv) {
	const rows = [];
	let row = [];
	let field = '';
	let quoted = false;

	for (let i = 0; i < csv.length; i++) {
		const char = csv[i];

		if (quoted) {
			if (char === '"' && csv[i + 1] === '"') {
				field += '"';
				i++;
			} else if (char === '"') {
				quoted = false;
			} else {
				field += char;
			}
			continue;
		}

		if (char === '"') {
			quoted = true;
		} else if (char === ',') {
			row.push(field);
			field = '';
		} else if (char === '\n') {
			row.push(field);
			rows.push(row);
			row = [];
			field = '';
		} else if (char !== '\r') {
			field += char;
		}
	}

	if (field || row.length) {
		row.push(field);
		rows.push(row);
	}

	return rows;
}

async function generateAirports() {
	console.log('Загружаем данные OurAirports...');

	const response = await fetch(SOURCE_URL);

	if (!response.ok) {
		throw new Error(`Ошибка загрузки CSV: ${response.status}`);
	}

	const csv = await response.text();
	const [headers, ...rows] = parseCsv(csv);

	const column = Object.fromEntries(
		headers.map((header, index) => [header, index])
	);

	const get = (row, key) => row[column[key]]?.trim() ?? '';

	const airports = rows
		.filter((row) => {
			const type = get(row, 'type');

			return (
				get(row, 'iso_country') === 'RU' &&
				get(row, 'scheduled_service') === 'yes' &&
				['large_airport', 'medium_airport'].includes(type)
			);
		})
		.map((row) => ({
			id: get(row, 'ident'),
			name: get(row, 'name'),
			city: get(row, 'municipality') || null,
			iata: get(row, 'iata_code') || null,
			icao: get(row, 'icao_code') || null,
			latitude: Number(get(row, 'latitude_deg')),
			longitude: Number(get(row, 'longitude_deg')),
			type: get(row, 'type'),
		}))
		.filter(
			(airport) =>
				airport.id &&
				Number.isFinite(airport.latitude) &&
				Number.isFinite(airport.longitude)
		);

	await mkdir(dirname(OUTPUT_PATH), { recursive: true });

	await writeFile(
		OUTPUT_PATH,
		JSON.stringify(
			{
				source: 'OurAirports',
				retrievedAt: new Date().toISOString(),
				airports,
			},
			null,
			2
		)
	);

	console.log(`Готово. Найдено аэропортов: ${airports.length}`);
	console.log(`Файл: ${OUTPUT_PATH}`);
}

generateAirports().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
