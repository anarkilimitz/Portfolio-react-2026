import { useState } from 'react';
import { Button, Container } from 'react-bootstrap';

import RussiaMap from './components/RussiaMap';
import styles from './flightRadar.module.scss';

type MapTheme = 'cyberpunk' | 'white';

const FlightRadar = () => {
	const [theme, setTheme] = useState<MapTheme>('cyberpunk');

	const toggleTheme = () => {
		setTheme((currentTheme) =>
			currentTheme === 'cyberpunk' ? 'white' : 'cyberpunk'
		);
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

					<Button
						variant="outline-light"
						className={styles.themeButton}
						onClick={toggleTheme}
						aria-pressed={theme === 'white'}
					>
						{theme === 'cyberpunk' ? 'Белая тема' : 'Cyberpunk тема'}
					</Button>
				</div>
			</Container>

			<div className={styles.mapContainer}>
				<RussiaMap />
			</div>
		</section>
	);
};

export default FlightRadar;
