'use client';

import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import SplitType from 'split-type';

gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin);

/**
 * GSAP scroll scenes, re-created per route:
 *  - hero video parallax + cinematic fade-out of hero copy
 *  - dotted-grid backdrop drift tied to document scroll
 *  - staggered entrance for featured cards / stat counters
 * Everything is skipped under prefers-reduced-motion.
 */
export default function ScrollFx({ pathname }: { pathname: string }) {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    /* hero headline: per-character blur-fade stagger (replaces the CSS
       animation, which stays as the no-JS / reduced-motion fallback).
       If the preloader is covering the page, hold until it reveals. */
    let split: SplitType | null = null;
    let onPreloaderDone: (() => void) | null = null;
    const title = document.querySelector<HTMLElement>('.cine__title');
    if (title) {
      split = new SplitType(title, { types: 'words,chars' });
      title.classList.remove('animate-blur-fade-up');
      title.style.animation = 'none';
      title.style.opacity = '1';
      gsap.set(split.chars, { y: '0.55em', opacity: 0, filter: 'blur(10px)' });
      const playTitle = (delay: number) =>
        gsap.to(split!.chars, {
          y: 0,
          opacity: 1,
          filter: 'blur(0px)',
          duration: 0.85,
          ease: 'power3.out',
          stagger: 0.04,
          delay,
        });
      if (document.documentElement.classList.contains('is-preloading')) {
        onPreloaderDone = () => playTitle(0.1);
        window.addEventListener('preloader:done', onPreloaderDone, { once: true });
      } else {
        playTitle(0.35);
      }
    }

    const ctx = gsap.context(() => {
      /* hero parallax (home only — guarded by element presence) */
      if (document.querySelector('.cine')) {
        gsap.to('.cine__bg, .cine__fx', {
          yPercent: 12,
          ease: 'none',
          scrollTrigger: { trigger: '.cine', start: 'top top', end: 'bottom top', scrub: true },
        });
        gsap.to('.cine__inner', {
          yPercent: -12,
          autoAlpha: 0.1,
          ease: 'none',
          scrollTrigger: { trigger: '.cine', start: '20% top', end: 'bottom top', scrub: true },
        });
      }

      /* "how I work" banner: the pipeline line fills as the section scrolls through */
      if (document.querySelector('.flow')) {
        gsap.fromTo('.flow__fill', { scaleX: 0 }, {
          scaleX: 1, ease: 'none',
          scrollTrigger: { trigger: '.flow', start: 'top 85%', end: 'top 35%', scrub: true },
        });
        gsap.fromTo('.lap__grid', { backgroundPositionY: '0px' }, {
          backgroundPositionY: '120px', ease: 'none',
          scrollTrigger: { trigger: '.lap', start: 'top bottom', end: 'bottom top', scrub: true },
        });
      }

      /* chapter ghost numerals drift as their chapter scrolls through */
      gsap.utils.toArray<HTMLElement>('.chapter__ghost').forEach((ghost) => {
        gsap.fromTo(
          ghost,
          { yPercent: -38, opacity: 0 },
          {
            yPercent: -62,
            opacity: 0.9,
            ease: 'none',
            scrollTrigger: {
              trigger: ghost.parentElement,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      });

      /* dotted-grid backdrop drifts slowly with scroll */
      gsap.to(document.body, {
        '--grid-y': '64px',
        ease: 'none',
        scrollTrigger: { start: 0, end: 'max', scrub: 1.2 },
      });

      /* mono section labels decode from random characters as they enter */
      gsap.utils.toArray<HTMLElement>('.sec-num, .lap__kicker').forEach((el) => {
        const text = el.textContent || '';
        if (!text.trim()) return;
        gsap.to(el, {
          duration: 0.9,
          ease: 'none',
          scrambleText: { text, chars: '01<>/_#', speed: 0.5 },
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
        });
      });

      /* tech marquee: loops continuously, runs faster while scrolling and
         follows the scroll direction */
      const tracks = gsap.utils.toArray<HTMLElement>('.mq__track');
      if (tracks.length) {
        document.querySelector('.mq')?.classList.add('is-live');
        const loop = gsap.to(tracks, { xPercent: -100, duration: 38, ease: 'none', repeat: -1 });
        const speed = { v: 1 };
        ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const dir = self.direction;
            speed.v = dir * (1 + Math.min(Math.abs(self.getVelocity()) / 400, 5));
            loop.timeScale(speed.v);
            gsap.to(speed, { v: dir, duration: 0.8, overwrite: true, onUpdate: () => loop.timeScale(speed.v) });
          },
        });
      }

      /* featured projects: on desktop the block pins and the projects swap
         one at a time; below 981px it stays a plain stacked list */
      const pins = document.querySelector<HTMLElement>('.pins');
      const panels = gsap.utils.toArray<HTMLElement>('.pin');
      if (pins && panels.length > 1) {
        const mm = gsap.matchMedia();
        mm.add('(min-width: 981px) and (min-height: 600px)', () => {
          pins.classList.add('is-pinned');
          const items = gsap.utils.toArray<HTMLElement>('.pins__item');
          gsap.set(panels.slice(1), { yPercent: 104 });
          const tl = gsap.timeline({
            defaults: { ease: 'none', duration: 1 },
            scrollTrigger: {
              trigger: pins,
              start: 'center center',
              end: () => `+=${(panels.length - 1) * window.innerHeight * 0.75}`,
              pin: true,
              scrub: 0.6,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const active = Math.round(self.progress * (panels.length - 1));
                items.forEach((item, i) => item.classList.toggle('is-active', i === active));
              },
            },
          });
          panels.slice(1).forEach((panel, i) => {
            tl.to(panels[i], { scale: 0.94, autoAlpha: 0 }, i).to(panel, { yPercent: 0 }, i);
          });
          return () => {
            pins.classList.remove('is-pinned');
            gsap.set(panels, { clearProps: 'all' });
          };
        });
      }

      /* stat numbers count up when scrolled into view */
      document.querySelectorAll<HTMLElement>('[data-count]').forEach((el) => {
        const target = parseFloat(el.dataset.count || '0');
        const obj = { v: 0 };
        el.textContent = '0'; // SSR markup holds the final value for no-JS

        gsap.to(obj, {
          v: target,
          duration: 1.6,
          ease: 'power2.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onUpdate: () => {
            el.textContent = String(Math.round(obj.v));
          },
        });
      });
    });

    // Re-measure once everything (fonts, images, video poster) has loaded.
    const refresh = () => ScrollTrigger.refresh();
    window.addEventListener('load', refresh);
    return () => {
      window.removeEventListener('load', refresh);
      if (onPreloaderDone) window.removeEventListener('preloader:done', onPreloaderDone);
      split?.revert();
      ctx.revert();
    };
  }, [pathname]);

  return null;
}
