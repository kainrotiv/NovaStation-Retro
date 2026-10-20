import React, { useState, useRef } from 'react';
import { ConsoleSystem, GameItem } from '../types/console';
import { storageService } from '../services/storageService';
import { audioService } from '../services/audioService';
import { Upload, X, FileUp, AlertCircle, Check } from 'lucide-react';

interface RomUploaderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onGameAdded: (game: GameItem) => void;
}

export const RomUploaderModal: React.FC<RomUploaderModalProps> = ({
  isOpen,
  onClose,
  onGameAdded,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [title, setTitle] = useState('');
  const [system, setSystem] = useState<ConsoleSystem>('snes');
  const [genre, setGenre] = useState('Ação / Clássico');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const detectSystemFromExtension = (filename: string): ConsoleSystem => {
    const ext = filename.split('.').pop()?.toLowerCase();
    if (ext === 'smc' || ext === 'sfc' || ext === 'fig') return 'snes';
    if (ext === 'bin' || ext === 'cue' || ext === 'pbp') return 'ps1';
    if (ext === 'iso' || ext === 'chd' || ext === 'elf') return 'ps2';
    return 'snes';
  };

  const cleanTitleFromFilename = (filename: string): string => {
    return filename
      .replace(/\.[^/.]+$/, '')
      .replace(/[_-]/g, ' ')
      .replace(/\(.*\)|\[.*\]/g, '')
      .trim();
  };

  const handleFile = (file: File) => {
    const detected = detectSystemFromExtension(file.name);
    setSelectedFile(file);
    setTitle(cleanTitleFromFilename(file.name));
    setSystem(detected);
    setErrorMessage(null);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) {
      setErrorMessage('Selecione um arquivo de ROM ou ISO.');
      return;
    }
    if (!title.trim()) {
      setErrorMessage('Digite um nome para o jogo.');
      return;
    }

    try {
      setIsProcessing(true);
      audioService.playSelect();

      const buffer = await selectedFile.arrayBuffer();

      const formatSize = (bytes: number) => {
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} GB`;
      };

      const systemSpecs = {
        snes: {
          accentColor: '#7c3aed',
          nativeResolution: '256 × 224 (SNES)',
          soundChip: 'Sony SPC700 8-Channel Stereo',
          mediaFormat: 'Cartucho ROM',
          serialCode: 'SNS-USER-ROM',
        },
        ps1: {
          accentColor: '#2563eb',
          nativeResolution: '320 × 240 (PS1)',
          soundChip: 'Sony SPU 24-Channel CD-DA',
          mediaFormat: 'CD-ROM ISO/BIN',
          serialCode: 'SLUS-USER-ROM',
        },
        ps2: {
          accentColor: '#0284c7',
          nativeResolution: '640 × 448 (PS2)',
          soundChip: 'SPU2 48-Channel Surround',
          mediaFormat: 'DVD-ROM ISO',
          serialCode: 'SLUS-USER-ISO',
        },
      };

      const spec = systemSpecs[system];

      const newGame: GameItem = {
        id: `custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
        title: title.trim(),
        system,
        year: new Date().getFullYear(),
        genre: genre || 'Clássico Retrô',
        developer: 'ROM do Usuário (Arquivo Local)',
        description: `Arquivo ${selectedFile.name} importado no armazenamento local do NovaStation.`,
        accentColor: spec.accentColor,
        size: formatSize(selectedFile.size),
        isBuiltIn: false,
        nativeResolution: spec.nativeResolution,
        soundChip: spec.soundChip,
        mediaFormat: spec.mediaFormat,
        romData: buffer,
        cartridgeDesign: {
          shellColor: '#2b2f38',
          labelAccent: spec.accentColor,
          serialCode: spec.serialCode,
          chipBadge: 'USER LOADED ROM',
        },
      };

      await storageService.saveCustomGame(newGame);
      onGameAdded(newGame);
      onClose();
    } catch (err: any) {
      setErrorMessage(`Erro ao carregar arquivo: ${err?.message || 'Arquivo corrompido'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 frosted-glass-modal-backdrop animate-fade-in font-mono">
      <div className="w-full max-w-lg frosted-glass-modal-card rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <Upload className="w-4 h-4 text-zinc-300" />
            <h3 className="text-sm font-bold text-white tracking-wider uppercase">
              IMPORTADOR DE ARQUIVOS (ROM / ISO)
            </h3>
          </div>
          <button
            onClick={() => {
              audioService.playBack();
              onClose();
            }}
            className="p-1 rounded text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {/* Zona Drag-and-Drop */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-all ${
              isDragging
                ? 'border-zinc-300 bg-zinc-800/80 scale-[1.01]'
                : selectedFile
                ? 'border-emerald-500/70 bg-emerald-950/20'
                : 'border-zinc-700 hover:border-zinc-500 bg-[#0c0e14]'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".smc,.sfc,.fig,.bin,.cue,.iso,.chd,.elf,.pbp,.zip"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleFile(e.target.files[0]);
                }
              }}
            />

            {selectedFile ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded bg-emerald-900/40 text-emerald-400 flex items-center justify-center">
                  <Check className="w-4 h-4" />
                </div>
                <div className="text-xs font-bold text-white truncate max-w-xs">{selectedFile.name}</div>
                <div className="text-[10px] text-zinc-400">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB · Toque para alterar arquivo
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <div className="w-8 h-8 rounded bg-zinc-800 text-zinc-300 flex items-center justify-center">
                  <FileUp className="w-4 h-4" />
                </div>
                <div className="text-xs font-semibold text-zinc-200">
                  Arraste seu arquivo ou selecione do Finder / Arquivos
                </div>
                <div className="text-[10px] text-zinc-500">
                  Formatos suportados: .smc, .sfc, .bin, .cue, .iso, .chd, .elf
                </div>
              </div>
            )}
          </div>

          {/* Seleção do Sistema */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
              ARQUITETURA DE DESTINO
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSystem('snes')}
                className={`py-2 px-3 rounded border text-[11px] font-bold transition-all ${
                  system === 'snes'
                    ? 'border-purple-500 bg-purple-950/40 text-purple-200'
                    : 'border-zinc-800 bg-[#0c0e14] text-zinc-500 hover:border-zinc-700'
                }`}
              >
                SNES 16-BIT
              </button>
              <button
                type="button"
                onClick={() => setSystem('ps1')}
                className={`py-2 px-3 rounded border text-[11px] font-bold transition-all ${
                  system === 'ps1'
                    ? 'border-blue-500 bg-blue-950/40 text-blue-200'
                    : 'border-zinc-800 bg-[#0c0e14] text-zinc-500 hover:border-zinc-700'
                }`}
              >
                PS1 32-BIT
              </button>
              <button
                type="button"
                onClick={() => setSystem('ps2')}
                className={`py-2 px-3 rounded border text-[11px] font-bold transition-all ${
                  system === 'ps2'
                    ? 'border-sky-500 bg-sky-950/40 text-sky-200'
                    : 'border-zinc-800 bg-[#0c0e14] text-zinc-500 hover:border-zinc-700'
                }`}
              >
                PS2 128-BIT
              </button>
            </div>
          </div>

          {/* Título do Jogo */}
          <div className="space-y-1">
            <label className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
              TÍTULO DO JOGO
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Super Metroid, Metal Gear Solid, Shadow of the Colossus"
              className="w-full bg-[#0c0e14] border border-zinc-800 rounded px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Gênero */}
          <div className="space-y-1">
            <label className="text-[10px] text-zinc-400 uppercase tracking-widest font-bold">
              GÊNERO
            </label>
            <input
              type="text"
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
              placeholder="Ex: RPG, Aventura, Corrida, Luta"
              className="w-full bg-[#0c0e14] border border-zinc-800 rounded px-3 py-2 text-xs text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-500"
            />
          </div>

          {/* Erro */}
          {errorMessage && (
            <div className="flex items-center gap-2 p-2.5 bg-red-950/40 border border-red-800/80 rounded text-[11px] text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-2 pt-2 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 border border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded font-semibold transition-colors"
            >
              CANCELAR
            </button>
            <button
              type="submit"
              disabled={isProcessing}
              className="flex-1 py-2 px-4 bg-zinc-100 hover:bg-white text-zinc-950 font-bold rounded transition-colors disabled:opacity-50"
            >
              {isProcessing ? 'GRAVANDO NO STORAGE...' : 'SALVAR NA BIBLIOTECA'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
