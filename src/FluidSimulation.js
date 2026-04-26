import * as THREE from 'three';
import shader from './shaders';

const DEFAULT_CONFIG = {
	simResolution: 512,
	dyeResolution: 1024,
	curl: 10,
	pressureIterations: 30,
	velocityDissipation: 0.994,
	dyeDissipation: 0.991,
	splatRadius: 0.22,
	forceStrength: 6,
	pressureDecay: 0.97,
	threshold: 0.82,
	edgeSoftness: 0.1,
	dyeStrength: 1.4,
	inkColor: '#4a2d1f',
	shouldHandlePointer: () => true,
	getInkColor: null,
	getBlendMode: null,
	getTheme: null,
	getThreshold: null,
	getEdgeSoftness: null,
	getDyeStrength: null,
};

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

function resolveColor(input) {
	if (input instanceof THREE.Color) {
		return input;
	}
	return new THREE.Color(input ?? DEFAULT_CONFIG.inkColor);
}

export class FluidSimulation {
	constructor(canvas, config = {}) {
		if (!(canvas instanceof HTMLCanvasElement)) {
			throw new Error('FluidSimulation requires a canvas element.');
		}

		this.canvas = canvas;
		this.config = { ...DEFAULT_CONFIG, ...config };
		this.currentInkColor = resolveColor(this.config.inkColor);
		this.currentBlendMode = 'difference';
		this.currentTheme = null;
		this.currentThreshold = this.config.threshold;
		this.currentEdgeSoftness = this.config.edgeSoftness;
		this.currentDyeStrength = this.config.dyeStrength;
		this._rafId = null;
		this._destroyed = false;

		this.canvas.style.mixBlendMode = this.currentBlendMode;

		this._onResize = this._onResize.bind(this);
		this._onPointerMove = this._onPointerMove.bind(this);

		this._setupRenderer();
		this._setupScene();
		this._setupTargets();
		this._setupMaterials();
		this._setupInput();
		this._loop();
	}

	_setupRenderer() {
		this.renderer = new THREE.WebGLRenderer({
			canvas: this.canvas,
			alpha: true,
			antialias: false,
			premultipliedAlpha: false,
		});
		this.renderer.setClearColor(0x000000, 0);
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
		this.dpr = this.renderer.getPixelRatio();
		this._onResize();
		window.addEventListener('resize', this._onResize);
	}

	_onResize() {
		const width = window.innerWidth;
		const height = window.innerHeight;
		this.renderer.setSize(width, height, false);
		this.width = width * this.dpr;
		this.height = height * this.dpr;
	}

	_setupScene() {
		this.scene = new THREE.Scene();
		this.camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
		this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
		this.scene.add(this.quad);
	}

	_setupTargets() {
		const { simResolution, dyeResolution } = this.config;
		const aspect = this.width / this.height;
		const options = { type: THREE.HalfFloatType, depthBuffer: false };

		const single = (w, h) => new THREE.WebGLRenderTarget(w, h, options);
		const double = (w, h) => ({
			read: single(w, h),
			write: single(w, h),
			swap() {
				[this.read, this.write] = [this.write, this.read];
			},
		});

		this.simSize = { w: simResolution, h: Math.round(simResolution / aspect) };
		this.dyeSize = { w: dyeResolution, h: Math.round(dyeResolution / aspect) };

		this.velocity = double(this.simSize.w, this.simSize.h);
		this.dye = double(this.dyeSize.w, this.dyeSize.h);
		this.divergence = single(this.simSize.w, this.simSize.h);
		this.curl = single(this.simSize.w, this.simSize.h);
		this.pressure = double(this.simSize.w, this.simSize.h);
	}

