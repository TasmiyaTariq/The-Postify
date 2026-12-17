
import React, { useId } from "react";
import {
  SiBluesky,
  SiTelegram,
} from "react-icons/si";
import { FaLinkedinIn } from "react-icons/fa";

const platformIcons = {
  LinkedIn: FaLinkedinIn,
  Bluesky: SiBluesky,
  Telegram: SiTelegram,
};

const platformColors = {
  LinkedIn: "#0A66C2",
  Telegram: "#26A5E4",
};

const ThePostifyPlatformIcon = ({
  platform,
  size = 22,
  className = "",
}) => {
  const Icon = platformIcons[platform];
  const gradientId = useId().replace(/:/g, "");

  if (!Icon) {
    return null;
  }

  // Multicolor Rainbow Bluesky Butterfly
  if (platform === "Bluesky") {
    return (
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        className={className}
        role="img"
        aria-label="Bluesky logo"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient
            id={gradientId}
            x1="0%"
            y1="100%"
            x2="100%"
            y2="0%"
          >
            <stop offset="0%" stopColor="#1685FF" />
            <stop offset="20%" stopColor="#00D4D8" />
            <stop offset="40%" stopColor="#7B2FF7" />
            <stop offset="60%" stopColor="#FF3CAC" />
            <stop offset="80%" stopColor="#FF8C42" />
            <stop offset="100%" stopColor="#FFE45E" />
          </linearGradient>
        </defs>

        <g>
          <Icon
            size={size}
            style={{
              fill: `url(#${gradientId})`,
            }}
            aria-hidden="true"
          />
        </g>
      </svg>
    );
  }

  // Original colors for LinkedIn and Telegram
  return (
    <Icon
      size={size}
      color={platformColors[platform]}
      className={className}
      aria-label={`${platform} logo`}
    />
  );
};

export default ThePostifyPlatformIcon;
