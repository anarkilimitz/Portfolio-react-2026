import { lazy, Suspense, RefObject } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';

import type Lenis from 'lenis';
import './styles/global.scss';
import './styles/variables.scss';
import 'bootstrap/dist/css/bootstrap.min.css';

import Header from '../widgets/header/header';
import Footer from '../widgets/footer/footer';
import About from '../widgets/about/about';
import Projects from '../widgets/projects/projects';
import TitleNewsSection from '../widgets/titleNewsSection/titleNewsSection';
import ProjectsSlider from '../widgets/projectSlider/projectSlider';
import NexusCmsSlider from '../widgets/nexusCmsSlider/NexusCmsSlider';
import OrqentivaSlider from '../widgets/orqentivaSlider/OrqentivaSlider';
import Movies from '../widgets/movies/movies';

import ScrollToTopButton from '../shared/ui/buttons/upScroll/ScrollToTopButton';

import Policy from '../pages/policy/policy';
const Page404 = lazy(() => import('../pages/404/Page404'));
const Earbuds3D = lazy(() => import('../widgets/earbuds3d/Earbuds3D'));

// хук контроллер для плавной прокрутки к блокам и сама плавная прокрутка инициализирована там!!!
import { useAppController } from './hooks/useAppController';
// яндекс метрика
import { useYandexMetrika } from '../shared/hooks/useYandexMetrika';

// интерфейс для пропсов MainLayout
interface MainLayoutProps {
	contactsRef: RefObject<HTMLElement | null>;
	lenisRef: RefObject<Lenis | null>;
}

// применяем типизацию к компоненту
const MainLayout = ({ contactsRef, lenisRef }: MainLayoutProps) => (
	<>
		<main>
			<Outlet />
		</main>
		<Footer contactsRef={contactsRef} />
		<ScrollToTopButton lenisRef={lenisRef} />
	</>
);

const PolicyLayout = () => (
	<>
		<Outlet />
	</>
);

function App() {
	const { refs, actions, lenisRef } = useAppController();

	useYandexMetrika(110162735);

	return (
		<Routes>
			{/* передаем contactsRef в компонент */}
			<Route
				element={
					<MainLayout contactsRef={refs.contactsRef} lenisRef={lenisRef} />
				}
			>
				<Route
					index
					element={
						<>
							<Header
								aboutRef={refs.aboutRef}
								bottomRef={refs.bottomRef}
								onProjectsClick={actions.scrollToProjects}
								onAboutClick={actions.scrollToAbout}
								onContactsClick={actions.scrollToContacts}
							/>

							{/* Блок About */}
							<div ref={refs.aboutRef}>
								<About />
							</div>

							{/* Секция Projects */}
							<div ref={refs.projectsRef} id="projects">
								<ProjectsSlider />
							</div>

							{/* Остальные секции */}
							{/* bottomRef маячок для шапки, чтобы она знала, когда нужно поменять свой внешний вид*/}
							<div ref={refs.bottomRef}>
								<Projects />
								<Movies />
								<TitleNewsSection />
							</div>

							<div>
								<NexusCmsSlider lenisRef={lenisRef} />
							</div>

							<div>
								<OrqentivaSlider lenisRef={lenisRef} />
							</div>

							<div>
								<Suspense fallback={null}>
									<Earbuds3D />
								</Suspense>
							</div>
						</>
					}
				/>
			</Route>
			<Route element={<PolicyLayout />}>
				<Route path="/policy" element={<Policy />} />
			</Route>
			<Route
				path="*"
				element={
					<Suspense fallback={null}>
						<Page404 />
					</Suspense>
				}
			/>
		</Routes>
	);
}

export default App;
