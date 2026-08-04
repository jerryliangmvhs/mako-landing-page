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

const camera = new THREE.PerspectiveCamera(50, sizes.width / sizes.height, 0.1, 1000 );


const renderer = new THREE.WebGLRenderer({canvas: canvas, antialias: true, alpha: true});
renderer.setClearColor(0x000000, 0);
const controls = new OrbitControls( camera, renderer.domElement );
controls.enablePan = false;
controls.enableZoom = false;
controls.maxPolarAngle = (92.5*Math.PI)/180;
controls.minPolarAngle = 0;



if(sizes.width > 768 && sizes.width<=1024){
  camera.position.set(33.75170020371658, 1.5133293421112064, -26.392651872879107);
  controls.target.set(1.256485194103897, 2.1479124060485746, -0.011941659452116343);
}
else if(sizes.width >1024){
  camera.position.set(28.23392836097785, 1.3640366719218995, -19.9363386656964);
  controls.target.set(0.5871333930509902, 2.039929650150012, -0.05378548510918292);
}
else{
  //less than 768px
  camera.position.set(25.672945438033913, 0.6243344923031513, -24.94273279834788);
controls.target.set(1.256485194103897, 2.1479124060485746, -0.011941659452116343);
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


loader.load('models/My Solar Car.glb', function(gltf){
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
  camera.position.set(33.75170020371658, 1.5133293421112064, -26.392651872879107);
  controls.target.set(1.256485194103897, 2.1479124060485746, -0.011941659452116343);
    }
    else if(sizes.width >1024){
    camera.position.set(28.23392836097785, 1.3640366719218995, -19.9363386656964);
    controls.target.set(0.5871333930509902, 2.039929650150012, -0.05378548510918292);
    }
    else{
    //less than 768px
    camera.position.set(25.672945438033913, 0.6243344923031513, -24.94273279834788);
    controls.target.set(1.256485194103897, 2.1479124060485746, -0.011941659452116343);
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