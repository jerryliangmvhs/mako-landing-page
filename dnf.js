import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';

const canvas = document.getElementById("exhibit");
const sizes = {
  width: window.innerWidth,
  height: window.innerHeight,
};
let mixer;
const clock = new THREE.Clock();
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera( 60, sizes.width / sizes.height, 0.1, 1000 );


const renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: true, alpha: true});
renderer.setClearColor(0x000000, 0);
const controls = new OrbitControls( camera, renderer.domElement );
controls.enablePan = false;
controls.enableZoom = false;
controls.maxPolarAngle = (92.5*Math.PI)/180;
controls.minPolarAngle = 0;



if(sizes.width > 768 && sizes.width<=1024){
  camera.position.set(11.166256612252209, 4.639280416798235, 12.571961141566826);
  controls.target.set(-1.1993771816106398, 2.099607904031283, 0.4938576292314585);
}
else if(sizes.width >1024){
  camera.position.set(5.931571737703429, 4.50280590751414, 9.176195461094332);
  controls.target.set(-0.5380306402218145, 1.860965901790439, 0.7724977843556069);
}
else{
  //less than 768px
  camera.position.set(7.764499227047537, 3.0444102444217958, 9.715303260334206);
  controls.target.set(-1.1993771816106398, 2.099607904031283, 0.4938576292314585);
}


camera.updateProjectionMatrix();
controls.update();
const loader = new GLTFLoader();

const ambientLight = new THREE.AmbientLight('rgb(255, 255, 255)',2.5);
scene.add(ambientLight);

renderer.setSize( window.innerWidth, window.innerHeight );
renderer.setPixelRatio(window.devicePixelRatio);
renderer.outputColorSpace = THREE.SRGBColorSpace;


//document.body.appendChild( renderer.domElement );

let model;
const dracoLoader = new DRACOLoader();
dracoLoader.setDecoderPath('draco/');
loader.setDRACOLoader(dracoLoader);


loader.load('models/DNF-solar-car-model.glb', function(gltf){
  model = gltf.scene;
  gltf.scene.traverse((child) => {

        if (child.isMesh && child.name === "Solar_Panels") {
              console.log(child.geometry.groups);
              console.log(child.material);
        }
        if (!child.isMesh) return;

        
        const materials = Array.isArray(child.material)
            ? child.material
            : [child.material];

        materials.forEach((material) => {
            if (material.map) {
                material.map.anisotropy = renderer.capabilities.getMaxAnisotropy();
                material.map.needsUpdate = true;
            }
        });
    });

  scene.add(model);

  mixer = new THREE.AnimationMixer(model);

    gltf.animations.forEach((clip) => {
      const action = mixer.clipAction(clip);
      action.play();
      });
  }, undefined, function ( error ) {
    console.error( error );
},
function (xhr) {
  console.log((xhr.loaded / xhr.total * 100) + '% loaded');
},
  function (error) {
    console.error('Error loading model:', error);
  }
);
window.addEventListener("resize", () => {
  sizes.width = window.innerWidth;
  sizes.height = window.innerHeight;
  console.log(sizes.width);

  if(sizes.width > 768 && sizes.width<=1024){
    console.log("medium");
    camera.position.set(11.166256612252209, 4.639280416798235, 12.571961141566826);
    controls.target.set(-1.1993771816106398, 2.099607904031283, 0.4938576292314585);
  }
  else if(sizes.width >1024){
    console.log("large");
   camera.position.set(5.931571737703429, 4.50280590751414, 9.176195461094332);
  controls.target.set(-0.5380306402218145, 1.860965901790439, 0.7724977843556069);
  }
  else{
    //less than 768px
    console.log("small");
    camera.position.set(7.764499227047537, 3.0444102444217958, 9.715303260334206);
    controls.target.set(-1.1993771816106398, 2.099607904031283, 0.4938576292314585);
  }
  // Update Camera
  camera.aspect = sizes.width / sizes.height;
  camera.updateProjectionMatrix();
  controls.update();

  // Update renderer
  renderer.setSize(sizes.width, sizes.height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

window.addEventListener("pointerup", () => {
    console.log("camera.position.set("+camera.position.x+", "+camera.position.y+", "+camera.position.z+");");
    console.log("controls.target.set("+controls.target.x+", "+controls.target.y+", "+controls.target.z+");");
});

function animate(time) {
  renderer.setAnimationLoop((time) => {
    const delta = clock.getDelta();
    if (mixer) mixer.update(delta);
    renderer.render(scene, camera);
    requestAnimationFrame(animate);
  });
}
animate();