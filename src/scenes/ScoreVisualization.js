import * as THREE from 'three';

/**
 * Interactive 3D Score Visualization
 * Floating orbs for each scoring category
 */
export class ScoreVisualization {
  constructor(container, scoreData) {
    this.container = container;
    this.scoreData = scoreData;
    this.scene = new THREE.Scene();
    
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(75, aspect, 0.1, 1000);
    
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);
    
    this.orbs = [];
    this.masterOrb = null;
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    this.selectedOrb = null;
    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    
    this.init();
    this.setupEventListeners();
    this.animate();
  }
  
  init() {
    // Camera position
    this.camera.position.z = 12;
    this.camera.position.y = 3;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    this.scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0x00d4ff, 1.5, 50);
    pointLight1.position.set(5, 5, 5);
    this.scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xff006e, 1.5, 50);
    pointLight2.position.set(-5, -5, 5);
    this.scene.add(pointLight2);
    
    // Create orbs
    this.createScoreOrbs();
    
    // Create master score orb
    this.createMasterOrb();
    
    // Create connecting lines
    this.createConnectionLines();
  }
  
  createScoreOrbs() {
    const categories = [
      { 
        name: 'Core Skills', 
        score: this.scoreData.percentages.core,
        color: 0x00d4ff,
        position: { x: -4, y: 2, z: 0 },
        size: 1.2
      },
      { 
        name: 'Secondary Skills', 
        score: this.scoreData.percentages.secondary,
        color: 0x7b2cbf,
        position: { x: 4, y: 2, z: 0 },
        size: 1.0
      },
      { 
        name: 'Soft Skills', 
        score: this.scoreData.percentages.soft,
        color: 0x06ffa5,
        position: { x: -4, y: -2, z: 0 },
        size: 0.8
      },
      { 
        name: 'Experience', 
        score: this.scoreData.percentages.experience,
        color: 0xff006e,
        position: { x: 4, y: -2, z: 0 },
        size: 1.0
      }
    ];
    
    categories.forEach(cat => {
      const orb = this.createOrb(cat);
      this.orbs.push(orb);
      this.scene.add(orb);
    });
  }
  
  createOrb(category) {
    const geometry = new THREE.SphereGeometry(category.size, 32, 32);
    
    // Calculate glow intensity based on score
    const glowIntensity = category.score / 100;
    
    const material = new THREE.MeshStandardMaterial({
      color: category.color,
      emissive: category.color,
      emissiveIntensity: glowIntensity * 0.8,
      metalness: 0.5,
      roughness: 0.2
    });
    
    const orb = new THREE.Mesh(geometry, material);
    orb.position.set(category.position.x, category.position.y, category.position.z);
    
    // Add glow effect
    const glowGeometry = new THREE.SphereGeometry(category.size * 1.2, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: category.color,
      transparent: true,
      opacity: glowIntensity * 0.3,
      side: THREE.BackSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    orb.add(glow);
    
    // Store metadata
    orb.userData = {
      category: category.name,
      score: category.score,
      baseColor: category.color,
      baseSize: category.size,
      isHovered: false,
      floatOffset: Math.random() * Math.PI * 2
    };
    
    return orb;
  }
  
  createMasterOrb() {
    const geometry = new THREE.SphereGeometry(2, 64, 64);
    
    const score = this.scoreData.finalScore;
    const glowIntensity = score / 100;
    
    // Color based on score
    let color;
    if (score >= 80) color = 0x06ffa5; // Green
    else if (score >= 60) color = 0x00d4ff; // Blue
    else if (score >= 40) color = 0xffa500; // Orange
    else color = 0xff006e; // Red
    
    const material = new THREE.MeshStandardMaterial({
      color: color,
      emissive: color,
      emissiveIntensity: glowIntensity * 0.9,
      metalness: 0.8,
      roughness: 0.1
    });
    
    this.masterOrb = new THREE.Mesh(geometry, material);
    this.masterOrb.position.set(0, 0, 0);
    
    // Add rotating rings
    this.createOrbRings(this.masterOrb, color);
    
    // Add glow
    const glowGeometry = new THREE.SphereGeometry(2.5, 64, 64);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.2,
      side: THREE.BackSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    this.masterOrb.add(glow);
    
    this.masterOrb.userData = {
      category: 'Overall Score',
      score: score,
      isPulsing: true
    };
    
    this.scene.add(this.masterOrb);
  }
  
  createOrbRings(orb, color) {
    for (let i = 0; i < 3; i++) {
      const ringGeometry = new THREE.TorusGeometry(2.5 + i * 0.3, 0.05, 16, 100);
      const ringMaterial = new THREE.MeshBasicMaterial({
        color: color,
        transparent: true,
        opacity: 0.3
      });
      const ring = new THREE.Mesh(ringGeometry, ringMaterial);
      ring.rotation.x = Math.PI / 2;
      ring.userData = { rotationSpeed: 0.002 + i * 0.001 };
      orb.add(ring);
    }
  }
  
  createConnectionLines() {
    this.orbs.forEach(orb => {
      const points = [
        this.masterOrb.position,
        orb.position
      ];
      
      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: orb.userData.baseColor,
        transparent: true,
        opacity: 0.3
      });
      
      const line = new THREE.Line(geometry, material);
      this.scene.add(line);
    });
  }
  
  setupEventListeners() {
    this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.container.addEventListener('mouseup', () => this.onMouseUp());
    this.container.addEventListener('click', (e) => this.onMouseClick(e));
    window.addEventListener('resize', () => this.onResize());
  }
  
  onMouseMove(event) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    // Handle dragging
    if (this.isDragging) {
      const deltaX = event.clientX - this.previousMousePosition.x;
      const deltaY = event.clientY - this.previousMousePosition.y;
      
      this.scene.rotation.y += deltaX * 0.005;
      this.scene.rotation.x += deltaY * 0.005;
    }
    
    this.previousMousePosition = {
      x: event.clientX,
      y: event.clientY
    };
    
    // Raycasting for hover effects
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects([...this.orbs, this.masterOrb]);
    
    // Reset all orbs
    [...this.orbs, this.masterOrb].forEach(orb => {
      if (orb.userData.isHovered) {
        orb.scale.set(1, 1, 1);
        orb.userData.isHovered = false;
      }
    });
    
    // Highlight hovered orb
    if (intersects.length > 0) {
      const hoveredOrb = intersects[0].object;
      hoveredOrb.scale.set(1.1, 1.1, 1.1);
      hoveredOrb.userData.isHovered = true;
      this.container.style.cursor = 'pointer';
    } else {
      this.container.style.cursor = 'grab';
    }
  }
  
  onMouseDown() {
    this.isDragging = true;
    this.container.style.cursor = 'grabbing';
  }
  
  onMouseUp() {
    this.isDragging = false;
    this.container.style.cursor = 'grab';
  }
  
  onMouseClick(event) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    this.raycaster.setFromCamera(this.mouse, this.camera);
    const intersects = this.raycaster.intersectObjects([...this.orbs, this.masterOrb]);
    
    if (intersects.length > 0) {
      const clicked = intersects[0].object;
      this.onOrbClick(clicked);
    }
  }
  
  onOrbClick(orb) {
    // Emit custom event for parent component to handle
    const event = new CustomEvent('orbClicked', {
      detail: {
        category: orb.userData.category,
        score: orb.userData.score
      }
    });
    this.container.dispatchEvent(event);
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    
    const time = Date.now() * 0.001;
    
    // Animate category orbs
    this.orbs.forEach((orb, index) => {
      // Floating animation
      orb.position.y += Math.sin(time + orb.userData.floatOffset) * 0.003;
      
      // Rotation
      orb.rotation.y += 0.01;
      
      // Pulse when hovered
      if (orb.userData.isHovered) {
        const scale = 1.1 + Math.sin(time * 5) * 0.05;
        orb.scale.set(scale, scale, scale);
      }
    });
    
    // Animate master orb
    if (this.masterOrb) {
      this.masterOrb.rotation.y += 0.005;
      
      // Pulse animation
      if (this.masterOrb.userData.isPulsing) {
        const pulse = 1 + Math.sin(time * 2) * 0.05;
        this.masterOrb.scale.set(pulse, pulse, pulse);
      }
      
      // Rotate rings
      this.masterOrb.children.forEach(child => {
        if (child.geometry.type === 'TorusGeometry') {
          child.rotation.z += child.userData.rotationSpeed;
        }
      });
    }
    
    this.renderer.render(this.scene, this.camera);
  }
  
  onResize() {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }
  
  updateScores(newScoreData) {
    this.scoreData = newScoreData;
    
    // Update orbs with new scores
    const categories = ['core', 'secondary', 'soft', 'experience'];
    this.orbs.forEach((orb, index) => {
      const score = this.scoreData.percentages[categories[index]];
      orb.userData.score = score;
      
      // Update glow intensity
      const glowIntensity = score / 100;
      orb.material.emissiveIntensity = glowIntensity * 0.8;
      
      // Update glow mesh
      if (orb.children[0]) {
        orb.children[0].material.opacity = glowIntensity * 0.3;
      }
    });
    
    // Update master orb
    if (this.masterOrb) {
      const score = newScoreData.finalScore;
      this.masterOrb.userData.score = score;
      
      // Update color based on score
      let color;
      if (score >= 80) color = 0x06ffa5;
      else if (score >= 60) color = 0x00d4ff;
      else if (score >= 40) color = 0xffa500;
      else color = 0xff006e;
      
      this.masterOrb.material.color.setHex(color);
      this.masterOrb.material.emissive.setHex(color);
    }
  }
  
  destroy() {
    this.container.removeEventListener('mousemove', (e) => this.onMouseMove(e));
    this.container.removeEventListener('mousedown', (e) => this.onMouseDown(e));
    this.container.removeEventListener('mouseup', () => this.onMouseUp());
    this.container.removeEventListener('click', (e) => this.onMouseClick(e));
    window.removeEventListener('resize', () => this.onResize());
    
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
