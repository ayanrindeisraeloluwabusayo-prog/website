import React from 'react';
import {Composition} from 'remotion';
import {Teaser, DURATION} from './Teaser';

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="TeaserC" component={Teaser} durationInFrames={DURATION} fps={30} width={1920} height={1080} defaultProps={{look: 'C' as const}} />
    <Composition id="TeaserE" component={Teaser} durationInFrames={DURATION} fps={30} width={1920} height={1080} defaultProps={{look: 'E' as const}} />
  </>
);
