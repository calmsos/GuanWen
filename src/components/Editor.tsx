import { useState, useRef, useEffect, useCallback, MouseEvent } from 'react';
import { 
  Undo2, Redo2, Trash2, Plus, Minus,
  Pen, Eraser, PaintBucket, Square,
  Download, Save, FlipHorizontal2, FlipVertical2,
  Eye, EyeOff, Lock, Unlock, ArrowUp, ArrowDown,
  Cloud, Waves, Flower2, Hexagon, Star, Aperture,
  MousePointer2, RotateCcw, X, Check, Copy, Scissors, Palette,
  Scroll, Diamond, Heart
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CanvasElement, Layer, CanvasSettings, EditorHistory,
  DrawingTool, SymmetryMode
} from '../types';
import { supabase, getCurrentUser, saveArtwork } from '../lib/supabase';

const TRADITIONAL_COLORS = [
  { name: '赭石', hex: '#8B4513' },
  { name: '石青', hex: '#2552CA' },
  { name: '米白', hex: '#FBFBE2' },
  { name: '胭脂', hex: '#850526' },
  { name: '朱砂', hex: '#BA1A1A' },
  { name: '玄色', hex: '#1B1D0E' },
  { name: '藤黄', hex: '#FFC29F' },
  { name: '金黄', hex: '#FFD700' },
  { name: '靛蓝', hex: '#1E3A5F' },
  { name: '玉色', hex: '#B8E0D2' },
  { name: '绛紫', hex: '#7B3F61' },
  { name: '竹青', hex: '#2C5F2D' },
];

const PATTERN素材 = [
  { id: 'cloud', name: '云纹', icon: Cloud, color: '#4A90A4', description: '中国传统云纹，寓意吉祥如意、高升如意' },
  { id: 'wave', name: '水波纹', icon: Waves, color: '#2E5B8B', description: '水波纹，寓意川流不息、财源滚滚' },
  { id: '回纹', name: '回纹', icon: Diamond, color: '#1B1D0E', description: '回纹，寓意回环往复、连绵不断' },
  { id: 'flower', name: '卷草', icon: Flower2, color: '#6B8E23', description: '卷草纹，寓意生机盎然、富贵绵长' },
  { id: '几何', name: '几何', icon: Hexagon, color: '#8B4513', description: '几何纹样，寓意规矩方正、天圆地方' },
  { id: 'star', name: '星纹', icon: Star, color: '#FFD700', description: '星纹，寓意吉星高照、光明璀璨' },
  { id: 'cloud2', name: '如意云', icon: Aperture, color: '#BA1A1A', description: '如意云，寓意称心如意、万事如意' },
  { id: 'leaf', name: '忍冬', icon: Heart, color: '#2C5F2D', description: '忍冬纹，寓意坚忍不拔、长寿延年' },
  { id: 'scroll', name: '卷轴', icon: Scroll, color: '#5C4033', description: '卷轴纹，寓意学识渊博、文化传承' },
];

const CANVAS_PRESETS = [
  { name: '512×512', width: 512, height: 512 },
  { name: '1024×1024', width: 1024, height: 1024 },
  { name: '2048×2048', width: 2048, height: 2048 },
];

const BG_PRESETS = [
  { id: 'white', name: '素白', color: '#FFFFFF' },
  { id: 'rice', name: '宣纸', color: '#FBFBE2' },
  { id: 'cream', name: '米色', color: '#F5F5DC' },
  { id: 'sepia', name: '仿古', color: '#F4EBD0' },
  { id: 'transparent', name: '透明', color: 'transparent' },
];

const SYMMETRY_OPTIONS = [
  { value: 'none', label: '无对称' },
  { value: 'horizontal', label: '左右对称' },
  { value: 'vertical', label: '上下对称' },
  { value: 'quad', label: '四面对称' },
  { value: 'radial', label: '环形对称' },
];

const ERASER_SIZES = [5, 10, 20, 40];

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

