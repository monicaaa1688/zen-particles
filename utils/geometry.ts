import * as THREE from 'three';
import { ShapeType } from '../types';

const COUNT = 6000;

// Helper to get random point in sphere
const randomInSphere = () => {
  const theta = Math.random() * Math.PI * 2;
  const phi = Math.acos((Math.random() * 2) - 1);
  const r = Math.pow(Math.random(), 1/3); // Uniform distribution
  return new THREE.Vector3(
    r * Math.sin(phi) * Math.cos(theta),
    r * Math.sin(phi) * Math.sin(theta),
    r * Math.cos(phi)
  );
};

export const generateGeometry = (type: ShapeType): Float32Array => {
  const positions = new Float32Array(COUNT * 3);
  const tempVec = new THREE.Vector3();

  for (let i = 0; i < COUNT; i++) {
    let x = 0, y = 0, z = 0;

    switch (type) {
      case ShapeType.HEART: {
        // Heart formula
        const t = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.random()); // Spread slightly inside
        // 3D Heart approximation
        // Based on: (x^2+9/4y^2+z^2-1)^3 - x^2z^3 - 9/80y^2z^3 = 0 is hard to sample parametrically.
        // We use a simpler parametric version and add volume.
        const phi = Math.random() * Math.PI * 2;
        const theta = Math.random() * Math.PI;
        
        // Base 2D heart shape
        const hx = 16 * Math.pow(Math.sin(t), 3);
        const hy = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        
        // Extrude with noise
        x = hx * 0.15;
        y = hy * 0.15;
        z = (Math.random() - 0.5) * 2; 
        
        // Pull z in towards edges
        z *= (1 - Math.abs(t - Math.PI) / Math.PI) * 1.5;
        break;
      }

      case ShapeType.FLOWER: {
        // Parametric rose / phyllotaxis
        const theta = Math.random() * Math.PI * 2;
        const u = Math.random();
        
        // Rose curve r = cos(k * theta)
        const k = 4;
        const r2D = Math.cos(k * theta) + 1.5; // Offset to keep it fuller
        
        const phi = Math.random() * Math.PI;
        
        // 3D Flower-like shape (Spherical coord modification)
        const rad = 2 * Math.sqrt(u);
        
        x = rad * Math.cos(theta) * Math.sin(phi) * r2D * 0.5;
        y = rad * Math.sin(theta) * Math.sin(phi) * r2D * 0.5;
        z = rad * Math.cos(phi) * 0.5;
        break;
      }

      case ShapeType.SATURN: {
        const isRing = Math.random() > 0.4; // 60% ring, 40% planet
        if (isRing) {
          const angle = Math.random() * Math.PI * 2;
          const radius = 2.2 + Math.random() * 1.5;
          x = Math.cos(angle) * radius;
          z = Math.sin(angle) * radius;
          y = (Math.random() - 0.5) * 0.1; // Thin disk
        } else {
          const v = randomInSphere();
          x = v.x * 1.2;
          y = v.y * 1.2;
          z = v.z * 1.2;
        }
        
        // Tilt the planet
        const tilt = Math.PI / 6;
        const ry = y * Math.cos(tilt) - z * Math.sin(tilt);
        const rz = y * Math.sin(tilt) + z * Math.cos(tilt);
        y = ry;
        z = rz;
        break;
      }

      case ShapeType.BUDDHA: {
         // Constructing a "Meditating Figure" using primitives
         // Head (sphere), Body (Ellipsoid), Legs (Torus segment approx)
         const seed = Math.random();
         
         if (seed < 0.15) {
            // Head
            const v = randomInSphere();
            x = v.x * 0.6;
            y = v.y * 0.6 + 1.8;
            z = v.z * 0.6;
         } else if (seed < 0.6) {
            // Torso
            const v = randomInSphere();
            x = v.x * 1.0;
            y = v.y * 1.2 + 0.2;
            z = v.z * 0.8;
         } else {
            // Base/Legs (Flattened sphere/disk)
            const angle = Math.random() * Math.PI * 2;
            const rad = Math.random() * 1.8;
            x = Math.cos(angle) * rad;
            z = Math.sin(angle) * rad;
            y = (Math.random() * 1.0) - 1.2;
            
            // Curve legs inward slightly for "lotus" feel
            y += Math.cos(rad * 1.5) * 0.5;
         }
         break;
      }

      case ShapeType.FIREWORKS: {
        // Explosion snapshot
        const v = randomInSphere();
        // Concentrate points on outer shell for "burst" look
        const r = 2 + Math.random() * 1.5; 
        x = v.x * r;
        y = v.y * r;
        z = v.z * r;
        break;
      }

      default: // SPHERE
        const v = randomInSphere();
        x = v.x * 2;
        y = v.y * 2;
        z = v.z * 2;
        break;
    }

    // Add some random noise for "organic" feel
    x += (Math.random() - 0.5) * 0.05;
    y += (Math.random() - 0.5) * 0.05;
    z += (Math.random() - 0.5) * 0.05;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;
  }

  return positions;
};
