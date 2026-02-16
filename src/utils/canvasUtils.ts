import React from 'react';
import type { Point } from '../types';

export const getTouchPos = (canvas: HTMLCanvasElement, touchEvent: React.TouchEvent): Point => {
  const rect = canvas.getBoundingClientRect();
  return {
    x: touchEvent.touches[0].clientX - rect.left,
    y: touchEvent.touches[0].clientY - rect.top
  };
};

export const getMousePos = (canvas: HTMLCanvasElement, mouseEvent: React.MouseEvent): Point => {
  const rect = canvas.getBoundingClientRect();
  return {
    x: mouseEvent.clientX - rect.left,
    y: mouseEvent.clientY - rect.top
  };
};

// Merges drawings into a final collage using a temporary canvas
export const generateCollage = async (
  doodles: { imageData: string | null; authorName: string }[],
  partyName: string,
  cols: number = 2
): Promise<string> => {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Config
    const doodleSize = 300; // Resolution of each doodle block
    const gap = 20;
    const headerHeight = 120;
    const footerHeight = 60;
    
    // Calculate Grid
    const rows = Math.ceil(doodles.length / cols);
    const width = (doodleSize * cols) + (gap * (cols + 1));
    const height = headerHeight + (doodleSize * rows) + (gap * (rows + 1)) + footerHeight;

    canvas.width = width;
    canvas.height = height;

    // Background
    ctx.fillStyle = '#FFF9E6';
    ctx.fillRect(0, 0, width, height);
    
    // Draw Header
    ctx.font = 'bold 60px "Patrick Hand", cursive';
    ctx.fillStyle = '#000';
    ctx.textAlign = 'center';
    ctx.fillText(partyName, width / 2, 70);
    
    ctx.font = '30px "Patrick Hand", cursive';
    ctx.fillStyle = '#555';
    const dateStr = new Date().toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
    ctx.fillText(dateStr, width / 2, 105);

    // Draw Doodles
    let loadedImages = 0;
    const totalImages = doodles.length;

    // Helper to finish
    const checkFinish = () => {
        loadedImages++;
        if (loadedImages === totalImages) {
             // Footer
            ctx.font = '20px "Patrick Hand", cursive';
            ctx.fillStyle = '#888';
            ctx.textAlign = 'right';
            ctx.fillText("Made with DoodleParty", width - 20, height - 20);
            resolve(canvas.toDataURL('image/png'));
        }
    }

    if (totalImages === 0) resolve(canvas.toDataURL('image/png'));

    doodles.forEach((doodle, index) => {
      const col = index % cols;
      const row = Math.floor(index / cols);
      
      const x = gap + (col * (doodleSize + gap));
      const y = headerHeight + gap + (row * (doodleSize + gap));

      // Draw Card BG
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 4;
      ctx.fillRect(x, y, doodleSize, doodleSize);
      ctx.strokeRect(x, y, doodleSize, doodleSize);

      if (doodle.imageData) {
        const img = new Image();
        img.onload = () => {
          // Draw Doodle Image
          ctx.drawImage(img, x + 10, y + 10, doodleSize - 20, doodleSize - 60);
          
          // Draw Name
          ctx.font = 'bold 30px "Patrick Hand", cursive';
          ctx.fillStyle = '#000';
          ctx.textAlign = 'center';
          ctx.fillText(doodle.authorName || 'Anonymous', x + (doodleSize / 2), y + doodleSize - 20);
          
          checkFinish();
        };
        img.onerror = checkFinish;
        img.src = doodle.imageData;
      } else {
        // Empty slot placeholder
        ctx.font = 'bold 40px "Patrick Hand", cursive';
        ctx.fillStyle = '#DDD';
        ctx.textAlign = 'center';
        ctx.fillText("?", x + (doodleSize / 2), y + (doodleSize / 2));
        checkFinish();
      }
    });
  });
};