	_setupMaterials() {
		const make = ([vert, frag], uniforms) =>
			new THREE.ShaderMaterial({
				vertexShader: vert,
				fragmentShader: frag,
				uniforms,
			});
		const tex = () => ({ value: null });
		const num = (v = 0) => ({ value: v });
		const vec2 = () => ({ value: new THREE.Vector2() });

		this.materials = {
			splat: make(shader.splat, {
				uTarget: tex(),
				aspectRatio: num(),
				radius: num(),
				color: { value: new THREE.Vector3() },
				point: { value: new THREE.Vector2() },
			}),
			advection: make(shader.advection, {
				uVelocity: tex(),
				uSource: tex(),
				texelSize: vec2(),
				dt: num(),
				dissipation: num(),
			}),
			divergence: make(shader.divergence, {
				uVelocity: tex(),
				texelSize: vec2(),
			}),
			curl: make(shader.curl, { uVelocity: tex(), texelSize: vec2() }),
			vorticity: make(shader.vorticity, {
				uVelocity: tex(),
				uCurl: tex(),
				texelSize: vec2(),
				curlStrength: num(),
				dt: num(),
			}),
			pressure: make(shader.pressure, {
				uPressure: tex(),
				uDivergence: tex(),
				texelSize: vec2(),
			}),
			gradientSubtract: make(shader.gradientSubtract, {
				uPressure: tex(),
				uVelocity: tex(),
				texelSize: vec2(),
			}),
			clear: make(shader.clear, { uTexture: tex(), value: num() }),
			display: make(shader.display, {
				uTexture: tex(),
				threshold: num(),
				edgeSoftness: num(),
				inkColor: { value: new THREE.Color() },
			}),
		};
	}

	_setupInput() {
		this.mouse = { x: 0, y: 0, velocityX: 0, velocityY: 0, moved: false };
		window.addEventListener('mousemove', this._onPointerMove);
		window.addEventListener('touchmove', this._onPointerMove, { passive: false });
	}

	_onPointerMove(event) {
		const isTouch = event.type === 'touchmove';
		const point = isTouch ? event.touches[0] : event;
		if (!point) {
			return;
		}

		if (isTouch) {
			event.preventDefault();
		}

		const x = point.clientX;
		const y = point.clientY;
		const target = document.elementFromPoint(x, y);

		const shouldHandle = this.config.shouldHandlePointer({ x, y, target });

		this.mouse.velocityX = (x * this.dpr - this.mouse.x) * this.config.forceStrength;
		this.mouse.velocityY = (y * this.dpr - this.mouse.y) * this.config.forceStrength;
		this.mouse.x = x * this.dpr;
		this.mouse.y = y * this.dpr;
		this.mouse.moved = !!shouldHandle;

		if (typeof this.config.getTheme === 'function') {
			this.currentTheme = this.config.getTheme({ x, y, target }) || this.currentTheme;
		}

		if (typeof this.config.getInkColor === 'function') {
			this.currentInkColor = resolveColor(this.config.getInkColor({ x, y, target }));
		}

		if (typeof this.config.getBlendMode === 'function') {
			const nextMode = this.config.getBlendMode({ x, y, target }) || 'difference';
			if (nextMode !== this.currentBlendMode) {
				this.currentBlendMode = nextMode;
				this.canvas.style.mixBlendMode = nextMode;
			}
		}

		if (typeof this.config.getThreshold === 'function') {
			this.currentThreshold = this.config.getThreshold({ x, y, target }) ?? this.config.threshold;
		}

		if (typeof this.config.getEdgeSoftness === 'function') {
			this.currentEdgeSoftness = this.config.getEdgeSoftness({ x, y, target }) ?? this.config.edgeSoftness;
		}

		if (typeof this.config.getDyeStrength === 'function') {
			this.currentDyeStrength = this.config.getDyeStrength({ x, y, target }) ?? this.config.dyeStrength;
		}
	}

	_pass(material, target) {
		this.quad.material = material;
		this.renderer.setRenderTarget(target ?? null);
		this.renderer.render(this.scene, this.camera);
	}

	_set(material, values) {
		Object.entries(values).forEach(([key, val]) => {
			material.uniforms[key].value = val;
		});
		return material;
	}

	_splat(x, y, velocityX, velocityY) {
		const { materials: m, velocity: vel, dye, width, height, config: c } = this;
		const dampX = clamp(velocityX, -60, 60);
		const dampY = clamp(velocityY, -60, 60);

		this._set(m.splat, {
			aspectRatio: width / height,
			point: new THREE.Vector2(x / width, 1 - y / height),
			radius: c.splatRadius / 100,
		});

		this._set(m.splat, {
			uTarget: vel.read.texture,
			color: new THREE.Vector3(dampX, -dampY, 0),
		});
		this._pass(m.splat, vel.write);
		vel.swap();

		this._set(m.splat, {
			uTarget: dye.read.texture,
			color: new THREE.Vector3(this.currentDyeStrength, this.currentDyeStrength, this.currentDyeStrength),
		});
		this._pass(m.splat, dye.write);
		dye.swap();
	}

