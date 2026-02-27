import * as THREE from 'three';

/**
 * Floating 3D Resume Card
 * Lightweight visual enhancement for Dashboard/Results
 * No user interaction - automatic animation only
 */
export class FloatingResumeCard {
  constructor(container, options = {}) {
    this.container = container;
    this.score = options.score || 0;
    this.scene = new THREE.Scene();
    
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
    
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'low-power' // Optimize for battery/performance
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // Cap at 2x
    this.container.appendChild(this.renderer.domElement);
    
    this.time = 0;
    this.card = null;
    
    this.init();
    this.animate();
    
    window.addEventListener('resize', () => this.onResize());
  }
  
  init() {
    // Camera position
    this.camera.position.set(0, 0, 5);
    this.camera.lookAt(0, 0, 0);
    
    // Ambient lighting (low intensity)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    // Single directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.4);
    directionalLight.position.set(2, 3, 4);
    this.scene.add(directionalLight);
    
    // Create 3D card (thin box)
    this.createCard();
  }
  
  createCard() {
    // Thin card geometry (like a credit card)
    const geometry = new THREE.BoxGeometry(2, 2.8, 0.05);
    
    // Determine color based on score
    let color;
    if (this.score >= 70) color = 0x06ffa5; // Green
    else if (this.score >= 40) color = 0xffa500; // Yellow/Orange
    else if (this.score > 0) color = 0xff006e; // Red
    else color = 0x00d4ff; // Default blue
    
    // Material with subtle glow
    const material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.2,
      metalness: 0.3,
      roughness: 0.4
    });
    
    this.card = new THREE.Mesh(geometry, material);
    this.scene.add(this.card);
    
    // Add subtle edge glow (optional wireframe)
    const edgesGeometry = new THREE.EdgesGeometry(geometry);
    const edgesMaterial = new THREE.LineBasicMaterial({ 
      color: 0xffffff, 
      transparent: true, 
      opacity: 0.3 
    });
    const edges = new THREE.LineSegments(edgesGeometry, edgesMaterial);
    this.card.add(edges);
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    
    this.time += 0.01;
    
    if (this.card) {
      // VERY slow Y-axis rotation (0.3 RPM)
      this.card.rotation.y += 0.002;
      
      // Gentle vertical floating (sine wave)
      this.card.position.y = Math.sin(this.time) * 0.15;
      
      // Subtle tilt for depth
      this.card.rotation.x = Math.sin(this.time * 0.5) * 0.05;
    }
    
    this.renderer.render(this.scene, this.camera);
  }
  
  onResize() {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }
  
  updateScore(newScore) {
    this.score = newScore;
    
    if (this.card) {
      // Update color based on new score
      let color;
      if (newScore >= 70) color = 0x06ffa5;
      else if (newScore >= 40) color = 0xffa500;
      else if (newScore > 0) color = 0xff006e;
      else color = 0x00d4ff;
      
      this.card.material.color.setHex(color);
      this.card.material.emissive.setHex(color);
    }
  }
  
  destroy() {
    window.removeEventListener('resize', () => this.onResize());
    
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    
    // Dispose of geometries and materials
    if (this.card) {
      this.card.geometry.dispose();
      this.card.material.dispose();
    }
    
    this.renderer.dispose();
  }
}
