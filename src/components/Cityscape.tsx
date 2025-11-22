import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import './Cityscape.css';

const Cityscape: React.FC = () => {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const mountNode = mountRef.current;

    const loadingEl = document.getElementById('loading');
    const controlsEl = document.getElementById('controls');
    const timeDisplayEl = document.getElementById('timeDisplay');
    const timeSliderEl = document.getElementById('timeSlider') as HTMLInputElement;
    const autoPlayBtnEl = document.getElementById('autoPlayBtn');
    const speedDownEl = document.getElementById('speedDown');
    const speedUpEl = document.getElementById('speedUp');
    const speedDisplayEl = document.getElementById('speedDisplay');

    if (!loadingEl || !controlsEl || !timeDisplayEl || !timeSliderEl || !autoPlayBtnEl || !speedDownEl || !speedUpEl || !speedDisplayEl) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    mountNode.appendChild(renderer.domElement);

    camera.position.set(30, 20, 30);
    camera.lookAt(0, 5, 0);

    let currentTime = 12;
    let isAutoPlaying = false;
    let animationSpeed = 1;
    const cars: any[] = [];
    const streetLights: any[] = [];
    const windowLights: any[] = [];

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffd700, 1);
    sunLight.position.set(50, 50, 50);
    sunLight.castShadow = true;
    sunLight.shadow.camera.left = -50;
    sunLight.shadow.camera.right = 50;
    sunLight.shadow.camera.top = 50;
    sunLight.shadow.camera.bottom = -50;
    scene.add(sunLight);

    const moonLight = new THREE.DirectionalLight(0x4169e1, 0);
    moonLight.position.set(-50, 50, -50);
    scene.add(moonLight);

    const moonGeometry = new THREE.SphereGeometry(4, 32, 32);
    const moonMaterial = new THREE.MeshBasicMaterial({ color: 0xf5f3ce, emissive: 0xf5f3ce, emissiveIntensity: 1 });
    const moon = new THREE.Mesh(moonGeometry, moonMaterial);
    scene.add(moon);

    const groundGeometry = new THREE.PlaneGeometry(100, 100);
    const groundMaterial = new THREE.MeshLambertMaterial({ color: 0x2c3e34 });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    function createBuilding(x: number, z: number, width: number, height: number, depth: number) {
        const buildingGroup = new THREE.Group();
        const geometry = new THREE.BoxGeometry(width, height, depth);
        const material = new THREE.MeshPhongMaterial({ color: new THREE.Color(0.2 + Math.random() * 0.3, 0.2 + Math.random() * 0.3, 0.3 + Math.random() * 0.3) });
        const building = new THREE.Mesh(geometry, material);
        building.position.y = height / 2;
        building.castShadow = true;
        building.receiveShadow = true;
        buildingGroup.add(building);

        const windowRows = Math.floor(height / 2);
        const windowCols = Math.floor(width / 2);
        for (let row = 0; row < windowRows; row++) {
            for (let col = 0; col < windowCols; col++) {
                if (Math.random() > 0.3) {
                    const windowGeometry = new THREE.PlaneGeometry(0.8, 0.8);
                    const windowMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0 });
                    const windowMesh = new THREE.Mesh(windowGeometry, windowMaterial);
                    windowMesh.position.set((col - windowCols / 2) * 1.5, row * 2 + 2, depth / 2 + 0.01);
                    buildingGroup.add(windowMesh);
                    windowLights.push({ mesh: windowMesh, flickerOffset: Math.random() * Math.PI * 2 });
                    const backWindow = windowMesh.clone();
                    backWindow.position.z = -depth / 2 - 0.01;
                    backWindow.rotation.y = Math.PI;
                    buildingGroup.add(backWindow);
                    windowLights.push({ mesh: backWindow, flickerOffset: Math.random() * Math.PI * 2 });
                }
            }
        }
        buildingGroup.position.set(x, 0, z);
        scene.add(buildingGroup);
    }

    for (let i = 0; i < 8; i++) {
        for (let j = 0; j < 8; j++) {
            if (Math.random() > 0.3) {
                const x = (i - 4) * 8 + Math.random() * 2;
                const z = (j - 4) * 8 + Math.random() * 2;
                const width = 3 + Math.random() * 3;
                const height = 5 + Math.random() * 20;
                const depth = 3 + Math.random() * 3;
                createBuilding(x, z, width, height, depth);
            }
        }
    }

    function createRoad(x1: number, z1: number, x2: number, z2: number) {
        const roadWidth = 3;
        const length = Math.sqrt((x2 - x1) ** 2 + (z2 - z1) ** 2);
        const roadGeometry = new THREE.PlaneGeometry(roadWidth, length);
        const roadMaterial = new THREE.MeshLambertMaterial({ color: 0x333333 });
        const road = new THREE.Mesh(roadGeometry, roadMaterial);
        road.rotation.x = -Math.PI / 2;
        road.position.set((x1 + x2) / 2, 0.01, (z1 + z2) / 2);
        road.rotation.z = Math.atan2(z2 - z1, x2 - x1) - Math.PI / 2;
        scene.add(road);
    }

    createRoad(-30, 0, 30, 0);
    createRoad(0, -30, 0, 30);

    function createStreetLight(x: number, z: number) {
        const poleGeometry = new THREE.CylinderGeometry(0.1, 0.1, 5);
        const poleMaterial = new THREE.MeshPhongMaterial({ color: 0x444444 });
        const pole = new THREE.Mesh(poleGeometry, poleMaterial);
        pole.position.set(x, 2.5, z);
        pole.castShadow = true;
        scene.add(pole);
        const lightGeometry = new THREE.SphereGeometry(0.3);
        const lightMaterial = new THREE.MeshBasicMaterial({ color: 0xffffaa, transparent: true, opacity: 0 });
        const lightBulb = new THREE.Mesh(lightGeometry, lightMaterial);
        lightBulb.position.set(x, 5, z);
        scene.add(lightBulb);
        const pointLight = new THREE.PointLight(0xffffaa, 0, 10);
        pointLight.position.set(x, 5, z);
        pointLight.castShadow = true;
        scene.add(pointLight);
        streetLights.push({ bulb: lightBulb, light: pointLight });
    }

    for (let i = -30; i <= 30; i += 10) {
        if (i !== 0) {
            createStreetLight(i, 3);
            createStreetLight(i, -3);
            createStreetLight(3, i);
            createStreetLight(-3, i);
        }
    }

    function createCar() {
        const carGroup = new THREE.Group();
        const bodyMaterial = new THREE.MeshPhongMaterial({ color: new THREE.Color(Math.random(), Math.random(), Math.random()) });
        
        const bodyGeometry = new THREE.BoxGeometry(2, 0.8, 1);
        const body = new THREE.Mesh(bodyGeometry, bodyMaterial);
        body.position.y = 0.4;
        body.castShadow = true;
        carGroup.add(body);

        const cabinGeometry = new THREE.BoxGeometry(1.2, 0.6, 0.9);
        const cabin = new THREE.Mesh(cabinGeometry, bodyMaterial);
        cabin.position.set(-0.2, 1, 0);
        cabin.castShadow = true;
        carGroup.add(cabin);

        const headlightGeometry = new THREE.SphereGeometry(0.1);
        const headlightMaterial = new THREE.MeshBasicMaterial({ color: 0xffff00, transparent: true, opacity: 0 });
        const leftHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        leftHeadlight.position.set(1, 0.3, 0.3);
        carGroup.add(leftHeadlight);
        const rightHeadlight = new THREE.Mesh(headlightGeometry, headlightMaterial);
        rightHeadlight.position.set(1, 0.3, -0.3);
        carGroup.add(rightHeadlight);
        const car = { group: carGroup, headlights: [leftHeadlight, rightHeadlight], speed: 0.1 + Math.random() * 0.1, direction: Math.random() < 0.5 ? 1 : -1, path: Math.random() < 0.5 ? 'horizontal' : 'vertical' };
        if (car.path === 'horizontal') {
            carGroup.position.set(-35 * car.direction, 0.2, Math.random() < 0.5 ? 1.5 : -1.5);
            carGroup.rotation.y = car.direction > 0 ? 0 : Math.PI;
        } else {
            carGroup.position.set(Math.random() < 0.5 ? 1.5 : -1.5, 0.2, -35 * car.direction);
            carGroup.rotation.y = car.direction > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        scene.add(carGroup);
        cars.push(car);
    }

    for (let i = 0; i < 15; i++) {
        createCar();
    }

    function createTree(x: number, z: number) {
        const treeGroup = new THREE.Group();
        const trunkGeometry = new THREE.CylinderGeometry(0.2, 0.3, 2);
        const trunkMaterial = new THREE.MeshPhongMaterial({ color: 0x8B4513 });
        const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
        trunk.position.y = 1;
        trunk.castShadow = true;
        treeGroup.add(trunk);

        const leavesGeometry = new THREE.IcosahedronGeometry(1.5, 0);
        const leavesMaterial = new THREE.MeshPhongMaterial({ color: 0x228B22 });
        const leaves = new THREE.Mesh(leavesGeometry, leavesMaterial);
        leaves.position.y = 3;
        leaves.castShadow = true;
        treeGroup.add(leaves);

        treeGroup.position.set(x, 0, z);
        scene.add(treeGroup);
    }

    function createBench(x: number, z: number, rotationY = 0) {
        const benchGroup = new THREE.Group();
        const seatMaterial = new THREE.MeshPhongMaterial({ color: 0x808080 });

        const seatGeometry = new THREE.BoxGeometry(2, 0.1, 0.5);
        const seat = new THREE.Mesh(seatGeometry, seatMaterial);
        seat.position.y = 0.5;
        seat.castShadow = true;
        benchGroup.add(seat);

        const backGeometry = new THREE.BoxGeometry(2, 0.8, 0.1);
        const back = new THREE.Mesh(backGeometry, seatMaterial);
        back.position.set(0, 1, -0.2);
        back.castShadow = true;
        benchGroup.add(back);

        benchGroup.position.set(x, 0, z);
        benchGroup.rotation.y = rotationY;
        scene.add(benchGroup);
    }

    for (let i = -25; i <= 25; i += 15) {
        createTree(i, 4.5);
        createBench(i + 3, 4.5, -Math.PI / 2);
        createTree(i, -4.5);
        createBench(i + 3, -4.5, Math.PI / 2);
        if (i !== 0) {
            createTree(4.5, i);
            createBench(4.5, i + 3, Math.PI);
            createTree(-4.5, i);
            createBench(-4.5, i + 3, 0);
        }
    }

    const starGeometry = new THREE.BufferGeometry();
    const starVertices = [];
    for (let i = 0; i < 2000; i++) {
        starVertices.push((Math.random() - 0.5) * 400, Math.random() * 100 + 50, (Math.random() - 0.5) * 400);
    }
    starGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
    const starMaterial = new THREE.PointsMaterial({ color: 0xffffff, size: 0.5, transparent: true, opacity: 0 });
    const stars = new THREE.Points(starGeometry, starMaterial);
    scene.add(stars);

    function updateTimeDisplay(time: number) {
        const hours = Math.floor(time);
        const minutes = Math.floor((time - hours) * 60);
        timeDisplayEl.textContent = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    }

    function updateScene(time: number) {
        const isNight = time < 6 || time > 18;
        const nightIntensity = isNight ? (time < 6 ? 1 - (time / 6) : (time - 18) / 6) : 0;
        let skyColor;
        if (time >= 5 && time < 7) { skyColor = new THREE.Color().lerpColors(new THREE.Color(0x001122), new THREE.Color(0xffa500), (time - 5) / 2); }
        else if (time >= 7 && time < 17) { skyColor = new THREE.Color().lerpColors(new THREE.Color(0xffa500), new THREE.Color(0x87ceeb), Math.min((time - 7) / 2, 1)); }
        else if (time >= 17 && time < 19) { skyColor = new THREE.Color().lerpColors(new THREE.Color(0x87ceeb), new THREE.Color(0xff6b35), (time - 17) / 2); }
        else { skyColor = new THREE.Color(0x001122); }
        renderer.setClearColor(skyColor);
        const sunIntensity = Math.max(0, Math.cos((time - 12) * Math.PI / 12));
        const moonIntensity = 1 - sunIntensity;
        sunLight.intensity = sunIntensity;
        moonLight.intensity = moonIntensity * 0.3;
        ambientLight.intensity = 0.2 + sunIntensity * 0.3;
        const sunAngle = (time - 6) * Math.PI / 12;
        sunLight.position.x = Math.cos(sunAngle) * 50;
        sunLight.position.y = Math.sin(sunAngle) * 50 + 20;
        
        const moonAngle = (time - 18) * Math.PI / 12;
        moon.position.set(Math.cos(moonAngle) * 60, Math.sin(moonAngle) * 60, -30);
        moon.visible = isNight;

        stars.material.opacity = nightIntensity * 0.8;
        windowLights.forEach(window => { const flicker = Math.sin(Date.now() * 0.001 + window.flickerOffset) * 0.1; window.mesh.material.opacity = nightIntensity * (0.8 + flicker); });
        streetLights.forEach(light => { light.bulb.material.opacity = nightIntensity; light.light.intensity = nightIntensity * 2; });
        cars.forEach(car => { car.headlights.forEach((light: any) => { light.material.opacity = nightIntensity * 0.9; }); });
    }

    let animationFrameId: number;
    function animate() {
        animationFrameId = requestAnimationFrame(animate);
        if (isAutoPlaying) {
            currentTime += 0.01 * animationSpeed;
            if (currentTime >= 24) currentTime = 0;
            timeSliderEl.value = String(currentTime);
            updateTimeDisplay(currentTime);
            updateScene(currentTime);
        }
        cars.forEach(car => {
            if (car.path === 'horizontal') {
                car.group.position.x += car.speed * car.direction;
                if (Math.abs(car.group.position.x) > 35) { car.group.position.x = -35 * car.direction; }
            } else {
                car.group.position.z += car.speed * car.direction;
                if (Math.abs(car.group.position.z) > 35) { car.group.position.z = -35 * car.direction; }
            }
        });
        const time = Date.now() * 0.0001;
        camera.position.x = Math.cos(time) * 40;
        camera.position.z = Math.sin(time) * 40;
        camera.lookAt(0, 5, 0);
        stars.rotation.y = time * 0.1;
        renderer.render(scene, camera);
    }

    const handleSliderInput = (e: Event) => { currentTime = parseFloat((e.target as HTMLInputElement).value); updateTimeDisplay(currentTime); updateScene(currentTime); };
    const handleAutoPlay = () => { isAutoPlaying = !isAutoPlaying; autoPlayBtnEl.textContent = isAutoPlaying ? 'Pause' : 'Auto Play'; };
    const handleSpeedUp = () => { animationSpeed = Math.min(animationSpeed + 0.5, 5); speedDisplayEl.textContent = `${animationSpeed}x`; };
    const handleSpeedDown = () => { animationSpeed = Math.max(animationSpeed - 0.5, 0.5); speedDisplayEl.textContent = `${animationSpeed}x`; };
    const onWindowResize = () => { camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix(); renderer.setSize(window.innerWidth, window.innerHeight); };

    timeSliderEl.addEventListener('input', handleSliderInput);
    autoPlayBtnEl.addEventListener('click', handleAutoPlay);
    speedUpEl.addEventListener('click', handleSpeedUp);
    speedDownEl.addEventListener('click', handleSpeedDown);
    window.addEventListener('resize', onWindowResize);

    const initTimeout = setTimeout(() => {
        loadingEl.style.display = 'none';
        controlsEl.style.display = 'flex';
        updateTimeDisplay(currentTime);
        updateScene(currentTime);
        animate();
    }, 1000);

    return () => {
        clearTimeout(initTimeout);
        cancelAnimationFrame(animationFrameId);
        timeSliderEl.removeEventListener('input', handleSliderInput);
        autoPlayBtnEl.removeEventListener('click', handleAutoPlay);
        speedUpEl.removeEventListener('click', handleSpeedUp);
        speedDownEl.removeEventListener('click', handleSpeedDown);
        window.removeEventListener('resize', onWindowResize);
        mountNode.removeChild(renderer.domElement);
    };
  }, []);

  return (
    <>
      <div ref={mountRef} id="canvas-container"></div>
      <div className="title">
          Dynamic City Skyline
          <div className="subtitle">Interactive Day to Night Simulation</div>
      </div>
      <div className="loading" id="loading">Loading City...</div>
      <div className="controls" style={{ display: 'none' }} id="controls">
          <div className="time-display" id="timeDisplay">12:00</div>
          <div className="slider-container">
              <div style={{ color: 'white', fontSize: '20px' }}>🌅</div>
              <input type="range" className="time-slider" id="timeSlider" min="0" max="24" step="0.1" defaultValue="12" />
              <div style={{ color: 'white', fontSize: '20px' }}>🌙</div>
          </div>
          <button className="btn" id="autoPlayBtn">Auto Play</button>
          <div className="speed-control">
              <button className="speed-btn" id="speedDown">-</button>
              <span id="speedDisplay">1x</span>
              <button className="speed-btn" id="speedUp">+</button>
          </div>
      </div>
    </>
  );
};

export default Cityscape;