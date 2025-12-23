import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  Pencil, Eraser, PaintBucket, Undo2, Redo2, Trash2,
  Download, Share2, Minus, Plus, Pipette, RotateCcw
} from 'lucide-react';
import Button from '../Button';

const COLORS = [
  // Row 1 - Primary colors and basics
  '#FF6B6B', '#FF8C42', '#FFD93D', '#6BCB77', '#4D96FF', '#9B59B6',
  // Row 2 - Softer tones
  '#FFC0CB', '#FFDAB9', '#FFFACD', '#98FB98', '#ADD8E6', '#DDA0DD',
  // Row 3 - Earth tones and extras
  '#F5DEB3', '#DEB887', '#8B4513', '#000000', '#808080', '#FFFFFF',
];

const BRUSH_SIZES = [4, 8, 12, 20, 32];

const DrawingCanvas = ({
  referenceImage = null,
  onSave,
  onShare,
  width = 800,
  height = 600,
  showSaveButton = true, // Control visibility of Save to Gallery button
}) => {
  const canvasRef = useRef(null);
  const contextRef = useRef(null);
  const templateRef = useRef(null); // Store template image data
  
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState('pencil'); // pencil, eraser, fill
  const [color, setColor] = useState('#FF6B6B');
  const [brushSize, setBrushSize] = useState(8);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [canvasSize, setCanvasSize] = useState({ width, height });

  // Initialize canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Responsive sizing
    const updateSize = () => {
      const container = canvas.parentElement;
      const maxWidth = Math.min(container.clientWidth - 32, width);
      const ratio = height / width;
      const newHeight = maxWidth * ratio;
      
      setCanvasSize({ width: maxWidth, height: newHeight });
    };

    updateSize();
    window.addEventListener('resize', updateSize);

    return () => window.removeEventListener('resize', updateSize);
  }, [width, height]);

  // Setup canvas context
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set canvas dimensions
    canvas.width = canvasSize.width * 2;
    canvas.height = canvasSize.height * 2;
    canvas.style.width = `${canvasSize.width}px`;
    canvas.style.height = `${canvasSize.height}px`;

    // Reset transform and scale
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(2, 2);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    contextRef.current = ctx;

    // Fill with white background
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

    // Load reference image if provided
    if (referenceImage) {
      console.log('Loading reference image:', referenceImage);
      console.log('Canvas size:', canvasSize.width, 'x', canvasSize.height);
      
      const img = new Image();
      
      // Always set crossOrigin for images served from /storage/ to allow canvas operations
      // The server must send proper CORS headers
      if (referenceImage.includes('/storage/') || referenceImage.startsWith('http')) {
        img.crossOrigin = 'anonymous';
        console.log('Set crossOrigin = anonymous for image');
      }
      
      img.onload = () => {
        console.log('Image loaded successfully!', {
          naturalWidth: img.naturalWidth,
          naturalHeight: img.naturalHeight,
          src: img.src
        });
        try {
          // Calculate aspect ratio to maintain image proportions
          const imgAspect = img.naturalWidth / img.naturalHeight;
          const canvasAspect = canvasSize.width / canvasSize.height;
          
          let drawWidth = canvasSize.width;
          let drawHeight = canvasSize.height;
          let drawX = 0;
          let drawY = 0;
          
          if (imgAspect > canvasAspect) {
            // Image is wider - fit to width, center vertically
            drawWidth = canvasSize.width;
            drawHeight = drawWidth / imgAspect;
            drawY = (canvasSize.height - drawHeight) / 2;
          } else {
            // Image is taller - fit to height, center horizontally
            drawHeight = canvasSize.height;
            drawWidth = drawHeight * imgAspect;
            drawX = (canvasSize.width - drawWidth) / 2;
          }
          
          // Draw template normally first (this will be the base layer)
          // Template should be drawn with dark lines visible
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 0.3; // Light template so colors show through
          ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
          
          // Store template data for redrawing lines on top
          templateRef.current = { drawX, drawY, drawWidth, drawHeight, img };
          
          // Reset for user drawings
          ctx.globalCompositeOperation = 'source-over';
          ctx.globalAlpha = 1.0;
          console.log('Image drawn to canvas at:', drawX, drawY, drawWidth, drawHeight);
          saveToHistory();
        } catch (error) {
          console.error('Error drawing image to canvas:', error);
          console.error('Error details:', error.message, error.stack);
          // Continue without the reference image
          saveToHistory();
        }
      };
      img.onerror = (e) => {
        console.error('Failed to load reference image:', referenceImage);
        console.error('Error event:', e);
        console.error('Image src was:', img.src);
        console.error('This might be a CORS issue. Check server CORS headers.');
        console.error('Try accessing the image URL directly in browser:', referenceImage);
        // Continue without the reference image
        saveToHistory();
      };
      
      // Set src after setting up handlers
      img.src = referenceImage;
      console.log('Image src set to:', referenceImage);
    } else {
      console.log('No reference image provided');
      saveToHistory();
    }
  }, [canvasSize.width, canvasSize.height, referenceImage]);

  // Save to history
  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const imageData = canvas.toDataURL();
    
    setHistory(prev => {
      const newHistory = prev.slice(0, historyIndex + 1);
      newHistory.push(imageData);
      // Limit history to 50 steps
      if (newHistory.length > 50) {
        newHistory.shift();
      }
      return newHistory;
    });
    setHistoryIndex(prev => Math.min(prev + 1, 49));
  }, [historyIndex]);

  // Undo
  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    const newIndex = historyIndex - 1;
    
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
      ctx.drawImage(img, 0, 0, canvasSize.width, canvasSize.height);
    };
    img.src = history[newIndex];
    setHistoryIndex(newIndex);
  }, [history, historyIndex, canvasSize]);

  // Redo
  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    const newIndex = historyIndex + 1;
    
    const img = new Image();
    img.onload = () => {
      ctx.clearRect(0, 0, canvasSize.width, canvasSize.height);
      ctx.drawImage(img, 0, 0, canvasSize.width, canvasSize.height);
    };
    img.src = history[newIndex];
    setHistoryIndex(newIndex);
  }, [history, historyIndex, canvasSize]);

  // Clear canvas
  const clearCanvas = useCallback(() => {
    const ctx = contextRef.current;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);
    
    // Redraw reference if exists
    if (referenceImage) {
      const img = new Image();
      // Always set crossOrigin for images served from /storage/
      if (referenceImage.includes('/storage/') || referenceImage.startsWith('http')) {
        img.crossOrigin = 'anonymous';
      }
      
      img.onload = () => {
        try {
          // Calculate aspect ratio to maintain image proportions (same as initial load)
          const imgAspect = img.naturalWidth / img.naturalHeight;
          const canvasAspect = canvasSize.width / canvasSize.height;
          
          let drawWidth = canvasSize.width;
          let drawHeight = canvasSize.height;
          let drawX = 0;
          let drawY = 0;
          
          if (imgAspect > canvasAspect) {
            // Image is wider - fit to width, center vertically
            drawWidth = canvasSize.width;
            drawHeight = drawWidth / imgAspect;
            drawY = (canvasSize.height - drawHeight) / 2;
          } else {
            // Image is taller - fit to height, center horizontally
            drawHeight = canvasSize.height;
            drawWidth = drawHeight * imgAspect;
            drawX = (canvasSize.width - drawWidth) / 2;
          }
          
          ctx.globalAlpha = 0.2;
          ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
          ctx.globalAlpha = 1;
          saveToHistory();
        } catch (error) {
          console.error('Error drawing image to canvas:', error);
          saveToHistory();
        }
      };
      img.onerror = (e) => {
        console.error('Failed to load reference image:', referenceImage, e);
        saveToHistory();
      };
      img.src = referenceImage;
    } else {
      saveToHistory();
    }
  }, [canvasSize, referenceImage, saveToHistory]);

  // Get coordinates
  const getCoordinates = useCallback((e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    
    let clientX, clientY;
    if (e.touches) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    return {
      x: (clientX - rect.left) * (canvas.width / 2 / rect.width),
      y: (clientY - rect.top) * (canvas.height / 2 / rect.height),
    };
  }, []);

  // Flood fill algorithm - optimized for coloring book templates
  // This works like a paint bucket tool - fills bounded areas
  const floodFill = useCallback((startX, startY, fillColor) => {
    const canvas = canvasRef.current;
    const ctx = contextRef.current;
    if (!canvas || !ctx) {
      console.error('Canvas or context not available for flood fill');
      return;
    }
    
    const width = Math.floor(canvas.width / 2);
    const height = Math.floor(canvas.height / 2);
    
    // Use 'source-over' to draw colors on top of template
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1.0;
    
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    
    const x = Math.floor(startX);
    const y = Math.floor(startY);
    
    // Validate coordinates
    if (x < 0 || x >= width || y < 0 || y >= height) {
      console.error('Flood fill coordinates out of bounds:', x, y);
      return;
    }
    
    // Get target color at starting point
    const targetIdx = (y * width + x) * 4;
    const targetR = data[targetIdx];
    const targetG = data[targetIdx + 1];
    const targetB = data[targetIdx + 2];
    const targetBrightness = (targetR + targetG + targetB) / 3;
    
    // Parse fill color
    const fillR = parseInt(fillColor.slice(1, 3), 16);
    const fillG = parseInt(fillColor.slice(3, 5), 16);
    const fillB = parseInt(fillColor.slice(5, 7), 16);
    
    // Check if same color (already filled)
    if (Math.abs(targetR - fillR) < 10 && Math.abs(targetG - fillG) < 10 && Math.abs(targetB - fillB) < 10) {
      console.log('Area already filled with this color');
      return;
    }
    
    // For coloring book templates:
    // - Fill white/light areas (brightness > 180)
    // - Stop at dark lines (brightness < 120)
    // - Use tolerance based on starting pixel brightness
    
    const isDarkLine = (r, g, b) => {
      const brightness = (r + g + b) / 3;
      return brightness < 120; // Dark lines/boundaries
    };
    
    const isFillable = (r, g, b) => {
      const brightness = (r + g + b) / 3;
      // Only fill light areas (white/light gray from template)
      return brightness > 180;
    };
    
    // If clicking on a dark line, don't fill
    if (isDarkLine(targetR, targetG, targetB)) {
      console.log('Clicked on a dark line, cannot fill');
      return;
    }
    
    // If clicking on an already colored area (not white/light), don't fill
    if (!isFillable(targetR, targetG, targetB) && targetBrightness < 200) {
      console.log('Clicked on already colored area');
      return;
    }
    
    // Tolerance for matching colors - higher for very light areas
    const tolerance = targetBrightness > 240 ? 60 : targetBrightness > 200 ? 40 : 25;
    
    const colorMatch = (r1, g1, b1, r2, g2, b2) => {
      return Math.abs(r1 - r2) <= tolerance &&
             Math.abs(g1 - g2) <= tolerance &&
             Math.abs(b1 - b2) <= tolerance;
    };
    
    const setPixel = (idx) => {
      data[idx] = fillR;
      data[idx + 1] = fillG;
      data[idx + 2] = fillB;
      data[idx + 3] = 255;
    };
    
    const stack = [[x, y]];
    const visited = new Set();
    let filledCount = 0;
    
    console.log('Starting flood fill at:', x, y, 'Fill color:', fillColor, 'Target brightness:', targetBrightness);
    
    while (stack.length > 0 && filledCount < 100000) {
      const [cx, cy] = stack.pop();
      const key = `${cx},${cy}`;
      
      if (visited.has(key)) continue;
      if (cx < 0 || cx >= width || cy < 0 || cy >= height) continue;
      
      const idx = (cy * width + cx) * 4;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      
      // Stop at dark lines (template boundaries)
      if (isDarkLine(r, g, b)) {
        continue;
      }
      
      // Only fill if color matches target (similar brightness/color)
      if (!colorMatch(r, g, b, targetR, targetG, targetB)) {
        continue;
      }
      
      visited.add(key);
      setPixel(idx);
      filledCount++;
      
      // Add neighbors to stack
      stack.push([cx + 1, cy]);
      stack.push([cx - 1, cy]);
      stack.push([cx, cy + 1]);
      stack.push([cx, cy - 1]);
    }
    
    console.log('Flood fill completed, filled', filledCount, 'pixels');
    ctx.putImageData(imageData, 0, 0);
    
    // Redraw template lines on top using 'darken' mode to keep dark lines visible
    if (templateRef.current) {
      const { drawX, drawY, drawWidth, drawHeight, img } = templateRef.current;
      ctx.globalCompositeOperation = 'darken';
      ctx.globalAlpha = 1.0;
      ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1.0;
    }
  }, []);

  // Drawing handlers
  const startDrawing = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    
    const ctx = contextRef.current;
    if (!ctx) {
      console.error('Canvas context not available');
      return;
    }
    
    const { x, y } = getCoordinates(e);
    console.log('Start drawing at:', x, y, 'Tool:', tool);
    
    if (tool === 'fill') {
      floodFill(x, y, color);
      saveToHistory();
      return;
    }
    
    // Ensure we're drawing on top of template
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1.0;
    ctx.strokeStyle = tool === 'eraser' ? '#FFFFFF' : color;
    ctx.lineWidth = brushSize;
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
  }, [tool, color, brushSize, getCoordinates, floodFill, saveToHistory]);

  const draw = useCallback((e) => {
    if (!isDrawing || tool === 'fill') return;
    e.preventDefault();
    e.stopPropagation();
    
    const ctx = contextRef.current;
    if (!ctx) {
      console.error('Canvas context not available in draw');
      return;
    }
    
    const { x, y } = getCoordinates(e);
    ctx.globalAlpha = 1.0; // Ensure full opacity for drawing
    ctx.lineTo(x, y);
    ctx.stroke();
    console.log('Drawing at:', x, y, 'Tool:', tool, 'Color:', color);
  }, [isDrawing, tool, getCoordinates, color]);

  const stopDrawing = useCallback((e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (isDrawing) {
      setIsDrawing(false);
      
      // Redraw template lines on top after drawing to keep dark lines visible
      const ctx = contextRef.current;
      if (ctx && templateRef.current) {
        const { drawX, drawY, drawWidth, drawHeight, img } = templateRef.current;
        ctx.globalCompositeOperation = 'darken';
        ctx.globalAlpha = 1.0;
        ctx.drawImage(img, drawX, drawY, drawWidth, drawHeight);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1.0;
      }
      
      saveToHistory();
    }
  }, [isDrawing, saveToHistory]);

  // Download
  const downloadCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const link = document.createElement('a');
    link.download = `story-teller-drawing-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  }, []);

  // Share via WhatsApp
  const shareViaWhatsApp = useCallback(async () => {
    const canvas = canvasRef.current;
    
    try {
      // Convert canvas to blob
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      
      // Try Web Share API first
      if (navigator.share && navigator.canShare) {
        const file = new File([blob], 'my-drawing.png', { type: 'image/png' });
        
        if (navigator.canShare({ files: [file] })) {
          await navigator.share({
            files: [file],
            title: 'My Drawing from Story Teller',
            text: 'Check out my drawing! 🎨',
          });
          return;
        }
      }
      
      // Fallback to WhatsApp URL
      const dataUrl = canvas.toDataURL('image/png');
      // Since WhatsApp doesn't support direct image sharing via URL, 
      // we'll open WhatsApp with a message
      const text = encodeURIComponent('Check out my drawing from Story Teller! 🎨');
      window.open(`https://wa.me/?text=${text}`, '_blank');
      
      // Also trigger download so user can share manually
      downloadCanvas();
      
    } catch (err) {
      console.error('Share failed:', err);
      // Fallback
      downloadCanvas();
      alert('Image downloaded! You can now share it on WhatsApp.');
    }
  }, [downloadCanvas]);

  // Save callback
  const handleSave = useCallback(() => {
    const canvas = canvasRef.current;
    const dataUrl = canvas.toDataURL('image/png');
    onSave?.(dataUrl);
  }, [onSave]);

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Toolbar - Mobile/Top */}
      <div className="lg:hidden flex flex-wrap items-center justify-center gap-2 p-4 bg-white rounded-2xl shadow-soft">
        {/* Tools */}
        <div className="flex items-center gap-1 p-1 bg-gray-100 rounded-xl">
          <button
            onClick={() => setTool('pencil')}
            className={`p-3 rounded-lg transition-all ${tool === 'pencil' ? 'bg-lavender-500 text-white shadow' : 'hover:bg-gray-200'}`}
            aria-label="Pencil"
          >
            <Pencil className="w-5 h-5" />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`p-3 rounded-lg transition-all ${tool === 'eraser' ? 'bg-lavender-500 text-white shadow' : 'hover:bg-gray-200'}`}
            aria-label="Eraser"
          >
            <Eraser className="w-5 h-5" />
          </button>
          <button
            onClick={() => setTool('fill')}
            className={`p-3 rounded-lg transition-all ${tool === 'fill' ? 'bg-lavender-500 text-white shadow' : 'hover:bg-gray-200'}`}
            aria-label="Fill"
          >
            <PaintBucket className="w-5 h-5" />
          </button>
        </div>

        {/* Brush Size */}
        <div className="flex items-center gap-2 p-2 bg-gray-100 rounded-xl">
          <button
            onClick={() => setBrushSize(s => Math.max(2, s - 4))}
            className="p-2 rounded-lg hover:bg-gray-200"
            aria-label="Decrease brush size"
          >
            <Minus className="w-4 h-4" />
          </button>
          <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center">
            <div
              className="rounded-full bg-current"
              style={{
                width: Math.min(brushSize, 24),
                height: Math.min(brushSize, 24),
                backgroundColor: color,
              }}
            />
          </div>
          <button
            onClick={() => setBrushSize(s => Math.min(48, s + 4))}
            className="p-2 rounded-lg hover:bg-gray-200"
            aria-label="Increase brush size"
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="p-3 rounded-lg hover:bg-gray-100 disabled:opacity-50"
            aria-label="Undo"
          >
            <Undo2 className="w-5 h-5" />
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="p-3 rounded-lg hover:bg-gray-100 disabled:opacity-50"
            aria-label="Redo"
          >
            <Redo2 className="w-5 h-5" />
          </button>
          <button
            onClick={clearCanvas}
            className="p-3 rounded-lg hover:bg-coral-100 text-coral-600"
            aria-label="Clear"
          >
            <Trash2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Desktop Sidebar */}
      <div className="hidden lg:flex flex-col gap-4 w-20 p-4 bg-white rounded-2xl shadow-soft">
        {/* Tools */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-500 text-center">Tools</p>
          <button
            onClick={() => setTool('pencil')}
            className={`w-full p-3 rounded-xl transition-all ${tool === 'pencil' ? 'bg-lavender-500 text-white shadow-lg' : 'hover:bg-gray-100'}`}
            aria-label="Pencil"
          >
            <Pencil className="w-6 h-6 mx-auto" />
          </button>
          <button
            onClick={() => setTool('eraser')}
            className={`w-full p-3 rounded-xl transition-all ${tool === 'eraser' ? 'bg-lavender-500 text-white shadow-lg' : 'hover:bg-gray-100'}`}
            aria-label="Eraser"
          >
            <Eraser className="w-6 h-6 mx-auto" />
          </button>
          <button
            onClick={() => setTool('fill')}
            className={`w-full p-3 rounded-xl transition-all ${tool === 'fill' ? 'bg-lavender-500 text-white shadow-lg' : 'hover:bg-gray-100'}`}
            aria-label="Fill bucket"
          >
            <PaintBucket className="w-6 h-6 mx-auto" />
          </button>
        </div>

        <hr className="border-gray-200" />

        {/* Brush Sizes */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-500 text-center">Size</p>
          {BRUSH_SIZES.map((size) => (
            <button
              key={size}
              onClick={() => setBrushSize(size)}
              className={`w-full p-2 rounded-xl flex items-center justify-center transition-all
                ${brushSize === size ? 'bg-lavender-100 ring-2 ring-lavender-500' : 'hover:bg-gray-100'}`}
              aria-label={`Brush size ${size}`}
            >
              <div
                className="rounded-full bg-gray-800"
                style={{ width: Math.min(size, 24), height: Math.min(size, 24) }}
              />
            </button>
          ))}
        </div>

        <hr className="border-gray-200" />

        {/* History */}
        <div className="space-y-2">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="w-full p-3 rounded-xl hover:bg-gray-100 disabled:opacity-50"
            aria-label="Undo"
          >
            <Undo2 className="w-6 h-6 mx-auto" />
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="w-full p-3 rounded-xl hover:bg-gray-100 disabled:opacity-50"
            aria-label="Redo"
          >
            <Redo2 className="w-6 h-6 mx-auto" />
          </button>
          <button
            onClick={clearCanvas}
            className="w-full p-3 rounded-xl hover:bg-coral-100 text-coral-600"
            aria-label="Clear canvas"
          >
            <RotateCcw className="w-6 h-6 mx-auto" />
          </button>
        </div>
      </div>

      {/* Main Canvas Area */}
      <div className="flex-1 flex flex-col gap-4">
        {/* Canvas */}
        <div className="relative bg-white rounded-3xl shadow-soft p-4 overflow-hidden">
          <canvas
            ref={canvasRef}
            className="rounded-2xl cursor-crosshair touch-none mx-auto block"
            style={{
              width: canvasSize.width,
              height: canvasSize.height,
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.05)',
              touchAction: 'none',
            }}
            onMouseDown={startDrawing}
            onMouseMove={draw}
            onMouseUp={stopDrawing}
            onMouseLeave={stopDrawing}
            onTouchStart={startDrawing}
            onTouchMove={draw}
            onTouchEnd={stopDrawing}
            onContextMenu={(e) => e.preventDefault()}
          />
          {referenceImage && (
            <div className="absolute top-2 left-2 text-xs text-gray-500 bg-white/80 px-2 py-1 rounded">
              Reference image loaded
            </div>
          )}
        </div>

        {/* Color Palette */}
        <div className="bg-white rounded-2xl shadow-soft p-4">
          <p className="text-sm font-semibold text-gray-600 mb-3">🎨 Pick a Color</p>
          <div className="grid grid-cols-6 sm:grid-cols-12 gap-2">
            {COLORS.map((c) => (
              <button
                key={c}
                onClick={() => setColor(c)}
                className={`w-10 h-10 rounded-xl transition-all hover:scale-110 touch-target
                  ${color === c ? 'ring-4 ring-lavender-400 scale-110' : 'ring-2 ring-gray-200'}
                  ${c === '#FFFFFF' ? 'bg-white' : ''}`}
                style={{ backgroundColor: c }}
                aria-label={`Color ${c}`}
              />
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap justify-center gap-3">
          <Button
            variant="success"
            icon={Download}
            onClick={downloadCanvas}
          >
            Download
          </Button>
          <Button
            variant="primary"
            icon={Share2}
            onClick={shareViaWhatsApp}
          >
            Share on WhatsApp
          </Button>
          {onSave && showSaveButton && (
            <Button
              variant="secondary"
              onClick={handleSave}
            >
              Save to Gallery
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default DrawingCanvas;

