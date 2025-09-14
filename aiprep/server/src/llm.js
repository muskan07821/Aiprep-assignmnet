export async function generateQA(question) {
  const q = question.toLowerCase();

  if (q.includes("newton") && q.includes("first")) {
    return {
      text: "Newton’s First Law: an object stays at rest or in uniform straight-line motion unless acted on by an external force.",
      visualization: {
        id: "vis_newton1",
        duration: 4000,
        fps: 30,
        layers: [
          {
            id: "ball1",
            type: "circle",
            props: { x: 80, y: 200, r: 18, fill: "#3498db" },
            animations: [{ property: "x", from: 80, to: 420, start: 0, end: 3200 }]
          },
          {
            id: "arrow1",
            type: "arrow",
            props: { x: 70, y: 200, dx: 30, dy: 0, color: "#e74c3c" },
            animations: []
          }
        ]
      }
    };
  }

  if (q.includes("photosynthesis")) {
    return {
      text: "Photosynthesis converts light, water, and CO₂ into glucose and oxygen inside chloroplasts.",
      visualization: {
        id: "vis_photo",
        duration: 5000,
        fps: 30,
        layers: [
          { id: "sun", type: "circle", props: { x: 80, y: 80, r: 25, fill: "#f1c40f" }, animations: [] },
          { id: "leaf", type: "rect", props: { x: 220, y: 160, w: 160, h: 80, fill: "#2ecc71" }, animations: [] },
          { id: "ph1", type: "circle", props: { x: 100, y: 100, r: 6, fill: "#f39c12" },
            animations: [{ property: "x", from: 100, to: 260, start: 0, end: 3000 }] },
          { id: "ph2", type: "circle", props: { x: 120, y: 120, r: 6, fill: "#f39c12" },
            animations: [{ property: "x", from: 120, to: 280, start: 500, end: 3500 }] }
        ]
      }
    };
  }

  if (q.includes("solar system")) {
    return {
      text: "The Sun sits at the center; planets orbit due to gravity along near-elliptical paths.",
      visualization: {
        id: "vis_solar",
        duration: 6000,
        fps: 30,
        layers: [
          { id: "sun", type: "circle", props: { x: 300, y: 230, r: 36, fill: "#f39c12" }, animations: [] },
          { id: "earth", type: "circle", props: { x: 200, y: 230, r: 12, fill: "#3498db" },
            animations: [{ property: "orbit", centerX: 300, centerY: 230, radius: 90, duration: 6000 }] },
          { id: "mars", type: "circle", props: { x: 180, y: 230, r: 9, fill: "#e67e22" },
            animations: [{ property: "orbit", centerX: 300, centerY: 230, radius: 120, duration: 8000 }] }
        ]
      }
    };
  }

  return {
    text: "Here’s a clear explanation of your topic. The visualization highlights the core idea over time.",
    visualization: {
      id: "vis_generic",
      duration: 4000,
      fps: 30,
      layers: [
        { id: "box", type: "rect", props: { x: 120, y: 140, w: 160, h: 100, fill: "#9b59b6" }, animations: [] }
      ]
    }
  };
}