	_simulate(dt) {
		const {
			materials: m,
			velocity: vel,
			dye,
			divergence: div,
			curl,
			pressure: pres,
			simSize,
			dyeSize,
			config: c,
		} = this;
		const simTexel = new THREE.Vector2(1 / simSize.w, 1 / simSize.h);

		this._pass(this._set(m.curl, { uVelocity: vel.read.texture, texelSize: simTexel }), curl);
		this._pass(
			this._set(m.vorticity, {
				uVelocity: vel.read.texture,
				uCurl: curl.texture,
				texelSize: simTexel,
				curlStrength: c.curl,
				dt,
			}),
			vel.write,
		);
		vel.swap();

		this._pass(this._set(m.divergence, { uVelocity: vel.read.texture, texelSize: simTexel }), div);
		this._pass(
			this._set(m.clear, {
				uTexture: pres.read.texture,
				value: c.pressureDecay,
			}),
			pres.write,
		);
		pres.swap();

		this._set(m.pressure, { uDivergence: div.texture, texelSize: simTexel });
		for (let i = 0; i < c.pressureIterations; i += 1) {
			m.pressure.uniforms.uPressure.value = pres.read.texture;
			this._pass(m.pressure, pres.write);
			pres.swap();
		}

		this._pass(
			this._set(m.gradientSubtract, {
				uPressure: pres.read.texture,
				uVelocity: vel.read.texture,
				texelSize: simTexel,
			}),
			vel.write,
		);
		vel.swap();

		this._set(m.advection, {
			uVelocity: vel.read.texture,
			uSource: vel.read.texture,
			texelSize: simTexel,
			dt,
			dissipation: c.velocityDissipation,
		});
		this._pass(m.advection, vel.write);
		vel.swap();

		this._set(m.advection, {
			uSource: dye.read.texture,
			texelSize: new THREE.Vector2(1 / dyeSize.w, 1 / dyeSize.h),
			dissipation: c.dyeDissipation,
		});
		this._pass(m.advection, dye.write);
		dye.swap();
	}

	_render() {
		this._pass(
			this._set(this.materials.display, {
				uTexture: this.dye.read.texture,
				threshold: this.currentThreshold,
				edgeSoftness: this.currentEdgeSoftness,
				inkColor: this.currentInkColor,
			}),
			null,
		);
	}

	_loop() {
		let lastTime = Date.now();
		const tick = () => {
			if (this._destroyed) {
				return;
			}

			const dt = Math.min((Date.now() - lastTime) / 1000, 0.016);
			lastTime = Date.now();

			if (this.mouse.moved) {
				this._splat(this.mouse.x, this.mouse.y, this.mouse.velocityX, this.mouse.velocityY);
				this.mouse.moved = false;
			}

			this._simulate(dt);
			this._render();
			this._rafId = requestAnimationFrame(tick);
		};

		tick();
	}

	destroy() {
		if (this._destroyed) {
			return;
		}

		this._destroyed = true;

		if (this._rafId !== null) {
			cancelAnimationFrame(this._rafId);
			this._rafId = null;
		}

		window.removeEventListener('resize', this._onResize);
		window.removeEventListener('mousemove', this._onPointerMove);
		window.removeEventListener('touchmove', this._onPointerMove);

		const disposeTarget = (target) => {
			if (target && typeof target.dispose === 'function') {
				target.dispose();
			}
		};

		[
			this.divergence,
			this.curl,
			this.velocity?.read,
			this.velocity?.write,
			this.dye?.read,
			this.dye?.write,
			this.pressure?.read,
			this.pressure?.write,
		].forEach(disposeTarget);

		Object.values(this.materials || {}).forEach((material) => {
			if (material && typeof material.dispose === 'function') {
				material.dispose();
			}
		});

		this.quad?.geometry?.dispose();
		this.renderer?.dispose();
	}
}
