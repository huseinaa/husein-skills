// Registers every reel-edit animation template. Duration comes from props.duration (seconds).
import React from 'react';
import { Composition, registerRoot } from 'remotion';
import Steps from './Steps';
import ProblemSolution from './ProblemSolution';
import Cards from './Cards';
import Flow from './Flow';
import Merge from './Merge';
import Checklist from './Checklist';
import Sketch from './Sketch';

const ALL: [string, React.FC<any>][] = [['Steps', Steps], ['ProblemSolution', ProblemSolution], ['Cards', Cards], ['Flow', Flow],
  ['Merge', Merge], ['Checklist', Checklist], ['Sketch', Sketch]];
const Root: React.FC = () => (
  <>
    {ALL.map(([id, C]) => (
      <Composition key={id} id={id} component={C} fps={30} width={1080} height={1920} durationInFrames={90} defaultProps={{ duration: 3 } as any}
        calculateMetadata={({ props }: any) => ({ durationInFrames: Math.max(1, Math.round((props.duration || 3) * 30)) })} />
    ))}
  </>
);
registerRoot(Root);
