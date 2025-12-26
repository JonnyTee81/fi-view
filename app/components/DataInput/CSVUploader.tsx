'use client';

import { useState, useRef } from 'react';

interface Props {
  label: string;
  onUpload: (csvString: string) => void;
  instructions: string;
}

export default function CSVUploader({ label, onUpload, instructions }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/csv' || file.name.endsWith('.csv'))) {
      handleFileRead(file);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileRead(file);
    }
  };

  const handleFileRead = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setFileName(file.name);
      onUpload(content);
    };
    reader.readAsText(file);
  };

  const handlePaste = () => {
    const content = textareaRef.current?.value;
    if (content) {
      onUpload(content);
      setFileName('Pasted content');
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-white">{label}</label>
      <p className="text-xs text-zinc-400">{instructions}</p>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className="border-2 border-dashed rounded-lg p-6 text-center transition-colors"
        style={{
          borderColor: isDragging ? 'var(--accent-blue)' : 'var(--border)',
          background: isDragging ? '#1e3a8a20' : '#27272a50',
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleFileSelect}
          className="hidden"
        />

        {fileName ? (
          <div className="text-sm text-green-400">✓ Loaded: {fileName}</div>
        ) : (
          <>
            <div className="text-zinc-400 mb-2 text-sm">
              Drag & drop CSV file here or
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm text-white"
              style={{ background: 'var(--accent-blue)' }}
            >
              Choose File
            </button>
          </>
        )}
      </div>

      {/* Paste Zone */}
      <div>
        <textarea
          ref={textareaRef}
          placeholder="Or paste CSV data here..."
          className="w-full h-24 px-3 py-2 rounded-lg text-white placeholder-zinc-500 text-sm font-mono resize-none"
          style={{ background: '#27272a', border: '1px solid var(--border)' }}
        />
        <button
          onClick={handlePaste}
          className="mt-2 px-4 py-2 rounded-lg transition-colors text-sm text-white"
          style={{ background: '#3f3f46' }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#52525b';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = '#3f3f46';
          }}
        >
          Load Pasted Data
        </button>
      </div>
    </div>
  );
}