export default function Editor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [tool, setTool] = useState<DrawingTool>('brush');
  const [layers, setLayers] = useState<Layer[]>([
    { id: 'layer-1', name: '图层 1', visible: true, locked: false, elements: [], order: 0 }
  ]);
  const [activeLayer, setActiveLayer] = useState('layer-1');
  const [activeColor, setActiveColor] = useState('#8B4513');
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [opacity, setOpacity] = useState(100);
  const [symmetry, setSymmetry] = useState<SymmetryMode>('none');
  const [settings, setSettings] = useState<CanvasSettings>({
    width: 1024,
    height: 1024,
    background: 'ricepaper',
    backgroundColor: '#FBFBE2',
    zoom: 0.7,
    panX: 0,
    panY: 0,
    showGrid: false,
    showGuides: true,
    gridSize: 50,
  });
  const [brushSize, setBrushSize] = useState(4);
  const [eraserSize, setEraserSize] = useState(10);
  const [tolerance, setTolerance] = useState(32);
  const [isDrawing, setIsDrawing] = useState(false);
  const [currentPath, setCurrentPath] = useState<{x: number, y: number}[]>([]);
  const [history, setHistory] = useState<EditorHistory[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [saveTags, setSaveTags] = useState('');
  const [saveDescription, setSaveDescription] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [exportFormat, setExportFormat] = useState<'png' | 'jpg'>('png');
  const [exportStatus, setExportStatus] = useState<'idle' | 'exporting' | 'success'>('idle');
  const [showPatternInfo, setShowPatternInfo] = useState<string | null>(null);
  
  const [selection, setSelection] = useState<{x: number, y: number, width: number, height: number} | null>(null);
  const [selectionStart, setSelectionStart] = useState<{x: number, y: number} | null>(null);
  const [clipboard, setClipboard] = useState<CanvasElement[]>([]);
  const [showPatternPanel, setShowPatternPanel] = useState(true);
  const [showColorPanel, setShowColorPanel] = useState(true);

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex < history.length - 1;

  useEffect(() => {
    const initialHistory = [{ elements: [], layers, settings }];
    setHistory(initialHistory);
    setHistoryIndex(0);
  }, []);

  useEffect(() => {
    renderCanvas();
  }, [layers, settings, activeLayer]);

  const renderCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width, height } = settings;
    canvas.width = width;
    canvas.height = height;

    ctx.clearRect(0, 0, width, height);
    
    if (settings.background === 'transparent') {
      ctx.clearRect(0, 0, width, height);
    } else {
      ctx.fillStyle = settings.backgroundColor;
      ctx.fillRect(0, 0, width, height);

      if (settings.background === 'ricepaper') {
        ctx.fillStyle = 'rgba(139, 69, 19, 0.03)';
        for (let i = 0; i < width; i += 8) {
          for (let j = 0; j < height; j += 8) {
            if (Math.random() > 0.7) {
              ctx.beginPath();
              ctx.arc(i, j, 0.5, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }
    }

    if (settings.showGrid) {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += settings.gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += settings.gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    }

    if (settings.showGuides) {
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = 'rgba(108, 47, 0, 0.3)';
      ctx.lineWidth = 1;
      ctx.strokeRect(width / 2 - 1, 0, 2, height);
      ctx.strokeRect(0, height / 2 - 1, width, 2);
      ctx.setLineDash([]);
    }

    layers.filter(l => l.visible).forEach(layer => {
      layer.elements.forEach(el => {
        if (!el.visible) return;
        ctx.globalAlpha = el.opacity;
        ctx.fillStyle = el.fill;
        ctx.strokeStyle = el.stroke;
        ctx.lineWidth = el.strokeWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        if (el.type === 'path' && el.points && el.points.length > 0) {
          ctx.beginPath();
          ctx.moveTo(el.x + el.points[0].x, el.y + el.points[0].y);
          el.points.forEach(p => {
            ctx.lineTo(el.x + p.x, el.y + p.y);
          });
          ctx.stroke();
        } else if (el.shapeType === 'circle') {
          ctx.beginPath();
          ctx.arc(el.x + el.width/2, el.y + el.height/2, Math.min(el.width, el.height)/2, 0, Math.PI * 2);
          if (el.fill && el.fill !== 'transparent') {
            ctx.fill();
          }
          if (el.stroke && el.stroke !== 'transparent') {
            ctx.stroke();
          }
        } else if (el.shapeType === 'rect') {
          if (el.fill && el.fill !== 'transparent') {
            ctx.fillRect(el.x, el.y, el.width, el.height);
          }
          if (el.stroke && el.stroke !== 'transparent') {
            ctx.strokeRect(el.x, el.y, el.width, el.height);
          }
        } else if (el.type === 'shape') {
          ctx.beginPath();
          ctx.arc(el.x + el.width/2, el.y + el.height/2, Math.min(el.width, el.height)/2, 0, Math.PI * 2);
          ctx.fillStyle = el.fill || activeColor;
          ctx.fill();
        }
      });
    });

    ctx.globalAlpha = 1;
  }, [layers, settings, activeColor]);

  const saveToHistory = useCallback(() => {
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push({
      elements: layers.flatMap(l => l.elements),
      layers: [...layers],
      settings: { ...settings }
    });
    if (newHistory.length > 21) {
      newHistory.shift();
    }
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex, layers, settings]);

  const handleUndo = useCallback(() => {
    if (canUndo) {
      const prev = history[historyIndex - 1];
      setLayers(prev.layers);
      setHistoryIndex(historyIndex - 1);
    }
  }, [canUndo, history, historyIndex]);

  const handleRedo = useCallback(() => {
    if (canRedo) {
      const next = history[historyIndex + 1];
      setLayers(next.layers);
      setHistoryIndex(historyIndex + 1);
    }
  }, [canRedo, history, historyIndex]);

  const handleClearCanvas = useCallback(() => {
    setLayers([{ id: 'layer-1', name: '图层 1', visible: true, locked: false, elements: [], order: 0 }]);
    setActiveLayer('layer-1');
    saveToHistory();
  }, [saveToHistory]);

  const addLayer = useCallback(() => {
    const newLayer: Layer = {
      id: generateId(),
      name: `图层 ${layers.length + 1}`,
      visible: true,
      locked: false,
      elements: [],
      order: layers.length,
    };
    setLayers([...layers, newLayer]);
    setActiveLayer(newLayer.id);
    saveToHistory();
  }, [layers, saveToHistory]);

  const toggleLayerVisibility = useCallback((layerId: string) => {
    setLayers(layers.map(l => 
      l.id === layerId ? { ...l, visible: !l.visible } : l
    ));
  }, [layers]);

  const toggleLayerLock = useCallback((layerId: string) => {
    setLayers(layers.map(l => 
      l.id === layerId ? { ...l, locked: !l.locked } : l
    ));
  }, [layers]);

  const moveLayer = useCallback((layerId: string, direction: 'up' | 'down') => {
    const currentIndex = layers.findIndex(l => l.id === layerId);
    if (currentIndex < 0) return;
    
    const newIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex < 0 || newIndex >= layers.length) return;
    
    const newLayers = [...layers];
    [newLayers[currentIndex], newLayers[newIndex]] = [newLayers[newIndex], newLayers[currentIndex]];
    newLayers.forEach((l, i) => l.order = i);
    setLayers(newLayers);
    saveToHistory();
  }, [layers, saveToHistory]);

  const applySymmetry = (x: number, y: number): {x: number, y: number}[] => {
    const points = [{ x, y }];
    const cx = settings.width / 2;
    const cy = settings.height / 2;

    if (symmetry === 'horizontal') {
      points.push({ x: settings.width - x, y });
    } else if (symmetry === 'vertical') {
      points.push({ x, y: settings.height - y });
    } else if (symmetry === 'quad') {
      points.push({ x: settings.width - x, y });
      points.push({ x, y: settings.height - y });
      points.push({ x: settings.width - x, y: settings.height - y });
    } else if (symmetry === 'radial') {
      for (let i = 1; i < 4; i++) {
        const angle = (i * Math.PI) / 2;
        const nx = cx + (x - cx) * Math.cos(angle) - (y - cy) * Math.sin(angle);
        const ny = cy + (x - cx) * Math.sin(angle) + (y - cy) * Math.cos(angle);
        points.push({ x: nx, y: ny });
      }
    }

    return points;
  };

  const applyPatternLayout = (patternItem: typeof PATTERN素材[0], count: number = 4) => {
    const elements: CanvasElement[] = [];
    const baseSize = Math.min(settings.width, settings.height) / 8;
    const cx = settings.width / 2;
    const cy = settings.height / 2;
    const radius = Math.min(settings.width, settings.height) / 3;

    for (let i = 0; i < count; i++) {
      const angle = (i * 2 * Math.PI) / count - Math.PI / 2;
      elements.push({
        id: generateId(),
        type: 'shape',
        x: cx + radius * Math.cos(angle) - baseSize / 2,
        y: cy + radius * Math.sin(angle) - baseSize / 2,
        width: baseSize,
        height: baseSize,
        rotation: 0,
        opacity: opacity / 100,
        fill: patternItem.color,
        stroke: patternItem.color,
        strokeWidth: 2,
        locked: false,
        visible: true,
        shapeType: 'circle',
        symmetry: 'none',
      });
    }

    setLayers(layers.map(l => 
      l.id === activeLayer ? { ...l, elements: [...l.elements, ...elements] } : l
    ));
    saveToHistory();
    setShowPatternInfo(patternItem.id);
    setTimeout(() => setShowPatternInfo(null), 3000);
  };

  const floodFill = useCallback((x: number, y: number, fillColor: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const targetColor = getPixelColor(x, y);
    const fillR = parseInt(fillColor.slice(1, 3), 16);
    const fillG = parseInt(fillColor.slice(3, 5), 16);
    const fillB = parseInt(fillColor.slice(5, 7), 16);

    if (colorsMatch(targetColor, [fillR, fillG, fillB])) return;

    const stack = [[x, y]];
    const visited = new Set<string>();

    while (stack.length > 0) {
      const [px, py] = stack.pop()!;
      const key = `${px},${py}`;
      if (visited.has(key)) continue;
      if (px < 0 || py < 0 || px >= canvas.width || py >= canvas.height) continue;

      const currentColor = getPixelColor(px, py);
      if (!colorsMatch(currentColor, targetColor, tolerance)) continue;

      visited.add(key);
      setPixelColor(px, py, fillR, fillG, fillB);

      stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
    }

    ctx.putImageData(imageData, 0, 0);
    setSelection(null);

    function getPixelColor(px: number, py: number): number[] {
      const idx = (py * canvas.width + px) * 4;
      return [data[idx], data[idx + 1], data[idx + 2]];
    }

    function setPixelColor(px: number, py: number, r: number, g: number, b: number) {
      const idx = (py * canvas.width + px) * 4;
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
    }

    function colorsMatch(c1: number[], c2: number[], tol: number = tolerance): boolean {
      return Math.abs(c1[0] - c2[0]) <= tol && 
             Math.abs(c1[1] - c2[1]) <= tol && 
             Math.abs(c1[2] - c2[2]) <= tol;
    }

    saveToHistory();
  }, [tolerance, saveToHistory]);

  const handleCanvasMouseDown = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    if (tool === 'fill') {
      floodFill(Math.floor(x), Math.floor(y), activeColor);
      return;
    }
    
    if (tool === 'select') {
      setSelectionStart({ x, y });
      setSelection({ x, y, width: 0, height: 0 });
      return;
    }
    
    setIsDrawing(true);
    setCurrentPath([{ x, y }]);
    
    if (tool === 'rect') {
      setSelectionStart({ x, y });
      setSelection({ x, y, width: 0, height: 0 });
    }
  };

  const handleCanvasMouseMove = (e: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;
    
    if ((tool === 'select' || tool === 'rect') && selectionStart) {
      setSelection({
        x: Math.min(selectionStart.x, x),
        y: Math.min(selectionStart.y, y),
        width: Math.abs(x - selectionStart.x),
        height: Math.abs(y - selectionStart.y)
      });
      return;
    }
    
    if (!isDrawing) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (tool === 'brush' || tool === 'pen') {
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = brushSize;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (currentPath.length > 0) {
        const lastPoint = currentPath[currentPath.length - 1];
        ctx.beginPath();
        ctx.moveTo(lastPoint.x, lastPoint.y);
        ctx.lineTo(x, y);
        ctx.stroke();
      }
      
      setCurrentPath([...currentPath, { x, y }]);
    } else if (tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(x, y, eraserSize / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    }
  };

  const handleCanvasMouseUp = () => {
    if (tool === 'select' || tool === 'rect') {
      setSelectionStart(null);
      if (tool === 'rect') {
        setTool('select');
      }
      return;
    }
    
    if (isDrawing && currentPath.length > 0) {
      const symmetricPoints = symmetry === 'none' 
        ? currentPath 
        : currentPath.flatMap(p => applySymmetry(p.x, p.y));
      
      const element: CanvasElement = {
        id: generateId(),
        type: 'path',
        x: 0,
        y: 0,
        width: 0,
        height: 0,
        rotation: 0,
        opacity: opacity / 100,
        fill: 'transparent',
        stroke: activeColor,
        strokeWidth: brushSize,
        locked: false,
        visible: true,
        points: symmetricPoints,
        symmetry: 'none',
      };
      
      setLayers(layers.map(l => 
        l.id === activeLayer ? { ...l, elements: [...l.elements, element] } : l
      ));
      saveToHistory();
    }
    
    setIsDrawing(false);
    setCurrentPath([]);
  };

  const fillSelection = useCallback(() => {
    if (!selection || selection.width < 5 || selection.height < 5) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = activeColor;
    ctx.fillRect(selection.x, selection.y, selection.width, selection.height);
    
    setSelection(null);
    saveToHistory();
  }, [selection, activeColor, saveToHistory]);

  const deleteSelection = useCallback(() => {
    if (!selection || selection.width < 5 || selection.height < 5) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(selection.x, selection.y, selection.width, selection.height);
    
    if (settings.background !== 'transparent') {
      ctx.fillStyle = settings.backgroundColor;
      ctx.fillRect(selection.x, selection.y, selection.width, selection.height);
    }
    
    setSelection(null);
    saveToHistory();
  }, [selection, settings, saveToHistory]);

  const copySelection = useCallback(() => {
    if (!selection || selection.width < 5 || selection.height < 5) return;
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(selection.x, selection.y, selection.width, selection.height);
    
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = selection.width;
    tempCanvas.height = selection.height;
    const tempCtx = tempCanvas.getContext('2d');
    if (tempCtx) {
      tempCtx.putImageData(imageData, 0, 0);
      const dataUrl = tempCanvas.toDataURL();
      const newElement: CanvasElement = {
        id: generateId(),
        type: 'image',
        x: selection.x,
        y: selection.y,
        width: selection.width,
        height: selection.height,
        rotation: 0,
        opacity: opacity / 100,
        fill: 'transparent',
        stroke: 'transparent',
        strokeWidth: 0,
        locked: false,
        visible: true,
        imageUrl: dataUrl,
      };
      setClipboard([newElement]);
    }
    
    setSelection(null);
  }, [selection, opacity]);

  const pasteSelection = useCallback(() => {
    if (clipboard.length === 0) return;
    
    const newElements = clipboard.map(el => ({
      ...el,
      id: generateId(),
      x: el.x + 20,
      y: el.y + 20,
    }));
    
    setLayers(layers.map(l => 
      l.id === activeLayer ? { ...l, elements: [...l.elements, ...newElements] } : l
    ));
    saveToHistory();
  }, [clipboard, activeLayer, layers, saveToHistory]);

  const mirrorHorizontal = useCallback(() => {
    setLayers(layers.map(l => 
      l.id === activeLayer 
        ? { 
            ...l, 
            elements: l.elements.map(e => ({
              ...e,
              x: settings.width - e.x - e.width
            }))
          }
        : l
    ));
    saveToHistory();
  }, [activeLayer, layers, settings.width, saveToHistory]);

  const mirrorVertical = useCallback(() => {
    setLayers(layers.map(l => 
      l.id === activeLayer 
        ? { 
            ...l, 
            elements: l.elements.map(e => ({
              ...e,
              y: settings.height - e.y - e.height
            }))
          }
        : l
    ));
    saveToHistory();
  }, [activeLayer, layers, settings.height, saveToHistory]);

  const handleExport = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setExportStatus('exporting');
    
    setTimeout(() => {
      const format = exportFormat === 'png' ? 'image/png' : 'image/jpeg';
      const link = document.createElement('a');
      link.download = `观纹作品_${Date.now()}.${exportFormat}`;
      link.href = canvas.toDataURL(format, 1.0);
      link.click();
      setExportStatus('success');
      setTimeout(() => setExportStatus('idle'), 2000);
    }, 300);
  }, [exportFormat]);

  const handleSave = useCallback(async () => {
    const user = await getCurrentUser();
    if (!user) {
      alert('请先登录后再保存作品');
      return;
    }
    
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    setSaveStatus('saving');
    
    const imageUrl = canvas.toDataURL('image/png');
    
    const tags = saveTags ? saveTags.split(',').map(t => t.trim()).filter(Boolean) : [];
    
    const { id, error } = await saveArtwork(
      user.id,
      saveTitle || `纹样作品 ${new Date().toLocaleDateString()}`,
      imageUrl,
      saveDescription,
      tags
    );
    
    if (error) {
      setSaveStatus('error');
      alert('保存失败: ' + error.message);
    } else {
      setSaveStatus('success');
      setShowSaveModal(false);
      setSaveTitle('');
      setSaveTags('');
      setSaveDescription('');
      alert('作品已保存到我的创作');
    }
  }, [saveTitle, saveTags, saveDescription]);

  const handleCanvasResize = (width: number, height: number) => {
    setSettings({ ...settings, width, height, zoom: Math.min(0.7, 700 / Math.max(width, height)) });
  };

  const handleZoom = (delta: number) => {
    setSettings(s => ({ ...s, zoom: Math.max(0.25, Math.min(1.5, s.zoom + delta)) }));
  };

  const cancelSelection = () => {
    setSelection(null);
    setSelectionStart(null);
  };

  const selectedPatternInfo = PATTERN素材.find(p => p.id === showPatternInfo);

  const tools = [
    { tool: 'select', icon: MousePointer2, label: '选择' },
    { tool: 'brush', icon: Pen, label: '画笔' },
    { tool: 'eraser', icon: Eraser, label: '橡皮擦' },
    { tool: 'fill', icon: PaintBucket, label: '填充' },
    { tool: 'rect', icon: Square, label: '选区' },
  ];

  return (
    <main className="fixed inset-0 mt-14 flex flex-col bg-background">
      {/* 顶部工具栏 */}
      <div className="flex-shrink-0 h-14 bg-surface/95 backdrop-blur-sm border-b border-primary/10 flex items-center px-3 gap-3 overflow-x-auto">
        <div className="flex items-center gap-1 flex-shrink-0">
          <button
            onClick={handleUndo}
            disabled={!canUndo}
            className={`p-2 rounded-lg transition-colors ${canUndo ? 'text-primary hover:bg-primary/10' : 'text-primary/30 cursor-not-allowed'}`}
            title="撤销"
          >
            <Undo2 className="w-4 h-4" />
          </button>
          <button
            onClick={handleRedo}
            disabled={!canRedo}
            className={`p-2 rounded-lg transition-colors ${canRedo ? 'text-primary hover:bg-primary/10' : 'text-primary/30 cursor-not-allowed'}`}
            title="重做"
          >
            <Redo2 className="w-4 h-4" />
          </button>
        </div>

        <div className="w-px h-6 bg-primary/20 flex-shrink-0"></div>

        <div className="flex items-center gap-1 flex-shrink-0">
          {tools.map(({ tool: t, icon: Icon, label }) => (
            <button
              key={t}
              onClick={() => setTool(t as DrawingTool)}
              className={`p-2 rounded-lg transition-all ${
                tool === t 
                  ? 'bg-primary text-on-primary' 
                  : 'text-primary hover:bg-primary/10'
              }`}
              title={label}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>

        <div className="w-px h-6 bg-primary/20 flex-shrink-0"></div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <button onClick={mirrorHorizontal} className="p-2 rounded-lg text-primary hover:bg-primary/10" title="水平镜像">
            <FlipHorizontal2 className="w-4 h-4" />
          </button>
          <button onClick={mirrorVertical} className="p-2 rounded-lg text-primary hover:bg-primary/10" title="垂直镜像">
            <FlipVertical2 className="w-4 h-4" />
          </button>
          <button onClick={handleClearCanvas} className="p-2 rounded-lg text-primary hover:bg-primary/10" title="清空画布">
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        <div className="w-px h-6 bg-primary/20 flex-shrink-0"></div>

        <select 
          value={symmetry}
          onChange={(e) => setSymmetry(e.target.value as SymmetryMode)}
          className="px-2 py-1.5 text-xs bg-surface-container rounded border border-primary/20 text-primary flex-shrink-0"
        >
          {SYMMETRY_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>{opt.label}</option>
          ))}
        </select>

        <div className="flex-1"></div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <select
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as 'png' | 'jpg')}
            className="px-2 py-1.5 text-xs bg-surface-container rounded border border-primary/20 text-primary"
          >
            <option value="png">PNG</option>
            <option value="jpg">JPG</option>
          </select>
          <button 
            onClick={handleExport}
            disabled={exportStatus === 'exporting'}
            className="px-3 py-1.5 bg-primary text-on-primary rounded-lg text-xs flex items-center gap-1.5 hover:bg-primary/90"
          >
            {exportStatus === 'exporting' ? (
              <span className="animate-spin">⟳</span>
            ) : exportStatus === 'success' ? (
              <Check className="w-3 h-3" />
            ) : (
              <Download className="w-3 h-3" />
            )}
            导出
          </button>
          <button 
            onClick={() => setShowSaveModal(true)}
            className="px-3 py-1.5 bg-secondary text-white rounded-lg text-xs flex items-center gap-1.5 hover:bg-secondary/90"
          >
            <Save className="w-3 h-3" />
            保存
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* 左侧面板 */}
        <div className="w-56 flex-shrink-0 bg-surface/80 backdrop-blur-sm border-r border-primary/10 overflow-y-auto">
          {/* 画布设置 */}
          <div className="p-3 border-b border-primary/10">
            <h3 className="text-xs font-bold text-primary mb-2">画布尺寸</h3>
            <div className="grid grid-cols-3 gap-1 mb-2">
              {CANVAS_PRESETS.map(preset => (
                <button
                  key={preset.name}
                  onClick={() => handleCanvasResize(preset.width, preset.height)}
                  className={`px-2 py-1.5 text-xs rounded transition-colors ${
                    settings.width === preset.width ? 'bg-primary text-on-primary' : 'bg-surface-container text-primary hover:bg-primary/10'
                  }`}
                >
                  {preset.name}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-2">
              <button 
                onClick={() => handleZoom(-0.1)}
                className="p-1.5 rounded bg-surface-container hover:bg-primary/10"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="text-xs text-primary flex-1 text-center">
                {Math.round(settings.zoom * 100)}%
              </span>
              <button 
                onClick={() => handleZoom(0.1)}
                className="p-1.5 rounded bg-surface-container hover:bg-primary/10"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>

          {/* 背景 */}
          <div className="p-3 border-b border-primary/10">
            <h3 className="text-xs font-bold text-primary mb-2">背景</h3>
            <div className="flex gap-1 flex-wrap">
              {BG_PRESETS.map(bg => (
                <button
                  key={bg.id}
                  onClick={() => setSettings({ ...settings, background: bg.id as any, backgroundColor: bg.color })}
                  title={bg.name}
                  className={`w-7 h-7 rounded border-2 transition-colors ${
                    settings.background === bg.id ? 'border-primary ring-2 ring-primary/30' : 'border-primary/20'
                  }`}
                  style={{ backgroundColor: bg.color }}
                />
              ))}
            </div>
            <div className="flex gap-2 mt-2">
              <button 
                onClick={() => setSettings({ ...settings, showGrid: !settings.showGrid })}
                className={`flex-1 px-2 py-1.5 text-xs rounded transition-colors ${settings.showGrid ? 'bg-primary text-on-primary' : 'bg-surface-container text-primary'}`}
              >
                网格
              </button>
              <button 
                onClick={() => setSettings({ ...settings, showGuides: !settings.showGuides })}
                className={`flex-1 px-2 py-1.5 text-xs rounded transition-colors ${settings.showGuides ? 'bg-primary text-on-primary' : 'bg-surface-container text-primary'}`}
              >
                参考线
              </button>
            </div>
          </div>

          {/* 图层 */}
          <div className="p-3 border-b border-primary/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-primary">图层</h3>
              <button onClick={addLayer} className="p-1 rounded hover:bg-primary/10">
                <Plus className="w-3 h-3" />
              </button>
            </div>
            <div className="space-y-1 max-h-24 overflow-y-auto">
              {layers.map((layer) => (
                <div
                  key={layer.id}
                  onClick={() => setActiveLayer(layer.id)}
                  className={`flex items-center gap-1 px-2 py-1.5 rounded cursor-pointer transition-colors ${
                    activeLayer === layer.id ? 'bg-primary/10' : 'hover:bg-primary/5'
                  }`}
                >
                  <button onClick={(e) => { e.stopPropagation(); toggleLayerVisibility(layer.id); }}>
                    {layer.visible ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3 opacity-50" />}
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); toggleLayerLock(layer.id); }}>
                    {layer.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3 opacity-50" />}
                  </button>
                  <span className="flex-1 text-xs text-primary truncate">{layer.name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* 纹样素材 */}
          <div className="p-3 border-b border-primary/10">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-primary">传统纹样</h3>
              <button onClick={() => setShowPatternPanel(!showPatternPanel)} className="text-xs text-primary/60">
                {showPatternPanel ? '收起' : '展开'}
              </button>
            </div>
            {showPatternPanel && (
              <div className="grid grid-cols-3 gap-1">
                {PATTERN素材.map(pattern => (
                  <button
                    key={pattern.id}
                    onClick={() => applyPatternLayout(pattern)}
                    className="aspect-square rounded bg-surface-container flex flex-col items-center justify-center p-1 hover:bg-primary/10 transition-colors"
                    title={`${pattern.name}: ${pattern.description}`}
                  >
                    <pattern.icon className="w-3 h-3 mb-0.5" style={{ color: pattern.color }} />
                    <span className="text-[8px] text-primary truncate w-full text-center">{pattern.name}</span>
                  </button>
                ))}
              </div>
            )}
            {selectedPatternInfo && showPatternPanel && (
              <div className="mt-2 p-1.5 bg-surface-container rounded text-[9px] text-primary">
                <p className="font-bold">{selectedPatternInfo.name}</p>
                <p className="opacity-70">{selectedPatternInfo.description}</p>
              </div>
            )}
          </div>

          {/* 传统色彩 */}
          <div className="p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-primary">颜色</h3>
              <button onClick={() => setShowColorPanel(!showColorPanel)} className="text-xs text-primary/60">
                {showColorPanel ? '收起' : '展开'}
              </button>
            </div>
            {showColorPanel && (
              <>
                <div className="grid grid-cols-6 gap-1 mb-2">
                  {TRADITIONAL_COLORS.map(color => (
                    <button
                      key={color.hex}
                      onClick={() => setActiveColor(color.hex)}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        activeColor === color.hex ? 'border-primary scale-110 ring-2 ring-primary/30' : 'border-surface'
                      }`}
                      style={{ backgroundColor: color.hex }}
                      title={color.name}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="color"
                    value={activeColor}
                    onChange={(e) => setActiveColor(e.target.value)}
                    className="w-6 h-6 rounded cursor-pointer"
                  />
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={brushSize}
                    onChange={(e) => setBrushSize(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-xs text-primary w-6">{brushSize}px</span>
                </div>
                {tool === 'eraser' && (
                  <div className="flex items-center gap-1">
                    {ERASER_SIZES.map(size => (
                      <button
                        key={size}
                        onClick={() => setEraserSize(size)}
                        className={`flex-1 px-2 py-1 text-xs rounded ${
                          eraserSize === size ? 'bg-primary text-on-primary' : 'bg-surface-container text-primary'
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        {/* 画布区域 */}
        <div 
          ref={containerRef}
          className="flex-1 overflow-auto flex items-center justify-center bg-surface-dim p-4"
        >
          <div 
            className="relative shadow-2xl"
            style={{
              transform: `scale(${settings.zoom})`,
              transformOrigin: 'center',
            }}
          >
            <canvas
              ref={canvasRef}
              width={settings.width}
              height={settings.height}
              onMouseDown={handleCanvasMouseDown}
              onMouseMove={handleCanvasMouseMove}
              onMouseUp={handleCanvasMouseUp}
              onMouseLeave={handleCanvasMouseUp}
              className={`cursor-${
                tool === 'select' ? 'default' : 
                tool === 'brush' || tool === 'pen' ? 'crosshair' :
                tool === 'eraser' ? 'cell' :
                tool === 'fill' ? 'crosshair' :
                tool === 'rect' ? 'crosshair' : 'crosshair'
              }`}
            />
            {/* 选区高亮 */}
            {selection && selection.width > 0 && selection.height > 0 && (
              <div
                className="absolute border-2 border-dashed border-primary pointer-events-none"
                style={{
                  left: selection.x,
                  top: selection.y,
                  width: selection.width,
                  height: selection.height,
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* 选区操作栏 */}
      {selection && selection.width > 5 && selection.height > 5 && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-50 bg-surface/95 backdrop-blur-sm rounded-full px-4 py-2 flex items-center gap-2 shadow-lg">
          <button onClick={fillSelection} className="flex items-center gap-1 px-3 py-1.5 bg-primary text-on-primary rounded-full text-xs">
            <PaintBucket className="w-3 h-3" />
            填充
          </button>
          <button onClick={copySelection} className="flex items-center gap-1 px-3 py-1.5 bg-surface-container text-primary rounded-full text-xs">
            <Copy className="w-3 h-3" />
            复制
          </button>
          {clipboard.length > 0 && (
            <button onClick={pasteSelection} className="flex items-center gap-1 px-3 py-1.5 bg-surface-container text-primary rounded-full text-xs">
              粘贴
            </button>
          )}
          <button onClick={deleteSelection} className="flex items-center gap-1 px-3 py-1.5 bg-error/10 text-error rounded-full text-xs">
            <Scissors className="w-3 h-3" />
            删除
          </button>
          <button onClick={cancelSelection} className="flex items-center gap-1 px-3 py-1.5 text-primary/60 rounded-full text-xs">
            取消
          </button>
        </div>
      )}

      {/* 保存弹窗 */}
      <AnimatePresence>
        {showSaveModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
            onClick={() => setShowSaveModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-surface rounded-2xl overflow-hidden"
            >
              <div className="flex items-center justify-between p-3 border-b border-primary/10">
                <h3 className="text-base font-headline text-primary">保存作品</h3>
                <button onClick={() => setShowSaveModal(false)} className="p-1 rounded hover:bg-primary/10">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-3 space-y-3">
                <div>
                  <label className="text-xs text-primary block mb-1">作品名称</label>
                  <input
                    type="text"
                    value={saveTitle}
                    onChange={(e) => setSaveTitle(e.target.value)}
                    placeholder="请输入作品名称"
                    className="w-full px-3 py-2 bg-surface-container rounded-lg text-sm text-primary"
                  />
                </div>
                <div>
                  <label className="text-xs text-primary block mb-1">标签（用逗号分隔）</label>
                  <input
                    type="text"
                    value={saveTags}
                    onChange={(e) => setSaveTags(e.target.value)}
                    placeholder="如：传统纹样, 牡丹, 国风"
                    className="w-full px-3 py-2 bg-surface-container rounded-lg text-sm text-primary"
                  />
                </div>
                <div>
                  <label className="text-xs text-primary block mb-1">创作说明</label>
                  <textarea
                    value={saveDescription}
                    onChange={(e) => setSaveDescription(e.target.value)}
                    placeholder="描述你的创作理念..."
                    className="w-full px-3 py-2 bg-surface-container rounded-lg text-sm text-primary h-16 resize-none"
                  />
                </div>
                <button
                  onClick={handleSave}
                  disabled={saveStatus === 'saving'}
                  className="w-full py-2.5 bg-secondary text-white rounded-lg text-sm font-medium hover:bg-secondary/90 disabled:opacity-50"
                >
                  {saveStatus === 'saving' ? '保存中...' : '保存到我的创作'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  );
}