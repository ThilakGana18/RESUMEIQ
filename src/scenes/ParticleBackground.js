import * as THREE from 'three';

/**
 * Subtle Particle Background
 * Lightweight enhancement for Landing Page only
 * Disabled on mobile for performance
 */
export class ParticleBackground {
  constructor(container) {
    this.container = container;
    
    // Disable on mobile devices
    if (this.isMobile()) {
      console.log('Particle background disabled on mobile');
      return;
    }
    
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      60,
      window.innerWidth / window.innerHeight,
      0.1,
      100
    );
    
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: false, // Disable for performance
      alpha: true,
      powerPreference: 'low-power'
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)); // Cap pixel ratio
    this.container.appendChild(this.renderer.domElement);
    
    this.particles = null;
    this.time = 0;
    
    this.init();
    this.animate();
    
    window.addEventListener('resize', () => this.onResize());
  }
  
  isMobile() {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) 
           || window.innerWidth < 768;
  }
  
  init() {
    // Camera position
    this.camera.position.z = 20;
    
    // Create particles (max 250 for safety)
    this.createParticles(250);
  }
  
  createParticles(count) {
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const velocities = new Float32Array(count * 3);
    
    // Color palette
    const colorPalette = [
      new THREE.Color(0x00d4ff), // Cyan
      new THREE.Color(0x7b2cbf), // Purple
      new THREE.Color(0xff006e), // Pink
      new THREE.Color(0x06ffa5)  // Green
    ];
    
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      
      // Random position within bounds
      positions[i3] = (Math.random() - 0.5) * 40;
      positions[i3 + 1] = (Math.random() - 0.5) * 40;
      positions[i3 + 2] = (Math.random() - 0.5) * 40;
      
      // Random color from palette
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
      
      // VERY slow random velocities
      velocities[i3] = (Math.random() - 0.5) * 0.01;
      velocities[i3 + 1] = (Math.random() - 0.5) * 0.01;
      velocities[i3 + 2] = (Math.random() - 0.5) * 0.01;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    // Store velocities for animation
    this.velocities = velocities;
    
    // Particle material
    const material = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true
    });
    
    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }
  
  animate() {
    if (!this.particles) return;
    
    requestAnimationFrame(() => this.animate());
    
    this.time += 0.005;
    
    // Slow automatic movement
    const positions = this.particles.geometry.attributes.position.array;
    
    for (let i = 0; i < positions.length; i += 3) {
      // Apply velocity
      positions[i] += this.velocities[i];
      positions[i + 1] += this.velocities[i + 1];
      positions[i + 2] += this.velocities[i + 2];
      
      // Boundary wrapping (keeps particles in view)
      if (Math.abs(positions[i]) > 20) {
        positions[i] *= -0.9;
      }
      if (Math.abs(positions[i + 1]) > 20) {
        positions[i + 1] *= -0.9;
      }
      if (Math.abs(positions[i + 2]) > 20) {
        positions[i + 2] *= -0.9;
      }
    }
    
    this.particles.geometry.attributes.position.needsUpdate = true;
    
    // Very slow rotation
    this.particles.rotation.y += 0.0003;
    this.particles.rotation.x += 0.0001;
    
    this.renderer.render(this.scene, this.camera);
  }
  
  onResize() {
    if (!this.particles) return;
    
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
  
  destroy() {
    if (!this.particles) return;
    
    window.removeEventListener('resize', () => this.onResize());
    
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    
    // Dispose of resources
    this.particles.geometry.dispose();
    this.particles.material.dispose();
    
    this.renderer.dispose();
  }
}
