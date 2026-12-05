import { useState } from 'react';
import { Button, Container } from 'react-bootstrap';

import RussiaMap from './components/RussiaMap';
import { getAircraft } from './services/flightRadarApi';
import type { Aircraft } from './types/flightRadar';

import styles from './flightRadar.module.scss';

type MapTheme = 'cyberpunk' | 'white';

const FlightRadar = () => {
	const [theme, setTheme] = useState<MapTheme>('cyberpunk');

	const [aircraft, setAircraft] = useState<Aircraft[]>([]);
	const [updatedAt, setUpdatedAt] = useState<string | null>(null);

	const [loading, setLoading] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const toggleTheme = () => {
		setTheme((currentTheme) =>
			currentTheme === 'cyberpunk' ? 'white' : 'cyberpunk'
		);
	};

	const loadAircraft = async () => {
		if (loading) return;

		setLoading(true);
		setError(null);

		try {
			const data = await getAircraft();

			setAircraft(data.aircraft);
			setUpdatedAt(data.updatedAt);
		} catch (error) {
			console.error('[FlightRadar]', error);

			setError('Не удалось загрузить данные о самолётах');
		} finally {
			setLoading(false);
		}
	};

	return (
		<section className={`${styles.flightRadar} ${styles[theme]}`}>
			<Container>
				<div className={styles.header}>
					<div className={styles.heading}>
						<span className={styles.eyebrow}>FLIGHT RADAR</span>

						<h2 className={styles.title}>Воздушное пространство России</h2>

						<p className={styles.description}>
							Географическая карта воздушного пространства
						</p>
					</div>

					<div>
						<Button
							variant="outline-light"
							className={styles.themeButton}
							onClick={toggleTheme}
							aria-pressed={theme === 'white'}
						>
							{theme === 'cyberpunk' ? 'Белая тема' : 'Cyberpunk тема'}
						</Button>
					</div>
				</div>

				<div className={styles.controls}>
					<Button
						className={styles.loadButton}
						onClick={loadAircraft}
						disabled={loading}
					>
						{loading ? 'Загрузка...' : 'Загрузить самолёты'}
					</Button>

					<div className={styles.flightInfo}>
						<span>Самолётов: {aircraft.length}</span>

						{updatedAt && (
							<span>
								Обновлено: {new Date(updatedAt).toLocaleTimeString('ru-RU')}
							</span>
						)}

						{error && <span role="alert">{error}</span>}
					</div>
				</div>
			</Container>

			<div className={styles.mapSection}>
				<RussiaMap aircraft={aircraft} />
			</div>
		</section>
	);
};

export default FlightRadar;
