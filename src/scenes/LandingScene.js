import * as THREE from 'three';

/**
 * Landing Page 3D Scene
 * Floating resumes, particles, skill spheres with camera movement
 */
export class LandingScene {
  constructor(container) {
    this.container = container;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(
      75,
      window.innerWidth / window.innerHeight,
      0.1,
      1000
    );
    
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);
    
    this.objects = [];
    this.particles = null;
    this.time = 0;
    
    this.init();
    this.animate();
    
    window.addEventListener('resize', () => this.onResize());
  }
  
  init() {
    // Camera position
    this.camera.position.z = 15;
    this.camera.position.y = 2;
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    this.scene.add(ambientLight);
    
    const pointLight1 = new THREE.PointLight(0x00d4ff, 1, 100);
    pointLight1.position.set(10, 10, 10);
    this.scene.add(pointLight1);
    
    const pointLight2 = new THREE.PointLight(0xff006e, 1, 100);
    pointLight2.position.set(-10, -10, 10);
    this.scene.add(pointLight2);
    
    // Create floating resumes
    this.createFloatingResumes();
    
    // Create particles
    this.createParticles();
    
    // Create skill spheres
    this.createSkillSpheres();
  }
  
  createFloatingResumes() {
    const resumeGeometry = new THREE.PlaneGeometry(2, 2.8);
    
    for (let i = 0; i < 8; i++) {
      const resumeMaterial = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.3,
        side: THREE.DoubleSide
      });
      
      const resume = new THREE.Mesh(resumeGeometry, resumeMaterial);
      
      resume.position.x = (Math.random() - 0.5) * 20;
      resume.position.y = (Math.random() - 0.5) * 15;
      resume.position.z = (Math.random() - 0.5) * 20;
      
      resume.rotation.x = Math.random() * Math.PI;
      resume.rotation.y = Math.random() * Math.PI;
      
      resume.userData = {
        speedX: (Math.random() - 0.5) * 0.002,
        speedY: (Math.random() - 0.5) * 0.002,
        rotationSpeed: (Math.random() - 0.5) * 0.01
      };
      
      this.scene.add(resume);
      this.objects.push(resume);
    }
  }
  
  createParticles() {
    const particleCount = 1000;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    
    const colorPalette = [
      new THREE.Color(0x00d4ff),
      new THREE.Color(0x7b2cbf),
      new THREE.Color(0xff006e),
      new THREE.Color(0x06ffa5)
    ];
    
    for (let i = 0; i < particleCount; i++) {
      const i3 = i * 3;
      
      positions[i3] = (Math.random() - 0.5) * 50;
      positions[i3 + 1] = (Math.random() - 0.5) * 50;
      positions[i3 + 2] = (Math.random() - 0.5) * 50;
      
      const color = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      colors[i3] = color.r;
      colors[i3 + 1] = color.g;
      colors[i3 + 2] = color.b;
    }
    
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    
    const material = new THREE.PointsMaterial({
      size: 0.1,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    
    this.particles = new THREE.Points(geometry, material);
    this.scene.add(this.particles);
  }
  
  createSkillSpheres() {
    const skills = ['AI', 'ML', 'NLP', 'ANALYTICS'];
    const sphereGeometry = new THREE.SphereGeometry(0.8, 32, 32);
    
    skills.forEach((skill, index) => {
      const sphereMaterial = new THREE.MeshStandardMaterial({
        color: 0x00d4ff,
        emissive: 0x00d4ff,
        emissiveIntensity: 0.5,
        metalness: 0.8,
        roughness: 0.2
      });
      
      const sphere = new THREE.Mesh(sphereGeometry, sphereMaterial);
      
      const angle = (index / skills.length) * Math.PI * 2;
      const radius = 10;
      
      sphere.position.x = Math.cos(angle) * radius;
      sphere.position.y = Math.sin(angle) * 2;
      sphere.position.z = Math.sin(angle) * radius;
      
      sphere.userData = {
        orbitSpeed: 0.001 + index * 0.0002,
        orbitRadius: radius,
        orbitAngle: angle
      };
      
      this.scene.add(sphere);
      this.objects.push(sphere);
    });
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    
    this.time += 0.01;
    
    // Animate floating resumes
    this.objects.forEach(obj => {
      if (obj.geometry.type === 'PlaneGeometry') {
        obj.position.x += obj.userData.speedX;
        obj.position.y += obj.userData.speedY;
        obj.rotation.y += obj.userData.rotationSpeed;
        
        // Boundary check
        if (Math.abs(obj.position.x) > 10) obj.userData.speedX *= -1;
        if (Math.abs(obj.position.y) > 7.5) obj.userData.speedY *= -1;
      }
      
      // Animate skill spheres
      if (obj.geometry.type === 'SphereGeometry' && obj.userData.orbitSpeed) {
        obj.userData.orbitAngle += obj.userData.orbitSpeed;
        obj.position.x = Math.cos(obj.userData.orbitAngle) * obj.userData.orbitRadius;
        obj.position.z = Math.sin(obj.userData.orbitAngle) * obj.userData.orbitRadius;
        obj.rotation.y += 0.02;
      }
    });
    
    // Rotate particles
    if (this.particles) {
      this.particles.rotation.y += 0.0005;
      this.particles.rotation.x += 0.0002;
    }
    
    // Gentle camera movement
    this.camera.position.x = Math.sin(this.time * 0.1) * 2;
    this.camera.position.y = 2 + Math.cos(this.time * 0.15) * 1;
    this.camera.lookAt(0, 0, 0);
    
    this.renderer.render(this.scene, this.camera);
  }
  
  onResize() {
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
  }
  
  destroy() {
    window.removeEventListener('resize', () => this.onResize());
    this.container.removeChild(this.renderer.domElement);
    this.renderer.dispose();
  }
}
