import React from 'react';
import { PLAY } from './homeText';

export default function PlayButton() {
  return (
    <a className="play" href={PLAY} target="_blank" rel="noopener noreferrer">
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M5 3.3v17.4c0 .7.8 1.2 1.4.8l14-8.7c.6-.4.6-1.2 0-1.6l-14-8.7C5.8 2.1 5 2.6 5 3.3z" fill="currentColor" /></svg>
      Get it on Google Play
    </a>
  );
}
