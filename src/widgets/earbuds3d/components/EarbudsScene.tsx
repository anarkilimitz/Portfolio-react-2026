import { Suspense, useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Center, Html, useGLTF } from '@react-three/drei';
import { MathUtils, Group, Mesh, MeshStandardMaterial } from 'three';

import { DNA } from 'react-loader-spinner';

interface EarbudsModelProps {
	rotation: number;
	zoom: number;
	tilt: number;
	assembly: number;
	onRotationChange: (delta: number) => void;
	onTiltChange: (delta: number) => void;
}

function EarbudsModel({
	rotation,
	tilt,
	zoom,
	assembly,
	onRotationChange,
	onTiltChange,
}: EarbudsModelProps) {
	const { scene } = useGLTF('/models/wireless-earbuds.glb');

	const model = useMemo(() => scene.clone(true), [scene]);
	const modelRef = useRef<Group>(null);

	const { gl, invalidate } = useThree();

	useEffect(() => {
		invalidate();
	}, [rotation, tilt, zoom, assembly, invalidate]);

	const dragRef = useRef({
		active: false,
		x: 0,
		y: 0,
	});

	useEffect(() => {
		const canvas = gl.domElement;

		const handlePointerDown = (event: PointerEvent) => {
			if (event.button !== 0) return;

			dragRef.current = {
				active: true,
				x: event.clientX,
				y: event.clientY,
			};

			canvas.setPointerCapture(event.pointerId);
		};

		const handlePointerMove = (event: PointerEvent) => {
			if (!dragRef.current.active) return;

			const deltaX = event.clientX - dragRef.current.x;
			const deltaY = event.clientY - dragRef.current.y;

			dragRef.current.x = event.clientX;
			dragRef.current.y = event.clientY;

			onRotationChange(deltaX * 0.5);
			onTiltChange(deltaY * 0.5);
		};

		const handlePointerUp = () => {
			dragRef.current.active = false;
		};

		canvas.addEventListener('pointerdown', handlePointerDown);
		canvas.addEventListener('pointermove', handlePointerMove);
		canvas.addEventListener('pointerup', handlePointerUp);
		canvas.addEventListener('pointercancel', handlePointerUp);
		canvas.addEventListener('lostpointercapture', handlePointerUp);

		return () => {
			canvas.removeEventListener('pointerdown', handlePointerDown);
			canvas.removeEventListener('pointermove', handlePointerMove);
			canvas.removeEventListener('pointerup', handlePointerUp);
			canvas.removeEventListener('pointercancel', handlePointerUp);
			canvas.removeEventListener('lostpointercapture', handlePointerUp);
		};
	}, [gl, onRotationChange, onTiltChange]);

	// Получаем отдельные объекты и сохраняем их исходные координаты.
	const nodes = useMemo(() => {
		const lid = model.getObjectByName('Lid');
		const leftBud = model.getObjectByName('Bud_Left');
		const rightBud = model.getObjectByName('Bud_Right');

		return {
			lid,
			lidInitialRotation: lid?.rotation.x ?? 0,

			leftBud,
			leftInitialPosition: leftBud?.position.clone() ?? null,

			rightBud,
			rightInitialPosition: rightBud?.position.clone() ?? null,
		};
	}, [model]);

	// Настраиваем материалы модели.
	useMemo(() => {
		model.traverse((object) => {
			if (!(object instanceof Mesh)) return;

			const materials = Array.isArray(object.material)
				? object.material
				: [object.material];

			materials.forEach((material) => {
				if (!(material instanceof MeshStandardMaterial)) return;

				// Немного осветляем тёмные элементы.
				const brightness = material.color.getHSL({ h: 0, s: 0, l: 0 }).l;

				if (brightness < 0.25) {
					material.color.multiplyScalar(1.35);
				}

				// Добавляем глянцевость.
				material.roughness = Math.min(material.roughness, 0.28);
				material.metalness = Math.max(material.metalness, 0.15);
			});
		});
	}, [model]);

	useFrame(() => {
		// Вращение и масштаб всей модели.
		if (modelRef.current) {
			modelRef.current.rotation.y = (rotation * Math.PI) / 180;
			modelRef.current.rotation.x = (tilt * Math.PI) / 180;
			modelRef.current.scale.setScalar(18 * zoom);
		}

		// Преобразуем значение ползунка 0–100 в последовательные этапы.
		const progress = assembly / 100;

		const lidProgress = MathUtils.clamp(progress / 0.3, 0, 1);
		const leftProgress = MathUtils.clamp((progress - 0.3) / 0.35, 0, 1);
		const rightProgress = MathUtils.clamp((progress - 0.65) / 0.35, 0, 1);

		// Открываем крышку.
		if (nodes.lid) {
			nodes.lid.rotation.x = nodes.lidInitialRotation + 1.6 - lidProgress * 1.9;
		}

		// Поднимаем левый наушник.
		if (nodes.leftBud && nodes.leftInitialPosition) {
			nodes.leftBud.position.set(
				nodes.leftInitialPosition.x + 0.045 * leftProgress,
				nodes.leftInitialPosition.y + 0.025 * leftProgress,
				nodes.leftInitialPosition.z + 0.01 * leftProgress
			);
		}

		// Поднимаем правый наушник.
		if (nodes.rightBud && nodes.rightInitialPosition) {
			nodes.rightBud.position.set(
				nodes.rightInitialPosition.x - 0.015 * rightProgress,
				nodes.rightInitialPosition.y + 0.025 * rightProgress,
				nodes.rightInitialPosition.z + 0.035 * rightProgress
			);
		}
	});

	return (
		<group ref={modelRef}>
			<Center>
				<primitive object={model} />
			</Center>
		</group>
	);
}

interface EarbudsSceneProps {
	rotation: number;
	tilt: number;
	zoom: number;
	assembly: number;
	onRotationChange: (delta: number) => void;
	onTiltChange: (delta: number) => void;
}

function EarbudsScene({
	rotation,
	tilt,
	zoom,
	assembly,
	onRotationChange,
	onTiltChange,
}: EarbudsSceneProps) {
	return (
		<Canvas
			camera={{
				position: [0, 0, 2.4],
				fov: 40,
				near: 0.01,
				far: 100,
			}}
			dpr={[1, 1.5]}
			gl={{ antialias: true, alpha: true }}
			frameloop="demand"
		>
			<ambientLight intensity={1.4} />

			<directionalLight position={[4, 5, 5]} intensity={2} />

			<directionalLight position={[-4, 2, -3]} intensity={1} />

			<Suspense
				fallback={
					<Html center>
						<DNA
							height="300"
							width="300"
							ariaLabel="three-dots-loading"
							visible={true}
						/>
					</Html>
				}
			>
				<EarbudsModel
					rotation={rotation}
					tilt={tilt}
					zoom={zoom}
					assembly={assembly}
					onRotationChange={onRotationChange}
					onTiltChange={onTiltChange}
				/>
			</Suspense>
		</Canvas>
	);
}

useGLTF.preload('/models/wireless-earbuds.glb');

export default EarbudsScene;
