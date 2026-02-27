import * as THREE from 'three';

/**
 * 3D Skill Timeline Visualization
 * Interactive timeline showing skill evolution over time
 */
export class SkillTimeline {
  constructor(container, timelineData) {
    this.container = container;
    this.timelineData = timelineData;
    this.scene = new THREE.Scene();
    
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(60, aspect, 0.1, 1000);
    
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true 
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    this.container.appendChild(this.renderer.domElement);
    
    this.skillNodes = [];
    this.isDragging = false;
    this.previousMousePosition = { x: 0, y: 0 };
    this.raycaster = new THREE.Raycaster();
    this.mouse = new THREE.Vector2();
    
    this.init();
    this.setupEventListeners();
    this.animate();
  }
  
  init() {
    // Camera position
    this.camera.position.set(0, 5, 15);
    this.camera.lookAt(0, 0, 0);
    
    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    this.scene.add(ambientLight);
    
    const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
    directionalLight.position.set(5, 10, 5);
    this.scene.add(directionalLight);
    
    // Create timeline axis
    this.createTimelineAxis();
    
    // Create skill nodes
    this.createSkillNodes();
  }
  
  createTimelineAxis() {
    if (this.timelineData.length === 0) return;
    
    // Get year range
    const years = this.timelineData.map(event => event.year);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    const yearRange = maxYear - minYear || 1;
    
    // Timeline length
    const timelineLength = 20;
    
    // Draw main timeline
    const axisGeometry = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(-timelineLength / 2, 0, 0),
      new THREE.Vector3(timelineLength / 2, 0, 0)
    ]);
    const axisMaterial = new THREE.LineBasicMaterial({ 
      color: 0x00d4ff, 
      linewidth: 2 
    });
    const axis = new THREE.Line(axisGeometry, axisMaterial);
    this.scene.add(axis);
    
    // Year markers
    for (let year = minYear; year <= maxYear; year++) {
      const x = ((year - minYear) / yearRange) * timelineLength - timelineLength / 2;
      
      // Marker line
      const markerGeometry = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(x, -0.5, 0),
        new THREE.Vector3(x, 0.5, 0)
      ]);
      const markerMaterial = new THREE.LineBasicMaterial({ color: 0xffffff });
      const marker = new THREE.Line(markerGeometry, markerMaterial);
      this.scene.add(marker);
      
      // Year label (using sprite)
      this.createTextSprite(year.toString(), x, -1, 0, 0.3);
    }
    
    this.yearRange = { min: minYear, max: maxYear, span: yearRange };
    this.timelineLength = timelineLength;
  }
  
  createSkillNodes() {
    if (this.timelineData.length === 0) return;
    
    // Group events by skill
    const skillMap = new Map();
    this.timelineData.forEach(event => {
      if (!skillMap.has(event.skill)) {
        skillMap.set(event.skill, []);
      }
      skillMap.get(event.skill).push(event);
    });
    
    // Create nodes for each skill
    let skillIndex = 0;
    skillMap.forEach((events, skill) => {
      events.sort((a, b) => a.year - b.year);
      
      const color = this.getSkillColor(skillIndex);
      const yPosition = (skillIndex % 5) * 1.5 - 3;
      const zPosition = Math.floor(skillIndex / 5) * -2;
      
      events.forEach((event, eventIndex) => {
        const x = ((event.year - this.yearRange.min) / this.yearRange.span) * 
                  this.timelineLength - this.timelineLength / 2;
        
        // Determine status
        const currentYear = new Date().getFullYear();
        const yearsSinceEvent = currentYear - event.year;
        let status;
        if (yearsSinceEvent <= 2) status = 'growth'; // Recent
        else if (yearsSinceEvent <= 4) status = 'stable';
        else status = 'stagnation'; // Old
        
        const node = this.createSkillNode(
          skill, 
          event.year, 
          status, 
          { x, y: yPosition, z: zPosition },
          color
        );
        
        this.skillNodes.push(node);
        this.scene.add(node);
        
        // Connect nodes of same skill
        if (eventIndex > 0) {
          const prevEvent = events[eventIndex - 1];
          const prevX = ((prevEvent.year - this.yearRange.min) / this.yearRange.span) * 
                        this.timelineLength - this.timelineLength / 2;
          
          this.createConnectionLine(
            { x: prevX, y: yPosition, z: zPosition },
            { x, y: yPosition, z: zPosition },
            color
          );
        }
      });
      
      skillIndex++;
    });
  }
  
  createSkillNode(skill, year, status, position, color) {
    const size = status === 'growth' ? 0.4 : (status === 'stable' ? 0.3 : 0.25);
    const geometry = new THREE.SphereGeometry(size, 32, 32);
    
    // Color based on status
    let nodeColor;
    if (status === 'growth') nodeColor = 0x06ffa5; // Green
    else if (status === 'stable') nodeColor = 0xffa500; // Yellow/Orange
    else nodeColor = 0xff006e; // Red
    
    const material = new THREE.MeshStandardMaterial({
      color: nodeColor,
      emissive: nodeColor,
      emissiveIntensity: 0.5,
      metalness: 0.5,
      roughness: 0.3
    });
    
    const node = new THREE.Mesh(geometry, material);
    node.position.set(position.x, position.y, position.z);
    
    // Add glow
    const glowGeometry = new THREE.SphereGeometry(size * 1.3, 32, 32);
    const glowMaterial = new THREE.MeshBasicMaterial({
      color: nodeColor,
      transparent: true,
      opacity: 0.3,
      side: THREE.BackSide
    });
    const glow = new THREE.Mesh(glowGeometry, glowMaterial);
    node.add(glow);
    
    // Store metadata
    node.userData = {
      skill,
      year,
      status,
      baseSize: size,
      isHovered: false,
      pulseOffset: Math.random() * Math.PI * 2
    };
    
    return node;
  }
  
  createConnectionLine(start, end, color) {
    const points = [
      new THREE.Vector3(start.x, start.y, start.z),
      new THREE.Vector3(end.x, end.y, end.z)
    ];
    
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
      color: color,
      transparent: true,
      opacity: 0.4
    });
    
    const line = new THREE.Line(geometry, material);
    this.scene.add(line);
  }
  
  createTextSprite(text, x, y, z, scale = 0.5) {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 128;
    
    context.fillStyle = 'rgba(255, 255, 255, 0.9)';
    context.font = 'Bold 48px Arial';
    context.textAlign = 'center';
    context.fillText(text, 128, 64);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ 
      map: texture,
      transparent: true
    });
    
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.scale.set(scale * 2, scale, 1);
    sprite.position.set(x, y, z);
    
    this.scene.add(sprite);
  }
  
  getSkillColor(index) {
    const colors = [
      0x00d4ff, // Cyan
      0x7b2cbf, // Purple
      0xff006e, // Pink
      0x06ffa5, // Green
      0xffa500, // Orange
      0x4cc9f0, // Light blue
      0xf72585  // Magenta
    ];
    return colors[index % colors.length];
  }
  
  setupEventListeners() {
    this.container.addEventListener('mousedown', (e) => this.onMouseDown(e));
    this.container.addEventListener('mousemove', (e) => this.onMouseMove(e));
    this.container.addEventListener('mouseup', () => this.onMouseUp());
    this.container.addEventListener('wheel', (e) => this.onWheel(e));
    window.addEventListener('resize', () => this.onResize());
  }
  
  onMouseDown(event) {
    this.isDragging = true;
    this.previousMousePosition = { x: event.clientX, y: event.clientY };
    this.container.style.cursor = 'grabbing';
  }
  
  onMouseMove(event) {
    const rect = this.container.getBoundingClientRect();
    this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
    
    if (this.isDragging) {
      const deltaX = event.clientX - this.previousMousePosition.x;
      const deltaY = event.clientY - this.previousMousePosition.y;
      
      // Rotate scene
      this.scene.rotation.y += deltaX * 0.01;
      this.scene.rotation.x += deltaY * 0.01;
      
      // Limit rotation
      this.scene.rotation.x = Math.max(-Math.PI / 4, Math.min(Math.PI / 4, this.scene.rotation.x));
    } else {
      // Hover detection
      this.raycaster.setFromCamera(this.mouse, this.camera);
      const intersects = this.raycaster.intersectObjects(this.skillNodes);
      
      // Reset all nodes
      this.skillNodes.forEach(node => {
        if (node.userData.isHovered) {
          node.scale.set(1, 1, 1);
          node.userData.isHovered = false;
        }
      });
      
      // Highlight hovered node
      if (intersects.length > 0) {
        const hoveredNode = intersects[0].object;
        hoveredNode.scale.set(1.3, 1.3, 1.3);
        hoveredNode.userData.isHovered = true;
        this.container.style.cursor = 'pointer';
        
        // Show tooltip (emit event)
        this.showTooltip(hoveredNode.userData);
      } else {
        this.container.style.cursor = this.isDragging ? 'grabbing' : 'grab';
        this.hideTooltip();
      }
    }
    
    this.previousMousePosition = { x: event.clientX, y: event.clientY };
  }
  
  onMouseUp() {
    this.isDragging = false;
    this.container.style.cursor = 'grab';
  }
  
  onWheel(event) {
    event.preventDefault();
    const delta = event.deltaY * 0.01;
    this.camera.position.z += delta;
    this.camera.position.z = Math.max(5, Math.min(30, this.camera.position.z));
  }
  
  showTooltip(data) {
    const event = new CustomEvent('showTooltip', { detail: data });
    this.container.dispatchEvent(event);
  }
  
  hideTooltip() {
    const event = new CustomEvent('hideTooltip');
    this.container.dispatchEvent(event);
  }
  
  animate() {
    requestAnimationFrame(() => this.animate());
    
    const time = Date.now() * 0.001;
    
    // Animate skill nodes
    this.skillNodes.forEach(node => {
      // Gentle pulse
      const pulse = 1 + Math.sin(time * 2 + node.userData.pulseOffset) * 0.1;
      if (!node.userData.isHovered) {
        node.scale.set(pulse, pulse, pulse);
      }
      
      // Rotation
      node.rotation.y += 0.02;
    });
    
    // Auto-rotate if not dragging
    if (!this.isDragging) {
      this.scene.rotation.y += 0.001;
    }
    
    this.renderer.render(this.scene, this.camera);
  }
  
  onResize() {
    const aspect = this.container.clientWidth / this.container.clientHeight;
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
  }
  
  destroy() {
    this.container.removeEventListener('mousedown', (e) => this.onMouseDown(e));
    this.container.removeEventListener('mousemove', (e) => this.onMouseMove(e));
    this.container.removeEventListener('mouseup', () => this.onMouseUp());
    this.container.removeEventListener('wheel', (e) => this.onWheel(e));
    window.removeEventListener('resize', () => this.onResize());
    
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
    this.renderer.dispose();
  }
}
