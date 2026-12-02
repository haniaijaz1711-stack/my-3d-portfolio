import { useEffect, useRef } from "react";
import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const ParticleScene = ({ onReady }) => {
  const mountRef = useRef(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.innerWidth < 768;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#03030b");
    scene.fog = new THREE.FogExp2("#03030b", 0.022);

    const camera = new THREE.PerspectiveCamera(
      58,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.set(0, 0.3, 10.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobile,
      powerPreference: "high-performance",
    });
    const pixelRatio = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    mount.appendChild(renderer.domElement);

    // Post-processing subtle bloom
    let composer = null;
    let bloomPass = null;
    if (!prefersReducedMotion) {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);
      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(window.innerWidth, window.innerHeight),
        isMobile ? 0.32 : 0.44,
        0.72,
        0.24
      );
      composer.addPass(bloomPass);
    }

    const random = (min, max) => Math.random() * (max - min) + min;
    const disposables = [];
    const track = (item) => {
      disposables.push(item);
      return item;
    };

    // =========================================================
    // 1. VOLUMETRIC-STYLE SHADER NEBULA CLOUDS
    // =========================================================
    const nebulaUniforms = {
      uTime: { value: 0 },
      uScene: { value: 0 },
      uMouse: { value: new THREE.Vector2(0, 0) },
    };

    const nebulaMaterial = track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: nebulaUniforms,
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          varying vec2 vUv;
          uniform float uTime;
          uniform float uScene;
          uniform vec2 uMouse;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
            for (int i = 0; i < 4; i++) {
              v += a * noise(p);
              p = rot * p * 2.02;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec2 uv = vUv * 2.0 - 1.0;
            float dist = length(uv);
            float mask = smoothstep(1.05, 0.1, dist);

            vec2 drift = vec2(uTime * 0.018, -uTime * 0.012) + uMouse * 0.06;
            float n1 = fbm(uv * 2.1 + drift);
            float n2 = fbm(uv * 3.4 - drift * 1.3 + n1 * 0.7);
            float cloud = smoothstep(0.28, 0.85, n1 * 0.6 + n2 * 0.55) * mask;

            vec3 violet = vec3(0.49, 0.22, 0.96);
            vec3 blue = vec3(0.14, 0.66, 0.98);
            vec3 pink = vec3(0.95, 0.32, 0.76);

            float sceneShift = clamp(uScene / 4.0, 0.0, 1.0);
            vec3 baseColor = mix(violet, blue, smoothstep(0.2, 0.8, n2));
            baseColor = mix(baseColor, pink, smoothstep(0.55, 0.95, n1) * (0.45 + sceneShift * 0.45));

            gl_FragColor = vec4(baseColor * cloud * 0.42, cloud * 0.38);
          }
        `,
      })
    );

    const nebulaPlaneGeo = track(new THREE.PlaneGeometry(34, 22));
    const nebulaBack = new THREE.Mesh(nebulaPlaneGeo, nebulaMaterial);
    nebulaBack.position.set(-2.5, 0.8, -15);
    scene.add(nebulaBack);

    const nebulaRight = new THREE.Mesh(nebulaPlaneGeo, nebulaMaterial);
    nebulaRight.position.set(5.5, -2.5, -20);
    nebulaRight.rotation.z = 0.7;
    scene.add(nebulaRight);

    // =========================================================
    // 2. MORPHING GALAXY & 5-SCENE PARTICLE UNIVERSE
    // =========================================================
    const count = isMobile ? 7500 : 17500;
    const galaxy = [];
    const planet = [];
    const tunnel = [];
    const name = [];
    const portal = [];
    const colors = [];
    const sizes = [];
    const randomness = [];

    // Offscreen canvas for HANIA DEV constellation
    const textCanvas = document.createElement("canvas");
    textCanvas.width = 1800;
    textCanvas.height = 600;
    const ctx = textCanvas.getContext("2d");
    ctx.clearRect(0, 0, textCanvas.width, textCanvas.height);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 220px Arial, sans-serif";
    ctx.fillText("HANIA DEV", 900, 300);

    const pixels = ctx.getImageData(0, 0, textCanvas.width, textCanvas.height).data;
    const textPoints = [];
    for (let y = 0; y < textCanvas.height; y += 3) {
      for (let x = 0; x < textCanvas.width; x += 3) {
        const idx = (y * textCanvas.width + x) * 4;
        if (pixels[idx + 3] > 110) {
          textPoints.push({ x, y });
        }
      }
    }

    const white = new THREE.Color("#e4ecff");
    const purple = new THREE.Color("#9b5cff");
    const blue = new THREE.Color("#38bdf8");
    const pink = new THREE.Color("#ff69d4");

    for (let i = 0; i < count; i++) {
      // SCENE 0: 5-Arm Spiral Galaxy
      const arm = Math.floor(random(0, 5));
      const radius = Math.pow(Math.random(), 0.72) * 8.4;
      const spinAngle = radius * 1.18;
      const branchAngle = (arm * Math.PI * 2) / 5;
      const scatter = (Math.random() - 0.5) * (0.28 + radius * 0.09);
      const angle = branchAngle + spinAngle + scatter;

      galaxy.push(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius * 0.56 + random(-0.28, 0.28),
        random(-1.4, 1.4) * (1 - radius / 12)
      );

      // SCENE 1: Ringed Exoplanet Particle Halo
      if (i < count * 0.56) {
        const u = random(-1, 1);
        const theta = random(0, Math.PI * 2);
        const sphereRadius = 1.75;
        const ring = Math.sqrt(1 - u * u);
        planet.push(
          2.2 + sphereRadius * ring * Math.cos(theta),
          sphereRadius * u,
          sphereRadius * ring * Math.sin(theta)
        );
      } else {
        const theta = random(0, Math.PI * 2);
        const radiusRing = random(2.35, 3.85);
        planet.push(
          2.2 + Math.cos(theta) * radiusRing,
          Math.sin(theta) * radiusRing * 0.25,
          Math.sin(theta) * radiusRing * 0.7
        );
      }

      // SCENE 2: Quantum Orbital Tunnel (Expertise)
      const depth = random(-10, 7);
      const tunnelAngle = random(0, Math.PI * 2);
      const tunnelRadius = random(1.3, 5.8);
      tunnel.push(
        Math.cos(tunnelAngle) * tunnelRadius,
        Math.sin(tunnelAngle) * tunnelRadius,
        depth
      );

      // SCENE 3: HANIA DEV Constellation Horizon (Projects)
      if (i < count * 0.68 && textPoints.length > 0) {
        const pt = textPoints[Math.floor(Math.random() * textPoints.length)];
        name.push(
          (pt.x / textCanvas.width - 0.5) * 11.2,
          (0.5 - pt.y / textCanvas.height) * 3.8 + 1.55,
          random(-0.25, 0.25) - 1.5
        );
      } else {
        const starR = random(3.5, 10.5);
        const starA = random(0, Math.PI * 2);
        name.push(
          Math.cos(starA) * starR,
          Math.sin(starA) * starR * 0.58,
          random(-5.5, 1.5)
        );
      }

      // SCENE 4: Interactive Cosmic Portal Vortex (Contact)
      const portalAngle = random(0, Math.PI * 2);
      const ringLayer = i % 3;
      const baseR = ringLayer === 0 ? random(2.1, 2.75) : ringLayer === 1 ? random(3.1, 3.8) : random(0.4, 5.4);
      const swirl = baseR * 0.45;
      portal.push(
        Math.cos(portalAngle + swirl) * baseR,
        Math.sin(portalAngle + swirl) * baseR * 0.92,
        random(-0.8, 0.8) + (ringLayer === 2 ? random(-3.5, 1.5) : 0)
      );

      // Palette mix
      const choice = Math.random();
      let c = white;
      if (choice > 0.8) c = purple;
      else if (choice > 0.6) c = blue;
      else if (choice > 0.46) c = pink;

      colors.push(c.r, c.g, c.b);
      sizes.push(random(0.75, 2.35));
      randomness.push(random(0, Math.PI * 2));
    }

    const geometry = track(new THREE.BufferGeometry());
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(galaxy, 3));
    geometry.setAttribute("aGalaxy", new THREE.Float32BufferAttribute(galaxy, 3));
    geometry.setAttribute("aPlanet", new THREE.Float32BufferAttribute(planet, 3));
    geometry.setAttribute("aTunnel", new THREE.Float32BufferAttribute(tunnel, 3));
    geometry.setAttribute("aName", new THREE.Float32BufferAttribute(name, 3));
    geometry.setAttribute("aPortal", new THREE.Float32BufferAttribute(portal, 3));
    geometry.setAttribute("aColor", new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute("aSize", new THREE.Float32BufferAttribute(sizes, 1));
    geometry.setAttribute("aRandom", new THREE.Float32BufferAttribute(randomness, 1));

    const particleMaterial = track(
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uScene: { value: 0 },
          uTime: { value: 0 },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uPixelRatio: { value: pixelRatio },
        },
        vertexShader: `
          attribute vec3 aGalaxy;
          attribute vec3 aPlanet;
          attribute vec3 aTunnel;
          attribute vec3 aName;
          attribute vec3 aPortal;
          attribute vec3 aColor;
          attribute float aSize;
          attribute float aRandom;

          uniform float uScene;
          uniform float uTime;
          uniform vec2 uMouse;
          uniform float uPixelRatio;

          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            float sceneIndex = floor(uScene);
            float t = smoothstep(0.0, 1.0, fract(uScene));

            vec3 fromPos;
            vec3 toPos;

            if (sceneIndex < 1.0) {
              fromPos = aGalaxy;
              toPos = aPlanet;
            } else if (sceneIndex < 2.0) {
              fromPos = aPlanet;
              toPos = aTunnel;
            } else if (sceneIndex < 3.0) {
              fromPos = aTunnel;
              toPos = aName;
            } else if (sceneIndex < 4.0) {
              fromPos = aName;
              toPos = aPortal;
            } else {
              fromPos = aPortal;
              toPos = aPortal;
            }

            vec3 pos = mix(fromPos, toPos, t);

            // Subtle portal & galaxy spiral animation
            float portalWeight = smoothstep(3.15, 4.0, uScene);
            float swirlAngle = uTime * (0.18 + portalWeight * 0.45);
            if (portalWeight > 0.01) {
              float c = cos(swirlAngle * 0.25 * portalWeight);
              float s = sin(swirlAngle * 0.25 * portalWeight);
              pos.xy = mat2(c, -s, s, c) * pos.xy;
              pos.x += uMouse.x * 0.45 * portalWeight;
              pos.y += uMouse.y * 0.35 * portalWeight;
            }

            // Gentle cosmic drift
            pos.z += sin(uTime * 0.75 + aRandom + pos.x * 0.9) * 0.06;
            pos.y += cos(uTime * 0.6 + aRandom + pos.z * 0.5) * 0.035;

            vColor = aColor;
            vAlpha = 0.65 + 0.35 * sin(uTime * 1.8 + aRandom * 3.0);

            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_Position = projectionMatrix * mvPosition;

            float pointSize = 2.6 * aSize * uPixelRatio * (10.5 / max(-mvPosition.z, 1.2));
            gl_PointSize = clamp(pointSize, 1.0, 9.5);
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vAlpha;

          void main() {
            vec2 point = gl_PointCoord - vec2(0.5);
            float d = length(point);
            if (d > 0.5) discard;

            float core = smoothstep(0.5, 0.04, d);
            float bright = pow(core, 1.65);

            gl_FragColor = vec4(vColor * (0.9 + bright * 0.45), bright * vAlpha);
          }
        `,
      })
    );

    const particles = new THREE.Points(geometry, particleMaterial);
    scene.add(particles);

    // =========================================================
    // 3. FLOATING 3D PLANETS WITH ATMOSPHERE SHADERS & RINGS
    // =========================================================
    const createPlanet = ({
      radius,
      colorA,
      colorB,
      rimColor,
      ringInner,
      ringOuter,
      ringColor,
    }) => {
      const group = new THREE.Group();

      const sphereGeo = track(new THREE.SphereGeometry(radius, 48, 48));
      const sphereMat = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uTime: { value: 0 },
            uColorA: { value: new THREE.Color(colorA) },
            uColorB: { value: new THREE.Color(colorB) },
            uRimColor: { value: new THREE.Color(rimColor) },
            uLightDir: { value: new THREE.Vector3(0.65, 0.55, 0.85).normalize() },
          },
          vertexShader: `
            varying vec3 vNormal;
            varying vec3 vPosition;
            varying vec3 vViewPos;
            void main() {
              vNormal = normalize(normalMatrix * normal);
              vPosition = position;
              vec4 mv = modelViewMatrix * vec4(position, 1.0);
              vViewPos = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: `
            varying vec3 vNormal;
            varying vec3 vPosition;
            varying vec3 vViewPos;

            uniform float uTime;
            uniform vec3 uColorA;
            uniform vec3 uColorB;
            uniform vec3 uRimColor;
            uniform vec3 uLightDir;

            void main() {
              float bands = sin(vPosition.y * 8.5 + sin(vPosition.x * 3.5 + uTime * 0.35) * 0.8) * 0.5 + 0.5;
              vec3 surface = mix(uColorA, uColorB, bands);

              float diffuse = max(dot(normalize(vNormal), uLightDir), 0.08);
              vec3 viewDir = normalize(vViewPos);
              float fresnel = pow(1.0 - max(dot(normalize(vNormal), viewDir), 0.0), 2.8);

              vec3 finalColor = surface * (0.28 + diffuse * 0.92) + uRimColor * fresnel * 1.15;
              gl_FragColor = vec4(finalColor, 1.0);
            }
          `,
        })
      );

      const planetMesh = new THREE.Mesh(sphereGeo, sphereMat);
      group.add(planetMesh);

      // Orbital ring
      const ringGeo = track(new THREE.RingGeometry(ringInner, ringOuter, 80));
      const ringMat = track(
        new THREE.ShaderMaterial({
          transparent: true,
          side: THREE.DoubleSide,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          uniforms: {
            uColor: { value: new THREE.Color(ringColor) },
            uInner: { value: ringInner },
            uOuter: { value: ringOuter },
          },
          vertexShader: `
            varying vec3 vLocal;
            void main() {
              vLocal = position;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
            }
          `,
          fragmentShader: `
            varying vec3 vLocal;
            uniform vec3 uColor;
            uniform float uInner;
            uniform float uOuter;
            void main() {
              float r = length(vLocal.xy);
              float norm = (r - uInner) / max(uOuter - uInner, 0.001);
              float fade = smoothstep(0.0, 0.2, norm) * smoothstep(1.0, 0.72, norm);
              float stripes = 0.65 + 0.35 * sin(norm * 24.0);
              gl_FragColor = vec4(uColor, fade * stripes * 0.52);
            }
          `,
        })
      );

      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI * 0.42;
      ringMesh.rotation.y = 0.25;
      group.add(ringMesh);

      return { group, sphereMat, ringMesh };
    };

    const primaryPlanet = createPlanet({
      radius: 1.15,
      colorA: "#22124d",
      colorB: "#7b4cff",
      rimColor: "#48c6ff",
      ringInner: 1.55,
      ringOuter: 2.38,
      ringColor: "#a879ff",
    });
    primaryPlanet.group.position.set(4.1, 0.6, -4.5);
    scene.add(primaryPlanet.group);

    const secondaryPlanet = createPlanet({
      radius: 0.62,
      colorA: "#16204c",
      colorB: "#ec4899",
      rimColor: "#a879ff",
      ringInner: 0.88,
      ringOuter: 1.32,
      ringColor: "#38bdf8",
    });
    secondaryPlanet.group.position.set(-4.8, 2.1, -8.5);
    scene.add(secondaryPlanet.group);

    // =========================================================
    // 4. DEEP SPACE TWINKLING STARFIELD & COSMIC DUST
    // =========================================================
    const starCount = isMobile ? 1000 : 2500;
    const starPositions = [];
    const starColors = [];
    for (let i = 0; i < starCount; i++) {
      starPositions.push(random(-28, 28), random(-16, 16), random(-26, -2));
      const c = Math.random() > 0.7 ? blue : Math.random() > 0.5 ? purple : white;
      starColors.push(c.r, c.g, c.b);
    }

    const starGeometry = track(new THREE.BufferGeometry());
    starGeometry.setAttribute(
      "position",
      new THREE.Float32BufferAttribute(starPositions, 3)
    );
    starGeometry.setAttribute(
      "color",
      new THREE.Float32BufferAttribute(starColors, 3)
    );

    const starMaterial = track(
      new THREE.PointsMaterial({
        size: 0.05,
        vertexColors: true,
        transparent: true,
        opacity: 0.75,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
    );

    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    // =========================================================
    // 5. SHOOTING STARS & PARTICLE TRAILS
    // =========================================================
    const shootingStars = [];
    const shootingCount = isMobile ? 3 : 5;
    const shootGeo = track(new THREE.BufferGeometry());
    shootGeo.setAttribute(
      "position",
      new THREE.Float32BufferAttribute([0, 0, 0, -1.8, 0.75, 0], 3)
    );

    for (let i = 0; i < shootingCount; i++) {
      const mat = track(
        new THREE.LineBasicMaterial({
          color: i % 2 === 0 ? "#8de0ff" : "#d896ff",
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
        })
      );
      const line = new THREE.Line(shootGeo, mat);
      scene.add(line);
      shootingStars.push({
        line,
        mat,
        active: false,
        timer: random(1.2, 6.5) + i * 1.4,
        speed: random(12, 19),
        vx: 1,
        vy: -0.42,
      });
    }

    // =========================================================
    // 6. SCROLL-DRIVEN CINEMATIC TIMELINE (5 SCENES)
    // =========================================================
    const cameraRig = { x: 0, y: 0.3, z: 10.5 };

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: ".page-content",
        start: "top top",
        end: "bottom bottom",
        scrub: 1.4,
      },
    });

    // Scene 0 -> 1 (Hero -> About)
    timeline.to(particleMaterial.uniforms.uScene, { value: 1, duration: 1, ease: "none" }, 0);
    timeline.to(cameraRig, { x: -0.8, y: 0.15, z: 8.8, duration: 1, ease: "none" }, 0);
    timeline.to(primaryPlanet.group.position, { x: 2.35, y: 0.05, z: 0.5, duration: 1, ease: "none" }, 0);

    // Scene 1 -> 2 (About -> Expertise)
    timeline.to(particleMaterial.uniforms.uScene, { value: 2, duration: 1, ease: "none" }, 1);
    timeline.to(cameraRig, { x: 0, y: 0, z: 7.4, duration: 1, ease: "none" }, 1);
    timeline.to(primaryPlanet.group.position, { x: 5.5, y: 2.4, z: -7.0, duration: 1, ease: "none" }, 1);

    // Scene 2 -> 3 (Expertise -> Projects)
    timeline.to(particleMaterial.uniforms.uScene, { value: 3, duration: 1, ease: "none" }, 2);
    timeline.to(cameraRig, { x: 0.3, y: -0.25, z: 10.0, duration: 1, ease: "none" }, 2);
    timeline.to(secondaryPlanet.group.position, { x: -3.2, y: 1.2, z: -2.2, duration: 1, ease: "none" }, 2);

    // Scene 3 -> 4 (Projects -> Contact Cosmic Portal)
    timeline.to(particleMaterial.uniforms.uScene, { value: 4, duration: 1, ease: "none" }, 3);
    timeline.to(cameraRig, { x: 0, y: 0, z: 8.6, duration: 1, ease: "none" }, 3);
    timeline.to(secondaryPlanet.group.position, { x: -5.4, y: 3.1, z: -9.0, duration: 1, ease: "none" }, 3);

    // =========================================================
    // 7. MOUSE PARALLAX & ANIMATION LOOP
    // =========================================================
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const handleMouseMove = (e) => {
      mouse.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.targetY = -(e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", handleMouseMove, { passive: true });

    const clock = new THREE.Clock();
    let animationId = 0;

    if (onReady) {
      requestAnimationFrame(() => onReady());
    }

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const delta = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.getElapsedTime();

      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      const motionScale = prefersReducedMotion ? 0.15 : 1.0;

      particleMaterial.uniforms.uTime.value = elapsed * motionScale;
      particleMaterial.uniforms.uMouse.value.set(mouse.x, mouse.y);

      nebulaUniforms.uTime.value = elapsed * motionScale;
      nebulaUniforms.uScene.value = particleMaterial.uniforms.uScene.value;
      nebulaUniforms.uMouse.value.set(mouse.x, mouse.y);

      primaryPlanet.sphereMat.uniforms.uTime.value = elapsed;
      secondaryPlanet.sphereMat.uniforms.uTime.value = elapsed * 0.8;

      primaryPlanet.group.rotation.y = elapsed * 0.08 * motionScale;
      primaryPlanet.ringMesh.rotation.z = elapsed * 0.06 * motionScale;
      secondaryPlanet.group.rotation.y = -elapsed * 0.1 * motionScale;

      // Gentle cosmic rotation & mouse parallax
      const sceneProgress = particleMaterial.uniforms.uScene.value;
      const textStability = Math.max(0, 1 - Math.abs(sceneProgress - 3) * 1.4);
      const rotFactor = (1 - textStability * 0.82) * motionScale;

      particles.rotation.y += 0.00055 * rotFactor;
      particles.rotation.z += 0.00018 * rotFactor;
      particles.rotation.x += (mouse.y * 0.05 - particles.rotation.x) * 0.03;

      stars.rotation.z = elapsed * 0.004 * motionScale;
      stars.rotation.y = elapsed * 0.002 * motionScale;

      camera.position.x += (cameraRig.x + mouse.x * 0.42 - camera.position.x) * 0.06;
      camera.position.y += (cameraRig.y + mouse.y * 0.3 - camera.position.y) * 0.06;
      camera.position.z += (cameraRig.z - camera.position.z) * 0.08;
      camera.lookAt(0, 0, -1.2);

      // Update shooting stars
      if (!prefersReducedMotion) {
        for (const s of shootingStars) {
          if (!s.active) {
            s.timer -= delta;
            if (s.timer <= 0) {
              s.active = true;
              s.line.position.set(random(-12, 4), random(2, 8), random(-10, -2));
              s.mat.opacity = 0.95;
            }
          } else {
            s.line.position.x += s.vx * s.speed * delta;
            s.line.position.y += s.vy * s.speed * delta;
            s.mat.opacity -= delta * 0.9;
            if (s.mat.opacity <= 0) {
              s.active = false;
              s.mat.opacity = 0;
              s.timer = random(2.5, 7.5);
            }
          }
        }
      }

      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    animate();

    const handleResize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const nextRatio = Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2);

      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      renderer.setPixelRatio(nextRatio);
      renderer.setSize(width, height);
      particleMaterial.uniforms.uPixelRatio.value = nextRatio;

      if (composer) {
        composer.setSize(width, height);
      }
      if (bloomPass) {
        bloomPass.setSize(width, height);
      }

      ScrollTrigger.refresh();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("resize", handleResize);

      timeline.scrollTrigger?.kill();
      timeline.kill();

      for (const item of disposables) {
        if (item && typeof item.dispose === "function") {
          item.dispose();
        }
      }

      if (composer) {
        composer.dispose();
      }
      renderer.dispose();

      if (mount.contains(renderer.domElement)) {
        mount.removeChild(renderer.domElement);
      }
    };
  }, [onReady]);

  return <div className="particle-scene" ref={mountRef} aria-hidden="true" />;
};

export default ParticleScene;
