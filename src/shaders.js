const v = `
varying vec2 vUv;
void main() {
	vUv = uv;
	gl_Position = vec4(position, 1.0);
}
`;

const p = `precision highp float;`;
const s = `precision mediump sampler2D;`;

export default {
	splat: [
		v,
		`${p} ${s}
		uniform sampler2D uTarget;
		uniform float aspectRatio;
		uniform float radius;
		uniform vec3 color;
		uniform vec2 point;
		varying vec2 vUv;
		void main() {
			vec2 p = vUv - point;
			p.x *= aspectRatio;
			vec3 base = texture2D(uTarget, vUv).xyz;
			vec3 splat = exp(-dot(p, p) / radius) * color;
			gl_FragColor = vec4(base + splat, 1.0);
		}`,
	],

	advection: [
		v,
		`${p} ${s}
		uniform sampler2D uVelocity;
		uniform sampler2D uSource;
		uniform vec2 texelSize;
		uniform float dt;
		uniform float dissipation;
		varying vec2 vUv;
		void main() {
			vec2 coord = vUv - dt * texture2D(uVelocity, vUv).xy * texelSize;
			gl_FragColor = vec4(dissipation * texture2D(uSource, coord).rgb, 1.0);
		}`,
	],

	divergence: [
		v,
		`${p} ${s}
		uniform sampler2D uVelocity;
		uniform vec2 texelSize;
		varying vec2 vUv;

		vec2 velocityAt(vec2 uv) {
			vec2 scale = vec2(1.0);
			if (uv.x < 0.0) { uv.x = 0.0; scale.x = -1.0; }
			if (uv.x > 1.0) { uv.x = 1.0; scale.x = -1.0; }
			if (uv.y < 0.0) { uv.y = 0.0; scale.y = -1.0; }
			if (uv.y > 1.0) { uv.y = 1.0; scale.y = -1.0; }
			return scale * texture2D(uVelocity, uv).xy;
		}

		void main() {
			vec2 L = vUv - vec2(texelSize.x, 0.0);
			vec2 R = vUv + vec2(texelSize.x, 0.0);
			vec2 T = vUv + vec2(0.0, texelSize.y);
			vec2 B = vUv - vec2(0.0, texelSize.y);
			float div = 0.5 * (velocityAt(R).x - velocityAt(L).x + velocityAt(T).y - velocityAt(B).y);
			gl_FragColor = vec4(div, 0.0, 0.0, 1.0);
		}`,
	],

	curl: [
		v,
		`${p} ${s}
		uniform sampler2D uVelocity;
		uniform vec2 texelSize;
		varying vec2 vUv;
		void main() {
			vec2 L = vUv - vec2(texelSize.x, 0.0);
			vec2 R = vUv + vec2(texelSize.x, 0.0);
			vec2 T = vUv + vec2(0.0, texelSize.y);
			vec2 B = vUv - vec2(0.0, texelSize.y);
			float c = texture2D(uVelocity, R).y - texture2D(uVelocity, L).y
							- texture2D(uVelocity, T).x + texture2D(uVelocity, B).x;
			gl_FragColor = vec4(c, 0.0, 0.0, 1.0);
		}`,
	],

	vorticity: [
		v,
		`${p} ${s}
		uniform sampler2D uVelocity;
		uniform sampler2D uCurl;
		uniform vec2 texelSize;
		uniform float curlStrength;
		uniform float dt;
		varying vec2 vUv;
		void main() {
			vec2 L = vUv - vec2(texelSize.x, 0.0);
			vec2 R = vUv + vec2(texelSize.x, 0.0);
			vec2 T = vUv + vec2(0.0, texelSize.y);
			vec2 B = vUv - vec2(0.0, texelSize.y);
			vec2 f = normalize(vec2(
				abs(texture2D(uCurl, T).x) - abs(texture2D(uCurl, B).x),
				abs(texture2D(uCurl, R).x) - abs(texture2D(uCurl, L).x)
			) + 0.0001) * curlStrength * texture2D(uCurl, vUv).x;
			gl_FragColor = vec4(texture2D(uVelocity, vUv).xy + f * dt, 0.0, 1.0);
		}`,
	],

	pressure: [
		v,
		`${p} ${s}
		uniform sampler2D uPressure;
		uniform sampler2D uDivergence;
		uniform vec2 texelSize;
		varying vec2 vUv;
		void main() {
			vec2 L = clamp(vUv - vec2(texelSize.x, 0.0), 0.0, 1.0);
			vec2 R = clamp(vUv + vec2(texelSize.x, 0.0), 0.0, 1.0);
			vec2 T = clamp(vUv + vec2(0.0, texelSize.y), 0.0, 1.0);
			vec2 B = clamp(vUv - vec2(0.0, texelSize.y), 0.0, 1.0);
			float pressure = (
				texture2D(uPressure, L).x + texture2D(uPressure, R).x +
				texture2D(uPressure, T).x + texture2D(uPressure, B).x -
				texture2D(uDivergence, vUv).x
			) * 0.25;
			gl_FragColor = vec4(pressure, 0.0, 0.0, 1.0);
		}`,
	],

	gradientSubtract: [
		v,
		`${p} ${s}
		uniform sampler2D uPressure;
		uniform sampler2D uVelocity;
		uniform vec2 texelSize;
		varying vec2 vUv;
		void main() {
			float pL = texture2D(uPressure, clamp(vUv - vec2(texelSize.x, 0.0), 0.0, 1.0)).x;
			float pR = texture2D(uPressure, clamp(vUv + vec2(texelSize.x, 0.0), 0.0, 1.0)).x;
			float pT = texture2D(uPressure, clamp(vUv + vec2(0.0, texelSize.y), 0.0, 1.0)).x;
			float pB = texture2D(uPressure, clamp(vUv - vec2(0.0, texelSize.y), 0.0, 1.0)).x;
			vec2 v0 = texture2D(uVelocity, vUv).xy - vec2(pR - pL, pT - pB);
			gl_FragColor = vec4(v0, 0.0, 1.0);
		}`,
	],

	clear: [
		v,
		`${p} ${s}
		uniform sampler2D uTexture;
		uniform float value;
		varying vec2 vUv;
		void main() {
			gl_FragColor = value * texture2D(uTexture, vUv);
		}`,
	],

	display: [
		v,
		`${p} ${s}
		uniform sampler2D uTexture;
		uniform float threshold;
		uniform float edgeSoftness;
		uniform vec3 inkColor;
		varying vec2 vUv;
		void main() {
			float d = clamp(length(texture2D(uTexture, vUv).rgb), 0.0, 1.0);
			float a = edgeSoftness > 0.0
				? smoothstep(threshold - edgeSoftness * 0.5, threshold + edgeSoftness * 0.5, d)
				: step(threshold, d);
			gl_FragColor = vec4(inkColor * a, a);
		}`,
	],
};
