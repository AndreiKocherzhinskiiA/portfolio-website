import {
  ACESFilmicToneMapping, BoxGeometry, BufferGeometry, CanvasTexture, Color,
  CylinderGeometry, DirectionalLight, DoubleSide, Float32BufferAttribute, Group,
  HemisphereLight, InstancedMesh, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, Object3D, PerspectiveCamera, PlaneGeometry,
  PointLight, Scene, SphereGeometry, SRGBColorSpace, Vector3, WebGLRenderer,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

type Position = [number, number];
const radians = Math.PI / 2;
const routes: Position[][] = [
  [[.99, .27], [1.36, .27], [1.71, .62], [1.71, 1.12], [2.11, 1.52], [2.11, 2.22], [2.46, 2.57]],
  [[-.30, .99], [-.30, 1.23], [-.68, 1.61], [-1.19, 1.61], [-1.49, 1.91], [-1.49, 2.38], [-1.69, 2.58]],
  [[.31, -.99], [.31, -1.27], [.76, -1.72], [1.34, -1.72], [1.61, -2.00], [1.61, -2.38], [1.89, -2.58]],
];

function metal(color: string, roughness = .38, metalness = .56) {
  return new MeshStandardMaterial({ color, roughness, metalness });
}

function box(parent: Group, size: [number, number, number], position: [number, number, number], material: MeshStandardMaterial, radius = 0) {
  const geometry = radius
    ? new RoundedBoxGeometry(...size, 2, radius)
    : new BoxGeometry(...size);
  const mesh = new Mesh(geometry, material);
  mesh.position.set(...position);
  parent.add(mesh);
  return mesh;
}

function repeatGeometry(parent: Group, geometry: BufferGeometry, material: MeshStandardMaterial, positions: Vector3[], angles?: number[]) {
  const mesh = new InstancedMesh(geometry, material, positions.length);
  const template = new Object3D();
  positions.forEach((position, index) => {
    template.position.copy(position);
    template.rotation.y = angles?.[index] ?? 0;
    template.updateMatrix();
    mesh.setMatrixAt(index, template.matrix);
  });
  parent.add(mesh);
}

function traceGeometry(paths: Position[][], y: number, width: number) {
  const positions: number[] = [];
  for (const path of paths) {
    for (let index = 1; index < path.length; index++) {
      const [x, z] = path[index - 1];
      const [nx, nz] = path[index];
      const distance = Math.hypot(nx - x, nz - z);
      const dx = (nz - z) * width / (2 * distance);
      const dz = (x - nx) * width / (2 * distance);
      positions.push(x-dx,y,z-dz, nx+dx,y,nz+dz, x+dx,y,z+dz, x-dx,y,z-dz, nx-dx,y,nz-dz, nx+dx,y,nz+dz);
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.computeVertexNormals();
  return geometry;
}

function chipTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 512;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createLinearGradient(20, 10, 500, 510);
  gradient.addColorStop(0, '#efa172');
  gradient.addColorStop(.48, '#bc673f');
  gradient.addColorStop(.58, '#d98c61');
  gradient.addColorStop(1, '#834c36');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 512);
  for (let y = 0; y < 512; y++) {
    ctx.fillStyle = y % 9 < 3 ? '#160c0724' : '#fff1d516';
    ctx.fillRect(0, y, 512, 1);
  }
  ctx.strokeStyle = '#552b1f';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 28, 456, 456);
  ctx.strokeStyle = '#ffd8afad';
  ctx.strokeRect(32, 32, 448, 448);
  ctx.fillStyle = '#231710';
  ctx.fillRect(56, 56, 13, 13);
  ctx.font = 'bold 200px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('AK', 256, 300);
  ctx.font = '23px monospace';
  ctx.fillText('SIGNAL PROCESSOR', 256, 365);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

function shadowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const context = canvas.getContext('2d')!;
  const gradient = context.createRadialGradient(64,64,10,64,64,64);
  gradient.addColorStop(0, 'rgba(0,0,0,.64)');
  gradient.addColorStop(.58, 'rgba(0,0,0,.34)');
  gradient.addColorStop(1, 'rgba(0,0,0,0)');
  context.fillStyle = gradient;
  context.fillRect(0,0,128,128);
  return new CanvasTexture(canvas);
}

