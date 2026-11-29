import { gsap } from 'gsap';
import Lenis from 'lenis';
import type { createCircuit } from './circuit';

const routeAngles = [-.14, .49, -.76];

export function onPage() {
  const root = document.querySelector<HTMLElement>('[data-board]');
  if (!root) return;
  const board = root;

  const picker = board.querySelector<HTMLElement>('.route-picker')!;
  const view = board.querySelector<HTMLElement>('.board-view')!;
  const toggle = board.querySelector<HTMLButtonElement>('[data-motion-toggle]')!;
  const explode = board.querySelector<HTMLButtonElement>('[data-explode]')!;
  const buttons = Array.from(board.querySelectorAll<HTMLButtonElement>('[data-route]'));
  const frames = Array.from(board.querySelectorAll<HTMLImageElement>('[data-trace]'));
  const links = Array.from(board.querySelectorAll<HTMLAnchorElement>('[data-route-link]'));
  const guides = Array.from(board.querySelectorAll<SVGPathElement>('[data-guide]'));
  const canvas = board.querySelector('canvas')!;
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(pointer: fine)');

  let active = 0;
  let visible = false;
  let paused = false;
  let busy = false;
  let unavailable = false;
  let exploded = false;
  let contextLost = false;
  let animationTime = 0;
  let lastDraw = -Infinity;
  let exitDistance = 480;
  let lenis: Lenis | undefined;
  let scene: ReturnType<typeof createCircuit> | undefined;
  let routeTween: gsap.core.Tween | undefined;
  let shotTween: gsap.core.Timeline | undefined;
  let openingTween: gsap.core.Tween | undefined;
  let motion: gsap.Context | undefined;
  let artObserver: IntersectionObserver | undefined;
  const pointer = { x: 0, y: 0 };
  const weight = { ai: 1, ios: 0, systems: 0 };
  const weights = [1, 0, 0];
  const frame = { time: 0, entrance: 1, scroll: 0, exploded: 0, pointerX: 0, pointerY: 0, route: 0, weights, burst: 0, lean: routeAngles[0] };

  function showScene(show: boolean) {
    board.classList.toggle('is-3d', show);
    toggle.hidden = explode.hidden = !show;
  }

  function stopTweens() {
    routeTween?.kill();
    shotTween?.kill();
    openingTween?.kill();
  }

  function select(index: number, force = false) {
    if (index === active && !force) return;
    active = index;
    frame.route = index;
    board.style.setProperty('--signal', frames[index].dataset.color!);
    board.dataset.activeRoute = String(index);
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
    links.forEach((link, i) => { link.hidden = i !== index; });
    frames.forEach((image, i) => image.classList.toggle('is-active', i === index));
    routeTween?.kill();
    shotTween?.kill();
    const target = { ai: Number(index === 0), ios: Number(index === 1), systems: Number(index === 2) };
    if (!scene || contextLost || paused || preference.matches) {
      Object.assign(weight, target);
      frame.lean = routeAngles[index];
      frame.burst = 0;
      if (!contextLost) render();
      return;
    }
    routeTween = gsap.to(weight, { ...target, duration: .55, ease: 'power3.out' });
    shotTween = gsap.timeline()
      .to(frame, { lean: routeAngles[index], duration: 1, ease: 'power3.inOut' }, 0)
      .to(frame, { burst: 1, duration: .28, ease: 'power2.out' }, 0)
      .to(frame, { burst: 0, duration: .75, ease: 'power3.out' }, .28);
  }

  function render() {
    weights[0] = weight.ai;
    weights[1] = weight.ios;
    weights[2] = weight.systems;
    scene?.draw(frame);
  }

  const resize = new ResizeObserver(([entry]) => {
    if (!scene || contextLost) return;
    const { width, height } = entry.contentRect;
    if (width < 1 || height < 1) return;
    scene.resize(Math.round(width), Math.round(height));
    exitDistance = Math.max(230, Math.min(height * .85, 560));
    render();
  });

  async function loadCircuit() {
    if (busy || unavailable || scene || preference.matches || !visible || !('WebGL2RenderingContext' in window)) return;
    busy = true;
    try {
      const context = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
      if (!context) {
        unavailable = true;
        return;
      }
      const { createCircuit } = await import('./circuit');
      if (preference.matches || !visible) return;
      scene = createCircuit(canvas, context, frames.map(image => image.dataset.color!));
      const width = view.clientWidth;
      const height = view.clientHeight;
      scene.resize(width, height);
      exitDistance = Math.max(230, Math.min(height * .85, 560));
      render();
      resize.observe(view);
      showScene(true);
    } catch {
      scene?.dispose();
      scene = undefined;
      unavailable = true;
    } finally {
      busy = false;
    }
  }

  function tick(time: number, delta: number) {
    lenis?.raf(time * 1000);
    if (!scene || paused || !visible || document.hidden || contextLost) return;

    const seconds = Math.min(delta / 1000, .04);
    animationTime += seconds;
    const easing = 1 - Math.exp(-seconds * 7);
    frame.time = animationTime;
    frame.entrance = Math.min(1, frame.entrance + seconds * 1.8);
    frame.pointerX += (pointer.x - frame.pointerX) * easing;
    frame.pointerY += (pointer.y - frame.pointerY) * easing;
    const exit = Math.min(1, Math.max(0, window.scrollY / exitDistance));
    frame.scroll += (exit - frame.scroll) * easing;
    // A 30 Hz scene budget leaves the browser time to composite scrolling and text.
    if (time - lastDraw < 1 / 30 - .0015) return;
    lastDraw = time;
    for (let index = 0; index < guides.length; index++) {
      const guide = guides[index];
      const selected = index === active;
      guide.style.opacity = selected ? String(.50 + .14 * Math.sin(animationTime * 2)) : '0';
      if (selected) guide.style.strokeDashoffset = String(-animationTime * .21);
    }
    render();
  }

  function configureMotion() {
    lenis?.destroy();
    lenis = undefined;
    gsap.ticker.remove(tick);
    artObserver?.disconnect();
    motion?.revert();
    if (preference.matches) {
      stopTweens();
      resize.disconnect();
      scene?.dispose();
      scene = undefined;
      showScene(false);
      select(active, true);
      return;
    }

    if (fine.matches) lenis = new Lenis({ anchors: false, autoRaf: false });
    gsap.ticker.add(tick);
    frame.entrance = .12;
    motion = gsap.context(() => {
      if (window.scrollY < 32) {
        gsap.from('[data-intro-line]', {
          yPercent: 102,
          duration: .78,
          stagger: .065,
          ease: 'power4.out',
          clearProps: 'transform',
        });
      }
    });
    const art = Array.from(document.querySelectorAll<HTMLElement>('.project-grid .project-art'));
    artObserver = new IntersectionObserver((entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        artObserver?.unobserve(target);
        const image = target.querySelector('img');
        const sweep = target.querySelector('.art-sweep');
        if (!image || !sweep) return;
        motion?.add(() => {
          gsap.fromTo(sweep, { xPercent: 0, autoAlpha: 1 }, {
            xPercent: 106,
            duration: .62,
            ease: 'power3.out',
            clearProps: 'opacity,visibility,transform',
          });
          gsap.from(image, { xPercent: -5, duration: .8, ease: 'power3.out', clearProps: 'transform' });
        });
      });
    }, { threshold: .18 });
    art.forEach(element => artObserver!.observe(element));
    void loadCircuit();
  }

  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .15;
    if (visible) void loadCircuit();
  }, { threshold: .15 });
  visibility.observe(view);
  picker.hidden = false;
  buttons.forEach((button, index) => button.addEventListener('click', () => select(index)));
  preference.addEventListener('change', configureMotion);
  view.addEventListener('pointermove', event => {
    if (paused || !fine.matches) return;
    const rect = view.getBoundingClientRect();
    pointer.x = (event.clientX - rect.left) / rect.width * 2 - 1;
    pointer.y = (event.clientY - rect.top) / rect.height * 2 - 1;
  });
  view.addEventListener('pointerleave', () => { pointer.x = pointer.y = 0; });
  toggle.addEventListener('click', () => {
    paused = !paused;
    toggle.textContent = paused ? 'Play' : 'Pause';
    toggle.setAttribute('aria-label', paused ? 'Play motion' : 'Pause motion');
    for (const tween of [routeTween, shotTween, openingTween]) {
      tween?.paused(paused);
    }
  });
  explode.addEventListener('click', () => {
    exploded = !exploded;
    explode.setAttribute('aria-pressed', String(exploded));
    openingTween?.kill();
    if (paused) {
      frame.exploded = Number(exploded);
      render();
      return;
    }
    openingTween = gsap.to(frame, { exploded: Number(exploded), duration: 1.15, ease: 'power3.inOut' });
  });
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    contextLost = true;
    showScene(false);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    contextLost = false;
    if (!scene) return;
    render();
    showScene(true);
  });
  configureMotion();
}
