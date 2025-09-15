/*
** UC: 21020 - Computação Gráfica
** E-fólio A 2023-24
**
** Aluno: 1903109 - Nuno Figueiredo
*/

// Imports
import * as THREE from 'https://unpkg.com/three@0.124.0/build/three.module.js';
import {OrbitControls} from 'https://unpkg.com/three@0.124.0/examples/jsm/controls/OrbitControls.js';
import {lineMP} from '../lineMP.mjs';

// Global Variables
let scene; let camera; let renderer; let orbitControls;
const gridSquares = []; // Store the grid squares for interaction
const addedObjects = []; // Keep track of objects added to the scene

let raycaster; // Mouse interactions
let mouse;

let currentSquare; // Grid interaction logic
let previousSquare;
let markedPoints = [];

let lastMarkedSquare = null; // Track the last marked square
let movingCamera = false; // Control camera movement
let cameraMoveProgress = 0; // Track camera movement progress
const cameraSpeed = 0.01; // Speed of camera movement

// Configuration
const config = {

  sceneBackgroundColor: 0xFFFFFF, // Background color of the scene

  cameraPosition: new THREE.Vector3(10, 20, 20), // Initial position of the camera

  grid: { // Grid-specific settings

    size: 21,
    squareSize: 1,
    color1: 0xF98866, // Color for even squares
    color2: 0x9089B3, // Color for odd squares

  },
};

// Initialization
function init() {
  setupScene();
  setupCamera();
  setupRenderer();
  setupControls();
  createGrid();
  setupAxes();
  setupRaycaster();
  addEventListeners();
  animate();
}

// Scene Setup
function setupScene() {
  scene = new THREE.Scene();
  scene.background = new THREE.Color(config.sceneBackgroundColor);
}

// Camera Setup
function setupCamera() {
  camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.copy(config.cameraPosition);
}

// Renderer Setup
function setupRenderer() {
  renderer = new THREE.WebGLRenderer({antialias: true});
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  document.body.appendChild(renderer.domElement);
}

// Controls Setup
function setupControls() {
  orbitControls = new OrbitControls(camera, renderer.domElement);
  orbitControls.enableDamping = true;
  orbitControls.enablePan = true;
  orbitControls.maxPolarAngle = Math.PI / 2 - 0.05; // Prevents viewing from below
}

// Grid Creation
function createGrid() {
  for (let x = 0; x < config.grid.size; x++) {
    for (let z = 0; z < config.grid.size; z++) {
      const square = createSquare(x, z);
      scene.add(square);
      gridSquares.push(square);
    }
  }

  orbitControls.target.set(0, 0, 0); // Setting OrbitControls target to the center of the grid
}

// Create a Single Grid Square
function createSquare(x, z) {
  const geometry = new THREE.PlaneGeometry(config.grid.squareSize, config.grid.squareSize);
  const material = new THREE.MeshBasicMaterial({

    color: ((x + z) % 2 === 0) ? config.grid.color1 : config.grid.color2,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.9,

  });

  const square = new THREE.Mesh(geometry, material);

  square.rotation.x = -Math.PI / 2; // Rotate to lay flat
  square.position.set(x - 10, 0, z - 10); // Positioning each square

  return square;
}

// Axis Drawing
function drawAxis(start, end, color) {
  const material = new THREE.LineBasicMaterial({color});
  const points = [start, end];
  const geometry = new THREE.BufferGeometry().setFromPoints(points);
  const line = new THREE.Line(geometry, material);

  scene.add(line);
}

// Axes Setup
function setupAxes() {
  drawAxis(new THREE.Vector3(0, 0, 0), new THREE.Vector3(10.5, 0.01, 0), 0x0000FF); // Blue Axis (x)
  drawAxis(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.01, -10.5), 0xFF0000); // Red Axis (y)
}

// Raycaster Setup
function setupRaycaster() {
  raycaster = new THREE.Raycaster();
  mouse = new THREE.Vector2();
}

// Event Listeners
function addEventListeners() {
  document.addEventListener('mousemove', onMouseMove);
  document.addEventListener('keydown', onKeyDown);
  window.addEventListener('resize', onWindowResize);
}