function createModel(routeColors: string[]) {
  const rig = new Group();
  const base = new Group();
  const middle = new Group();
  const surface = new Group();
  const core = new Group();
  rig.add(base, middle, surface, core);

  const aluminum = metal('#596861', .44);
  const brass = metal('#c08559', .42, .48);
  const copper = metal('#d18b63', .40, .38);
  const ceramic = metal('#30463f', .57, .18);
  const silicon = metal('#192420', .46, .3);
  const mask = metal('#284941', .55, .24);
  const inlay = metal('#486e60', .59, .1);

  box(base, [5.82,.24,5.82], [0,0,0], silicon, .12);
  box(base, [5.77,.055,5.77], [0,.123,0], aluminum, .024);
  box(base, [5.61,.055,5.61], [0,-.12,0], aluminum, .024);
  box(middle, [5.57,.15,5.57], [0,0,0], ceramic, .07);
  box(middle, [5.55,.032,5.55], [0,.076,0], brass, .014);
  box(middle, [5.44,.038,5.44], [0,.104,0], mask, .016);
  box(surface, [5.48,.15,5.48], [0,0,0], aluminum, .055);
  box(surface, [5.47,.033,5.47], [0,.081,0], brass, .014);
  box(surface, [5.41,.06,5.41], [0,.12,0], mask, .024);
  box(surface, [2.04,.068,2.04], [0,.168,0], brass, .02);
  box(surface, [1.94,.075,1.94], [0,.185,0], silicon, .028);
  box(core, [1.82,.19,1.82], [0,.31,0], ceramic, .044);
  box(core, [1.61,.12,1.61], [0,.433,0], copper, .035);

  const label = new Mesh(new PlaneGeometry(1.53,1.53), new MeshBasicMaterial({map: chipTexture()}));
  label.rotation.x = -radians;
  label.position.y = .495;
  core.add(label);

  const pins: Vector3[] = [];
  const angles: number[] = [];
  const tracks: Position[][] = [];
  const marks: Position[][] = [];
  const ends: Vector3[] = [];
  for (let side = 0; side < 4; side++) {
    const angle = side * radians;
    const rotate = (x: number, z: number): Position =>
      [x * Math.cos(angle) + z * Math.sin(angle), -x * Math.sin(angle) + z * Math.cos(angle)];
    for (let index = 0; index < 16; index++) {
      const z = (index - 7.5) * .112;
      const [px, pz] = rotate(1.063,z);
      pins.push(new Vector3(px,.183,pz));
      angles.push(angle);
      const fan = (index - 7.5) * .089;
      const elbow = 1.48 + Math.abs(index - 7.5) * .041;
      const reach = 2.10 + ((index * 7) % 9) * .056;
      const path = [rotate(1.11,z), rotate(elbow,z), rotate(elbow + Math.abs(fan),z+fan), rotate(reach,z+fan)];
      tracks.push(path);
      const [x,endZ] = path[path.length-1];
      ends.push(new Vector3(x,.151,endZ));
    }
    for (let index=0; index<19; index++) {
      const x = 2.63;
      const z = (index-9)*.243;
      marks.push([rotate(x,z),rotate(x-.075,z)]);
    }
    marks.push([rotate(2.55,-2.53),rotate(2.55,-1.58)]);
    marks.push([rotate(2.55,1.58),rotate(2.55,2.54)]);
  }

  repeatGeometry(surface, new BoxGeometry(.20,.034,.060), copper, pins, angles);
  repeatGeometry(surface, new CylinderGeometry(.040,.040,.013,10), brass, ends);
  surface.add(new Mesh(traceGeometry(tracks,.153,.021), brass));
  surface.add(new Mesh(traceGeometry(marks,.155,.012), inlay));

  const mounts = [-2.34,2.34].flatMap(x => [-2.34,2.34].map(z => new Vector3(x,.19,z)));
  repeatGeometry(surface, new CylinderGeometry(.14,.14,.070,24), aluminum, mounts);
  repeatGeometry(surface, new CylinderGeometry(.076,.076,.077,18), silicon, mounts);
  repeatGeometry(middle, new CylinderGeometry(.13,.13,.31,16), brass, mounts.map(p => p.clone().setY(.025)));

  const components: Vector3[] = [];
  const contacts: Vector3[] = [];
  for (const x of [-1.82,1.82]) {
    for (const z of [-1.87,1.87]) {
      box(surface,[.47,.145,.33],[x,.22,z],silicon,.025);
      box(surface,[.41,.018,.23],[x,.296,z],aluminum,.007);
      for (let step = 0; step < 5; step++) {
        const xPos = x + (step-2)*.08;
        contacts.push(new Vector3(xPos,.173,z-.19),new Vector3(xPos,.173,z+.19));
        components.push(new Vector3(xPos,.173,z+.32),new Vector3(xPos,.173,z-.32));
      }
    }
  }
  repeatGeometry(surface,new BoxGeometry(.037,.038,.083),copper,contacts);
  repeatGeometry(surface,new BoxGeometry(.044,.043,.115),ceramic,components);
  const edgeContacts = [-1,1].flatMap(side => Array.from({ length: 17 }, (_, index) =>
    new Vector3((index-8)*.21, .05, side * 2.79)));
  repeatGeometry(middle,new BoxGeometry(.10,.09,.085),brass,edgeContacts);

  const signals = routes.map((route, index) => {
    // Make both faces visible as the board tilts past the camera.
    const material = new MeshBasicMaterial({color: routeColors[index], transparent: true, side: DoubleSide, depthWrite: false});
    const bright = new Mesh(traceGeometry([route],.170,.036),material);
    const halo = new Mesh(traceGeometry([route],.165,.115),material.clone());
    surface.add(halo,bright);
    const points = route.map(([x,z]) => new Vector3(x,.204,z));
    const distances = points.slice(1).map((point, i) => point.distanceTo(points[i]));
    const length = distances.reduce((sum,value) => sum + value, 0);
    return { material, halo, points, distances, length };
  });
  const light = new PointLight(routeColors[0],4,2.9);
  light.position.set(.3,.63,.9);
  surface.add(light);
  const spark = new Mesh(new SphereGeometry(.063,12,8),new MeshBasicMaterial({color:'#ffedc9'}));
  surface.add(spark);
  return { rig, base, middle, surface, core, signals, spark, light };
}

