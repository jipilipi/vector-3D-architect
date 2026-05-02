let scene, camera, renderer, controls, vectorArrow;
let projectionLines = [];

function showPage(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.getElementById(pageId).classList.add('active');
    if (renderer) {
        renderer.domElement.style.display = (pageId === 'feature') ? 'block' : 'none';
        document.getElementById('labels-container').style.display = (pageId === 'feature') ? 'block' : 'none';
    }
}

function init3D() {
    scene = new THREE.Scene();
    camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.set(12, 10, 15);
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    document.body.appendChild(renderer.domElement);
    renderer.domElement.style.position = 'fixed';
    renderer.domElement.style.top = '0';
    renderer.domElement.style.zIndex = '1';
    controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    scene.add(new THREE.GridHelper(20, 20, 0x444444, 0x222222));
    scene.add(new THREE.AxesHelper(10));
    document.querySelectorAll('input').forEach(i => i.addEventListener('input', updateVector));
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
    updateVector();
    animate();
}

function updateVector() {
    const x = parseFloat(document.getElementById('vx').value) || 0;
    const y = parseFloat(document.getElementById('vy').value) || 0;
    const z = parseFloat(document.getElementById('vz').value) || 0;
    if (vectorArrow) scene.remove(vectorArrow);
    projectionLines.forEach(l => scene.remove(l));
    projectionLines = [];
    const target = new THREE.Vector3(x, y, z);
    const length = target.length();
    if (length > 0) {
        vectorArrow = new THREE.ArrowHelper(target.clone().normalize(), new THREE.Vector3(0,0,0), length, 0x00d4ff, 0.6, 0.3);
        scene.add(vectorArrow);
    }
    const mat = new THREE.LineDashedMaterial({ color: 0x555555, dashSize: 0.2, gapSize: 0.1 });
    const drawL = (p1, p2) => {
        const geo = new THREE.BufferGeometry().setFromPoints([p1, p2]);
        const line = new THREE.Line(geo, mat);
        line.computeLineDistances();
        scene.add(line);
        projectionLines.push(line);
    };
    drawL(new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, y, 0));
    drawL(new THREE.Vector3(x, y, 0), target);
    document.getElementById('vec-text').innerText = `(${x}, ${y}, ${z})`;
    document.getElementById('vec-mag').innerText = length.toFixed(2);
    document.getElementById('label-vec').innerText = `(${x}, ${y}, ${z})`;
}

function animate() {
    requestAnimationFrame(animate);
    controls.update();
    const x = parseFloat(document.getElementById('vx').value) || 0;
    const y = parseFloat(document.getElementById('vy').value) || 0;
    const z = parseFloat(document.getElementById('vz').value) || 0;
    const updL = (id, pos) => {
        const v = pos.clone().project(camera);
        const el = document.getElementById(id);
        if(el) {
            el.style.left = `${(v.x * .5 + .5) * window.innerWidth}px`;
            el.style.top = `${(v.y * -.5 + .5) * window.innerHeight}px`;
            el.style.display = v.z > 1 ? 'none' : 'block';
        }
    };
    updL('label-x', new THREE.Vector3(10.5, 0, 0));
    updL('label-y', new THREE.Vector3(0, 10.5, 0));
    updL('label-z', new THREE.Vector3(0, 0, 10.5));
    updL('label-vec', new THREE.Vector3(x, y, z));
    if (renderer) renderer.render(scene, camera);
}
window.onload = () => { init3D(); showPage('home'); };