import React, { useEffect, useRef } from 'react';
import { useData } from '../context/DataContext';

const AdSlot = ({ slotName }) => {
  const { ads } = useData();
  const adRef = useRef(null);

  const adConfig = ads[slotName];

  useEffect(() => {
    if (adConfig?.active && adConfig?.code && adRef.current) {
      // Create a fragment and execute scripts if they are in the ad code
      const fragment = document.createRange().createContextualFragment(adConfig.code);
      adRef.current.innerHTML = '';
      adRef.current.appendChild(fragment);
    }
  }, [adConfig]);

  if (!adConfig?.active) return null;

  return (
    <div className={`ad-slot ad-${slotName}`} ref={adRef}>
      {/* Fallback styling for testing if code is not a real script */}
      {!adConfig.code && <div style={{ background: '#222', color: '#666', padding: '20px', textAlign: 'center', border: '1px dashed #444' }}>Ad Slot: {slotName}</div>}
    </div>
  );
};

export default AdSlot;
