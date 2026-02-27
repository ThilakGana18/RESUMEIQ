import * as THREE from 'three';

/**
 * 3D Score Ring Visualization
 * Animated torus that fills/rotates based on score (0-100)
 * Color-coded: Red (<40), Yellow (40-70), Green (>70)
 */
export class ScoreRing {
  constructor(container, score = 0) {
    this.container = container;
    this.score = score;
    this.targetScore = score;
    this.currentFillAngle = 0;
    this.targetFillAngle = (score / 100) * Math.PI * 2;
    
    this.scene = new THREE.Scene();
    
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(50, aspect, 0.1, 100);
    
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'low-power'
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.container.appendChild(this.renderer.domElement);
    
    this.rings = [];
    this.time = 0;
    
    this.init();
    this.animate();
    
    window.addEventListener('resize', () => this.onResize());
  }
  
  init() {
    // Camera position
    this.camera.position.set(0, 0, 6);
    this.camera.lookAt(0, 0, 0);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
    directionalLight.position.set(3, 3, 5);
    this.scene.add(directionalLight);
    
    // Create rings
    this.createRings();
  }
  
  createRings() {
    // Determine color based on score
    const color = this.getScoreColor(this.score);
    
    // Background ring (unfilled - gray)
    const bgGeometry = new THREE.TorusGeometry(1.5, 0.15, 16, 100);
    const bgMaterial = new THREE.MeshStandardMaterial({
      color: 0x333333,
      metalness: 0.3,
      roughness: 0.7,
      transparent: true,
      opacity: 0.3
    });
    const bgRing = new THREE.Mesh(bgGeometry, bgMaterial);
    this.scene.add(bgRing);
    
    // Filled ring (progress)
    const fillGeometry = new THREE.TorusGeometry(1.5, 0.18, 16, 100, this.targetFillAngle);
    const fillMaterial = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: 0.4,
      metalness: 0.6,
      roughness: 0.2
    });
    this.fillRing = new THREE.Mesh(fillGeometry, fillMaterial);
    this.scene.add(this.fillRing);
    
    this.rings.push(bgRing, this.fillRing);
  }
  
  getScoreColor(score) {
    if (score >= 70) return 0x06ffa5; // Green
    if (score >= 40) return 0xffa500; // Yellow/Orange
    if (score > 0) return 0xff006e;   // Red
    return 0x00d4ff;                   // Default blue
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    
    this.time += 0.01;
    
    // Smooth fill animation (lerp)
    if (Math.abs(this.currentFillAngle - this.targetFillAngle) > 0.01) {
      this.currentFillAngle += (this.targetFillAngle - this.currentFillAngle) * 0.05;
      
      // Update fill ring geometry
      if (this.fillRing) {
        this.fillRing.geometry.dispose();
        this.fillRing.geometry = new THREE.TorusGeometry(
          1.5, 
          0.18, 
          16, 
          100, 
          this.currentFillAngle
        );
      }
    }
    
    // Slow rotation on filled ring only
    if (this.fillRing) {
      this.fillRing.rotation.z += 0.003;
    }
    
    // Gentle tilt animation
    this.rings.forEach(ring => {
      ring.rotation.x = Math.sin(this.time * 0.3) * 0.1;
      ring.rotation.y = Math.cos(this.time * 0.2) * 0.1;
    });
    
    this.renderer.render(this.scene, this.camera);
  }
  
  updateScore(newScore) {
    this.score = newScore;
    this.targetScore = newScore;
    this.targetFillAngle = (newScore / 100) * Math.PI * 2;
    
    // Update color
    const newColor = this.getScoreColor(newScore);
    if (this.fillRing) {
      this.fillRing.material.color.setHex(newColor);
      this.fillRing.material.emissive.setHex(newColor);
    }
  }
  
  onResize() {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }
  
  destroy() {
    window.removeEventListener('resize', () => this.onResize());
    
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    
    // Dispose of resources
    this.rings.forEach(ring => {
      ring.geometry.dispose();
      ring.material.dispose();
    });
    
    this.renderer.dispose();
  }
}
