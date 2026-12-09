// src/components/PlatformSelector.jsx
import React from 'react';
import "../css/PlatformSelector.css";

const platformsList = [
  { name: 'Instagram', key: 'instagram' },
  { name: 'TikTok', key: 'tiktok' },
  { name: 'X', key: 'twitter', beta: true },
  { name: 'YouTube', key: 'youtube', disabled: true },
];

const PlatformSelector = ({ platforms, setPlatforms }) => {
  const toggle = (platform) => {
    if (platform.disabled) return;
    if (platforms.includes(platform.key)) {
      setPlatforms(platforms.filter((p) => p !== platform.key));
    } else {
      setPlatforms([...platforms, platform.key]);
    }
  };

  return (
    <div className="platform-selector">
      {platformsList.map((platform) => (
        <div
          key={platform.key}
          className={`platform-option ${platform.disabled ? 'disabled' : ''}`}
          onClick={() => toggle(platform)}
        >
          <div
            className={`platform-circle ${platforms.includes(platform.key) ? 'selected' : ''}`}
          />
          <span className="platform-name">{platform.name}</span>
          {platform.beta && (
            <span
              title="Works on most accounts, but may be unreliable"
              style={{
                fontSize: 10, fontWeight: 800, letterSpacing: 0.5,
                padding: "2px 7px", marginLeft: 6, borderRadius: 999,
                background: "linear-gradient(90deg, #ff7e5f, #feb47b)",
                color: "#1a1425",
              }}
            >
              BETA
            </span>
          )}
          {platform.disabled && (
            <span style={{ fontSize: 11, opacity: 0.7, marginLeft: 6 }}>Coming soon</span>
          )}
        </div>
      ))}
    </div>
  );
};

export default PlatformSelector;