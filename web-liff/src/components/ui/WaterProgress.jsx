import React from 'react';
import { getWaterProgress } from '@/utils/actionData';

export default function WaterProgress({ waterMl=0, goalMl=2000 }) {
  const { pct } = getWaterProgress(waterMl, goalMl);
  
  return (
    <div className="wp-shell">
      <div className="wp-bar">
        <div className="wp-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
