/** Soft neon sparks that drift like embers, not solid balls. */
export type ParticleSeed = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  rot: number;
  spin: number;
  length: number;
  thickness: number;
  mix: number;
};

export function createParticleSeeds(count: number, random = Math.random): ParticleSeed[] {
  return Array.from({ length: count }, () => ({
    x: (random() - 0.5) * 20,
    y: (random() - 0.5) * 14,
    z: (random() - 0.5) * 16 - 1,
    vx: (random() - 0.5) * 0.15,
    vy: random() * 0.35 + 0.08,
    vz: (random() - 0.5) * 0.1,
    rot: random() * Math.PI,
    spin: (random() - 0.5) * 1.4,
    length: random() * 0.22 + 0.08,
    thickness: random() * 0.012 + 0.004,
    mix: random(),
  }));
}

export function advanceParticle(seed: ParticleSeed, delta: number, random = Math.random) {
  seed.x += seed.vx * delta;
  seed.y += seed.vy * delta;
  seed.z += seed.vz * delta;
  seed.rot += seed.spin * delta;

  if (seed.y > 7) {
    seed.y = -7;
    seed.x = (random() - 0.5) * 20;
    seed.z = (random() - 0.5) * 16 - 1;
  }
}

export type DustParticle = {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  length: number;
  rot: number;
};

export function createDustBurst(count: number, random = Math.random): DustParticle[] {
  return Array.from({ length: count }, () => {
    const angle = random() * Math.PI * 2;
    const radius = random() * 2.5 + 1.2;
    return {
      x: Math.cos(angle) * radius,
      y: (random() - 0.5) * 2,
      z: Math.sin(angle) * radius - 1,
      vx: -Math.cos(angle) * (random() * 0.9 + 0.35),
      vy: (random() - 0.5) * 0.5,
      vz: -Math.sin(angle) * (random() * 0.9 + 0.35) + 0.5,
      life: 1,
      length: random() * 0.18 + 0.06,
      rot: random() * Math.PI,
    };
  });
}

export function advanceDust(particle: DustParticle, delta: number) {
  particle.x += particle.vx * delta;
  particle.y += particle.vy * delta;
  particle.z += particle.vz * delta;
  particle.life -= delta * 0.9;
  particle.vx *= 0.98;
  particle.vy *= 0.98;
  particle.vz *= 0.98;
  particle.rot += delta * 2;
}
