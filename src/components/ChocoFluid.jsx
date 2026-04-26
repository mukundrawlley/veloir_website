import { useEffect, useRef } from 'react';
import { FluidSimulation } from '../FluidSimulation';

const LIGHT_BG_INK = '#eafff0';
const DARK_BG_INK = '#ffffff';

function ChocoFluid() {
	const canvasRef = useRef(null);

	useEffect(() => {
		if (!canvasRef.current) {
			return undefined;
		}

		const simulation = new FluidSimulation(canvasRef.current, {
			simResolution: 640,
			dyeResolution: 1280,
			curl: 10,
			pressureIterations: 32,
			velocityDissipation: 0.988,
			dyeDissipation: 0.992,
			splatRadius: 0.17,
			forceStrength: 6,
			pressureDecay: 0.98,
			threshold: 0.97,
			edgeSoftness: 0.03,
			dyeStrength: 0.45,
			inkColor: LIGHT_BG_INK,
			shouldHandlePointer: ({ target }) => {
				if (!target) {
					return true;
				}
				if (target.closest('img, picture, [data-fluid-no-trail="true"]')) {
					return false;
				}
				return !target.closest('[data-fluid-disabled="true"]');
			},
			getInkColor: ({ target }) => {
				const themedParent = target?.closest('[data-fluid-theme]');
				const isDark = themedParent?.dataset.fluidTheme === 'dark';
				return isDark ? DARK_BG_INK : LIGHT_BG_INK;
			},
			getBlendMode: ({ target }) => {
				return 'difference';
			},
			getThreshold: ({ target }) => {
				const themedParent = target?.closest('[data-fluid-theme]');
				return themedParent?.dataset.fluidTheme === 'dark' ? 0.985 : 0.97;
			},
			getEdgeSoftness: ({ target }) => {
				const themedParent = target?.closest('[data-fluid-theme]');
				return themedParent?.dataset.fluidTheme === 'dark' ? 0.02 : 0.03;
			},
			getDyeStrength: ({ target }) => {
				const themedParent = target?.closest('[data-fluid-theme]');
				return themedParent?.dataset.fluidTheme === 'dark' ? 0.2 : 0.45;
			},
		});

		return () => {
			simulation.destroy();
		};
	}, []);

	return <canvas ref={canvasRef} className="choco-fluid-layer" aria-hidden="true" />;
}

export default ChocoFluid;
