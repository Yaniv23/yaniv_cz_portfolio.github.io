// script.js
// Animated background network inspired by FPGA/VLSI circuits

(function () {
  const canvas = document.getElementById('background');
  const ctx = canvas.getContext('2d');
  let width, height;

  // Node and edge definitions
  const nodes = [];
  const edges = [];
  const pulses = [];

  // Configuration
  const NUM_NODES = 40;
  const MAX_CONNECTIONS = 3;
  const PULSE_SPEED = 0.005; // speed factor for pulses

  // Resize canvas to fill the screen
  function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }

  window.addEventListener('resize', resize);
  resize();

  // Create nodes at random positions
  function createNodes() {
    nodes.length = 0;
    for (let i = 0; i < NUM_NODES; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
      });
    }
  }

  // Compute edges connecting each node to its nearest neighbours
  function createEdges() {
    edges.length = 0;
    for (let i = 0; i < nodes.length; i++) {
      // Compute distances to other nodes
      const distances = nodes.map((node, j) => {
        if (i === j) return Infinity;
        const dx = nodes[i].x - node.x;
        const dy = nodes[i].y - node.y;
        return { index: j, dist: dx * dx + dy * dy };
      });
      // Sort by distance and pick nearest neighbours
      distances.sort((a, b) => a.dist - b.dist);
      for (let k = 0; k < MAX_CONNECTIONS; k++) {
        const targetIndex = distances[k].index;
        // Avoid duplicate edges
        const existing = edges.find(
          (e) =>
            (e.from === i && e.to === targetIndex) ||
            (e.from === targetIndex && e.to === i)
        );
        if (!existing) {
          edges.push({ from: i, to: targetIndex });
        }
      }
    }
  }

  // Create pulses that travel along edges
  function createPulses() {
    pulses.length = 0;
    for (let i = 0; i < edges.length; i++) {
      // each edge may have one or two pulses at random offsets
      const numPulses = Math.random() > 0.5 ? 2 : 1;
      for (let p = 0; p < numPulses; p++) {
        pulses.push({
          edgeIndex: i,
          progress: Math.random(), // random starting offset
          direction: Math.random() > 0.5 ? 1 : -1, // direction along the edge
          speed: PULSE_SPEED * (0.5 + Math.random()), // vary speed a bit
        });
      }
    }
  }

  // Draw network
  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Draw faint lines for edges
    ctx.strokeStyle = 'rgba(136, 146, 176, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    edges.forEach((edge) => {
      const from = nodes[edge.from];
      const to = nodes[edge.to];
      ctx.moveTo(from.x, from.y);
      ctx.lineTo(to.x, to.y);
    });
    ctx.stroke();

    // Draw pulses as moving lime green circles
    pulses.forEach((pulse) => {
      const edge = edges[pulse.edgeIndex];
      const from = nodes[pulse.direction > 0 ? edge.from : edge.to];
      const to = nodes[pulse.direction > 0 ? edge.to : edge.from];
      const x = from.x + (to.x - from.x) * pulse.progress;
      const y = from.y + (to.y - from.y) * pulse.progress;
      const radius = 3;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#00ff6a';
      ctx.fill();
    });
  }

  // Update pulses positions
  function update() {
    pulses.forEach((pulse) => {
      pulse.progress += pulse.speed * pulse.direction;
      if (pulse.progress > 1 || pulse.progress < 0) {
        // choose a new edge and reset progress
        pulse.edgeIndex = Math.floor(Math.random() * edges.length);
        pulse.direction = Math.random() > 0.5 ? 1 : -1;
        pulse.progress = pulse.direction > 0 ? 0 : 1;
        pulse.speed = PULSE_SPEED * (0.5 + Math.random());
      }
    });
  }

  function animate() {
    update();
    draw();
    requestAnimationFrame(animate);
  }

  // Initialize everything
  function init() {
    createNodes();
    createEdges();
    createPulses();
    animate();
  }

  init();
})();