// Mouse Move Handler
function onMouseMove(event) {
  // Convert mouse position to normalized device coordinates (-1 to +1)
  mouse.x = (event.clientX / window.innerWidth) * 2 - 1;
  mouse.y = -(event.clientY / window.innerHeight) * 2 + 1;

  // Raycasting to detect intersection with grid squares
  raycaster.setFromCamera(mouse, camera);
  const intersects = raycaster.intersectObjects(gridSquares);

  // If hovering over a grid square, log its coordinates and apply hover effect
  if (intersects.length > 0) {
    const intersection = intersects[0];
    const intersectedSquare = intersection.object;

    // If hovered over a new square
    if (intersectedSquare !== currentSquare) {
      // Reset the previous square's appearance
      if (previousSquare) {
        previousSquare.material.opacity = 0.9; // Reset the opacity or any other visual changes
        previousSquare.material.needsUpdate = true;
      }

      currentSquare = intersectedSquare;
      previousSquare = currentSquare; // Keep track of the new hovered square

      // Apply hover effect
      currentSquare.material.opacity = 1.0; // Change opacity to indicate hover
      currentSquare.material.needsUpdate = true;

      const gridCoordinate = {

        x: Math.round(currentSquare.position.x),
        y: Math.round(currentSquare.position.z),

      };

      // Print square (x,y) coordinates to the console
      console.log(``, gridCoordinate);
    }
  } else {
    // Reset the appearance of the last hovered square
    if (previousSquare) {
      previousSquare.material.opacity = 0.9;
      previousSquare.material.needsUpdate = true;
      previousSquare = null;
    }

    currentSquare = null;
  }
}

// Key Down Handler
function onKeyDown(event) {
  // Mark current square on 'X' press
  if (event.key === 'X' || event.key === 'x') {
    // Prevent marking the same square successively
    if (currentSquare === lastMarkedSquare) {
      alert('The same square cannot be selected successively.');
      lastMarkedSquare = null;
      return;
    }

    // Check if a square is currently selected
    if (currentSquare) {
      // Change the color of the current square to indicate marking
      currentSquare.material.color.set(0xFF0000);
      currentSquare.material.needsUpdate = true;

      // Store the grid coordinates of the marked square
      const gridCoordinate = {
        x: Math.round(currentSquare.position.x),
        y: Math.round(currentSquare.position.z),
      };

      markedPoints.push(gridCoordinate);

      // If two squares are marked, draw a line between them
      if (markedPoints.length === 2) {
        // Calculate intermediate points for the line between marked points
        const linePoints = lineMP(markedPoints[0], markedPoints[1]);

        // Create and add semi-transparent yellow boxes along the calculated line points
        linePoints.forEach((point) => {
          // Height equal to 1/4 of the side length of the squares
          const geometry = new THREE.BoxGeometry(config.grid.squareSize, config.grid.squareSize / 4, config.grid.squareSize);
          const material = new THREE.MeshBasicMaterial({color: 0xFFFF00, transparent: true, opacity: 0.5});
          const box = new THREE.Mesh(geometry, material);

          box.position.set(point.x, config.grid.squareSize / 8, point.y);
          scene.add(box);
          addedObjects.push(box);
        });

        // Draw the actual line between the marked points
        const material = new THREE.LineBasicMaterial({color: 0x000000});

        const points = [
          new THREE.Vector3(markedPoints[0].x, 0.01, markedPoints[0].y),
          new THREE.Vector3(markedPoints[1].x, 0.01, markedPoints[1].y),
        ];

        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const line = new THREE.Line(geometry, material);

        scene.add(line);
        addedObjects.push(line);

        // Clear the array for new markings
        markedPoints = [];
      }

      lastMarkedSquare = currentSquare;
    }

  // Reset grid on 'Backspace' press
  } else if (event.key === 'Backspace') {
    // Loop through all squares and reset their colors
    gridSquares.forEach((square) => {
      square.material.color.set(((square.position.x + square.position.z) % 2 === 0) ? 0xF98866 : 0x9089B3);
      square.material.needsUpdate = true;
    });

    // Remove additional objects added to the scene
    while (addedObjects.length) {
      const obj = addedObjects.pop();
      scene.remove(obj);

      // Dispose of geometry and material to free up memory
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }

    // Clear the array of marked points
    markedPoints = [];

  // Initiate camera movement on 'C' press
  } else if (event.key === 'C' || event.key === 'c') {
    // Enable camera movement
    movingCamera = true;
    // Disable orbit controls to prevent interruption of the camera movement
    orbitControls.enabled = false;
  }
}

// Window Resize Handler
function onWindowResize() {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation Loop
function animate() {
  requestAnimationFrame(animate);

  // Logic for smoothly hover over the board
  // to show it completely in a top-down view
  if (movingCamera) {
    cameraMoveProgress += cameraSpeed;

    // Ensure the camera move progress does not exceed 1
    if (cameraMoveProgress >= 1) {
      cameraMoveProgress = 1;
      // Stop the camera movement once the progress reaches or exceeds 1.
      movingCamera = false;
    }

    // Interpolate the camera's x, y, and z position towards target values
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, cameraMoveProgress);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, 25, cameraMoveProgress);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, 0.1, cameraMoveProgress);

    // Make the camera look directly at the center of the scene (0, 0, 0)
    camera.lookAt(0, 0, 0);

    // Once the camera has finished moving, re-enable orbit controls
    // and reset the camera move progress
    if (!movingCamera) {
      orbitControls.enabled = true;
      cameraMoveProgress = 0;
    }
  }
  renderer.render(scene, camera);
}

// Initialize the Application
init();