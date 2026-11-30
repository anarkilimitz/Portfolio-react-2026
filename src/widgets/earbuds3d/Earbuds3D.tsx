import { useCallback, useState } from 'react';
import { Container } from 'react-bootstrap';

import EarbudsScene from './components/EarbudsScene';
import styles from './earbuds3d.module.scss';

function Earbuds3D() {
	const [rotation, setRotation] = useState(320);
	const [zoom, setZoom] = useState(0.7);
	const [assembly, setAssembly] = useState(0);
	const [tilt, setTilt] = useState(0);

	const handleRotationChange = useCallback((delta: number) => {
		setRotation((prev) => (prev + delta + 360) % 360);
	}, []);

	const handleTiltChange = useCallback((delta: number) => {
		setTilt((prev) => Math.max(-60, Math.min(60, prev + delta)));
	}, []);

	return (
		<section className={styles.section}>
			<Container>
				<div className={styles.header}>
					<span className={styles.label}>INTERACTIVE EXPERIMENT</span>

					<h2 className={styles.title}>
						Wireless <span>Earbuds</span>
					</h2>

					<p className={styles.description}>
						Explore the 3D model, adjust its position and discover how the
						wireless earbuds are assembled.
					</p>
				</div>

				<div className={styles.sceneWrapper}>
					<div className={styles.scene}>
						<EarbudsScene
							rotation={rotation}
							zoom={zoom}
							tilt={tilt}
							assembly={assembly}
							onRotationChange={handleRotationChange}
							onTiltChange={handleTiltChange}
						/>
					</div>
				</div>

				<div className={styles.controls}>
					<div className={styles.control}>
						<div className={styles.controlHeader}>
							<label htmlFor="earbuds-rotation">ROTATION</label>
							<span>{Math.round(rotation)}°</span>
						</div>

						<input
							id="earbuds-rotation"
							type="range"
							min="0"
							max="360"
							step="1"
							value={rotation}
							onChange={(event) => setRotation(Number(event.target.value))}
						/>
					</div>

					<div className={styles.control}>
						<div className={styles.controlHeader}>
							<label htmlFor="earbuds-tilt">TILT</label>
							<span>{Math.round(tilt)}°</span>
						</div>

						<input
							id="earbuds-tilt"
							type="range"
							min="-60"
							max="60"
							step="1"
							value={tilt}
							onChange={(event) => setTilt(Number(event.target.value))}
						/>
					</div>

					<div className={styles.control}>
						<div className={styles.controlHeader}>
							<label htmlFor="earbuds-zoom">ZOOM</label>
							<span>{zoom.toFixed(2)}x</span>
						</div>

						<input
							id="earbuds-zoom"
							type="range"
							min="0.5"
							max="1"
							step="0.01"
							value={zoom}
							onChange={(event) => setZoom(Number(event.target.value))}
						/>
					</div>

					<div className={styles.control}>
						<div className={styles.controlHeader}>
							<label htmlFor="earbuds-assembly">ASSEMBLY</label>
							<span>{assembly}%</span>
						</div>

						<input
							id="earbuds-assembly"
							type="range"
							min="0"
							max="100"
							step="1"
							value={assembly}
							onChange={(event) => setAssembly(Number(event.target.value))}
						/>
					</div>
				</div>

				<p className={styles.credit}>
					3D model:{' '}
					<a
						href="https://vinish.dev/free-3d-models/"
						target="_blank"
						rel="noopener noreferrer"
					>
						Wireless Earbuds by vinish.dev
					</a>
					{' · '}
					CC BY 4.0
				</p>
			</Container>
		</section>
	);
}

export default Earbuds3D;
