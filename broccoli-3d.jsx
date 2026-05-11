// 3D Broccoli — Three.js, mouse-tracked rotation, electric green wireframe + emissive bumps
// Uses fractal sphere clusters to suggest broccoli florets

function Broccoli3D({ size = 480 }) {
  const { useEffect, useRef } = React;
  const mountRef = useRef(null);

  useEffect(() => {
    const THREE = window.THREE;
    if (!THREE || !mountRef.current) return;
    const mount = mountRef.current;
    const w = mount.clientWidth;
    const h = mount.clientHeight;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, w / h, 0.1, 100);
    camera.position.set(0, 0, 6);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    mount.appendChild(renderer.domElement);

    // group
    const group = new THREE.Group();
    scene.add(group);

    const accent = new THREE.Color('#B8FF3D');
    const dim = new THREE.Color('#3A5A1A');

    // Stalk (cylinder)
    const stalkMat = new THREE.MeshBasicMaterial({ color: dim, wireframe: true, transparent: true, opacity: 0.6 });
    const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 1.4, 16, 4), stalkMat);
    stalk.position.y = -1.0;
    group.add(stalk);

    // Florets — many spheres with random offsets
    const floretMat = new THREE.MeshBasicMaterial({ color: accent, wireframe: true });
    const florets = [];
    for (let i = 0; i < 28; i++) {
      const r = 0.35 + Math.random() * 0.35;
      const sphere = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), floretMat);
      // distribute on hemisphere
      const phi = Math.random() * Math.PI * 2;
      const theta = (Math.random() * 0.7) * Math.PI;
      const radius = 0.9 + Math.random() * 0.5;
      sphere.position.set(
        radius * Math.sin(theta) * Math.cos(phi),
        radius * Math.cos(theta) * 0.8 + 0.1,
        radius * Math.sin(theta) * Math.sin(phi)
      );
      group.add(sphere);
      florets.push({ mesh: sphere, base: sphere.position.clone(), phase: Math.random() * Math.PI * 2 });
    }

    // Outer halo dot field
    const dotsGeo = new THREE.BufferGeometry();
    const dotsCount = 200;
    const positions = new Float32Array(dotsCount * 3);
    for (let i = 0; i < dotsCount; i++) {
      const phi = Math.random() * Math.PI * 2;
      const theta = Math.random() * Math.PI;
      const r = 2.4 + Math.random() * 0.6;
      positions[i * 3] = r * Math.sin(theta) * Math.cos(phi);
      positions[i * 3 + 1] = r * Math.cos(theta);
      positions[i * 3 + 2] = r * Math.sin(theta) * Math.sin(phi);
    }
    dotsGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const dots = new THREE.Points(dotsGeo, new THREE.PointsMaterial({ color: accent, size: 0.025, transparent: true, opacity: 0.5 }));
    scene.add(dots);

    let mouseX = 0, mouseY = 0;
    let targetRotY = 0, targetRotX = 0;
    const onMove = (e) => {
      mouseX = (e.clientX / window.innerWidth) * 2 - 1;
      mouseY = (e.clientY / window.innerHeight) * 2 - 1;
      targetRotY = mouseX * 0.6;
      targetRotX = mouseY * 0.3;
    };
    const onTouch = (e) => {
      if (e.touches.length === 0) return;
      const t = e.touches[0];
      mouseX = (t.clientX / window.innerWidth) * 2 - 1;
      mouseY = (t.clientY / window.innerHeight) * 2 - 1;
      targetRotY = mouseX * 0.6;
      targetRotX = mouseY * 0.3;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('touchmove', onTouch);
    window.addEventListener('touchstart', onTouch);

    let raf;
    let t0 = performance.now();
    const animate = () => {
      const t = (performance.now() - t0) / 1000;
      group.rotation.y += (targetRotY + t * 0.15 - group.rotation.y) * 0.05;
      group.rotation.x += (targetRotX - group.rotation.x) * 0.05;
      // floret bobbing
      florets.forEach((f) => {
        const offset = Math.sin(t * 1.5 + f.phase) * 0.04;
        f.mesh.position.copy(f.base);
        f.mesh.position.y += offset;
        f.mesh.rotation.x = t * 0.3 + f.phase;
        f.mesh.rotation.y = t * 0.2 + f.phase;
      });
      dots.rotation.y = t * 0.05;
      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };
    animate();

    const onResize = () => {
      const nw = mount.clientWidth;
      const nh = mount.clientHeight;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, []);

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />;
}

window.Broccoli3D = Broccoli3D;