interface Frame {
  time: number;
  entrance: number;
  scroll: number;
  exploded: number;
  pointerX: number;
  pointerY: number;
  route: number;
  weights: number[];
  burst: number;
  lean: number;
}

export function createCircuit(canvas: HTMLCanvasElement, context: WebGL2RenderingContext, routeColors: string[]) {
  const renderer = new WebGLRenderer({canvas, context, alpha: true});
  renderer.setClearColor(0,0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.17;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.1));
  const scene = new Scene();
  const camera = new PerspectiveCamera(32,1,.1,70);
  const model = createModel(routeColors);
  scene.add(model.rig);

  const key = new DirectionalLight('#ffdaba', 3.9);
  key.position.set(-5,8,4);
  const rim = new DirectionalLight('#9de7dc',2.65);
  rim.position.set(3,6,-4);
  const fill = new DirectionalLight('#ffaf79',.95);
  fill.position.set(2,1,8);
  scene.add(key,rim,fill,new HemisphereLight('#e7fdf8','#22332e',2.4));
  const shadow = new Mesh(new PlaneGeometry(10.2,10.2),new MeshBasicMaterial({
    map: shadowTexture(), transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -radians;
  shadow.position.y = -1.52;
  scene.add(shadow);

  let aspect = 1;
  let cameraDistance = 15;
  const aim = new Vector3();
  const orbit = new Vector3(7.2,7.7,10.6).normalize();
  const lightColor = new Color();
  const colors = routeColors.map(color => new Color(color));
  function resize(width: number, height: number) {
    aspect = width / height;
    camera.aspect = aspect;
    cameraDistance = aspect < 1.16 ? 15.5 / Math.min(aspect,1.05) : 14.5;
    renderer.setSize(width,height,false);
    camera.updateProjectionMatrix();
  }

  function draw(frame: Frame) {
    const { time, entrance, scroll, exploded, pointerX, pointerY, route, weights, burst, lean } = frame;
    const bob = Math.sin(time * 1.05);
    const opening = Math.max(scroll, exploded);
    const spread = .32 + 1.6 * opening + .35 * burst + (1-entrance) * .58;
    model.rig.position.y = .42 + bob*.085 - (1-entrance)*.28;
    model.rig.rotation.set(-.05 + pointerY *.095 - opening*.14, lean + pointerX*.19 + bob*.088 - opening*.32, -.035 + pointerX*.062 + opening*.085);
    model.base.position.y = -.42 - spread*.57;
    model.middle.position.y = -.16 - spread*.22;
    model.surface.position.y = .095 + spread*.055;
    model.core.position.y = model.surface.position.y + spread*.62;
    model.core.rotation.y = .29 * opening;
    model.middle.rotation.y = -.065 * opening;
    shadow.material.opacity = 1 - opening*.43;

    model.signals.forEach(({material,halo},index) => {
      material.opacity = .14 + .83 * weights[index];
      halo.material.opacity = .02 + .18 * weights[index];
    });
    lightColor.setRGB(0,0,0);
    colors.forEach((color,index) => {
      lightColor.r += color.r * weights[index];
      lightColor.g += color.g * weights[index];
      lightColor.b += color.b * weights[index];
    });
    model.light.color.copy(lightColor);
    model.light.intensity = 5 + 1.4 * bob + 4 * burst;
    const signal = model.signals[route];
    const phase = (time * .46) % 1;
    let distance = signal.length * phase;
    for (let index=0; index<signal.distances.length; index++) {
      const span = signal.distances[index];
      if (distance <= span) {
        model.spark.position.lerpVectors(signal.points[index],signal.points[index+1],distance/span);
        break;
      }
      distance -= span;
    }
    model.spark.scale.setScalar(.75 + .45 * Math.sin(phase*Math.PI));
    camera.position.copy(orbit).multiplyScalar(cameraDistance - .50 + opening*.16 + (1-entrance)*2.1);
    aim.set(0, opening*.14,0);
    camera.lookAt(aim);
    renderer.render(scene,camera);
  }

  function dispose() {
    scene.traverse(object => {
      if (!(object instanceof Mesh)) return;
      object.geometry.dispose();
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      materials.forEach(material => {
        if ('map' in material) material.map?.dispose();
        material.dispose();
      });
    });
    renderer.dispose();
  }
  return { resize, draw, dispose };
}

