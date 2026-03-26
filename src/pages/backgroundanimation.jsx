import { useEffect, useState } from "react";
import { Box } from "@mui/material";
import {
  FaFilePdf,
  FaFileImage,
  FaFileVideo,
  FaFileAudio,
  FaFileExcel,
  FaFolder
} from "react-icons/fa";

const iconsList = [
  FaFilePdf,
  FaFileImage,
  FaFileVideo,
  FaFileAudio,
  FaFileExcel,
  FaFolder
];

function getRandom(min, max) {
  return Math.random() * (max - min) + min;
}

export default function BackgroundAnimation() {
  const [icons, setIcons] = useState([]);

  useEffect(() => {
    const initialIcons = Array.from({ length: 50 }).map((_, i) => ({
      id: i,
      Icon: iconsList[i % iconsList.length],
      x: getRandom(0, window.innerWidth - 50),
      y: getRandom(0, window.innerHeight - 50),
      dx: getRandom(0.5, 1.5),
      dy: getRandom(0.5, 1.5),
      size: getRandom(30, 50)
    }));

    setIcons(initialIcons);

    const interval = setInterval(() => {
      setIcons((prev) =>
        prev.map((icon) => {
          let { x, y, dx, dy } = icon;

          x += dx;
          y += dy;

          // Bounce on edges
          if (x <= 0 || x >= window.innerWidth - 50) dx *= -1;
          if (y <= 0 || y >= window.innerHeight - 50) dy *= -1;

          return { ...icon, x, y, dx, dy };
        })
      );
    }, 16); // ~60fps

    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {icons.map(({ id, Icon, x, y, size }) => (
        <Box
          key={id}
          sx={{
            position: "fixed",
            top: y,
            left: x,
            fontSize: size,
            color: "white",
            opacity: 0.12,
            pointerEvents: "none",
            zIndex: 0,
            transition: "transform 0.1s linear"
          }}
        >
          <Icon />
        </Box>
      ))}
    </>
  );
}