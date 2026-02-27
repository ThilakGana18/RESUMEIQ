import React, { useState, useRef } from 'react';
import { Upload, File, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { parseResume, validateResumeFile } from '../utils/resumeParser';

export function FileUpload({ onTextExtracted }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [uploadedFile, setUploadedFile] = useState(null);
  const [extractedText, setExtractedText] = useState('');
  const [error, setError] = useState('');
  const [parserUsed, setParserUsed] = useState('');
  
  const fileInputRef = useRef(null);
  
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };
  
  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };
  
  const handleFile = async (file) => {
    setError('');
    setProgress(0);
    
    // Validate file
    const validation = validateResumeFile(file);
    if (!validation.valid) {
      setError(validation.error);
      return;
    }
    
    setUploadedFile(file);
    setUploading(true);
    
    try {
      // Parse resume with progress callback
      const result = await parseResume(file, (progressPercent) => {
        setProgress(progressPercent);
      });
      
      setExtractedText(result.text);
      setParserUsed(result.metadata.parserUsed);
      setProgress(100);
      
      // Pass extracted text to parent
      if (onTextExtracted) {
        onTextExtracted(result.text, result.metadata);
      }
      
    } catch (err) {
      setError(err.message);
      setExtractedText('');
    } finally {
      setUploading(false);
    }
  };
  
  const onButtonClick = () => {
    fileInputRef.current?.click();
  };
  
  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
  };
  
  return (
    <div className="w-full">
      {/* Upload Zone */}
      <div
        className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
          dragActive 
            ? 'border-cyber-blue bg-cyber-blue/10' 
            : 'border-gray-600 hover:border-cyber-blue/50'
        } ${uploading ? 'pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          accept=".pdf,.docx,.png,.jpg,.jpeg"
          onChange={handleChange}
        />
        
        {!uploading && !extractedText && (
          <div className="text-center">
            <Upload className="mx-auto h-12 w-12 text-cyber-blue mb-4" />
            <h3 className="text-lg font-semibold mb-2">Upload Resume</h3>
            <p className="text-gray-400 mb-4">
              Drag and drop or click to browse
            </p>
            <button
              onClick={onButtonClick}
              className="btn-primary px-6 py-3 bg-cyber-blue hover:bg-cyber-blue/80 
                       text-white rounded-lg font-medium transition-all"
            >
              Choose File
            </button>
            <p className="text-xs text-gray-500 mt-4">
              Supports PDF, DOCX, PNG, JPG (Max 10MB)
            </p>
          </div>
        )}
        
        {uploading && (
          <div className="text-center">
            <Loader className="mx-auto h-12 w-12 text-cyber-blue animate-spin mb-4" />
            <h3 className="text-lg font-semibold mb-2">Processing Resume...</h3>
            <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
              <div
                className="bg-cyber-blue h-2 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-400">{progress}% complete</p>
          </div>
        )}
        
        {extractedText && !uploading && (
          <div className="text-center">
            <CheckCircle className="mx-auto h-12 w-12 text-cyber-green mb-4" />
            <h3 className="text-lg font-semibold mb-2">✅ Resume Parsed Successfully</h3>
            <div className="glass p-4 rounded-lg text-left mt-4">
              <div className="flex items-center gap-2 mb-2">
                <File className="h-5 w-5 text-cyber-blue" />
                <span className="font-medium">{uploadedFile?.name}</span>
              </div>
              <div className="text-sm text-gray-400 space-y-1">
                <p>Size: {formatFileSize(uploadedFile?.size || 0)}</p>
                <p>Parser: {parserUsed}</p>
                <p>Words extracted: {extractedText.split(/\s+/).length}</p>
              </div>
            </div>
            <button
              onClick={onButtonClick}
              className="mt-4 px-4 py-2 bg-gray-700 hover:bg-gray-600 
                       text-white rounded-lg text-sm transition-all"
            >
              Upload Different File
            </button>
          </div>
        )}
      </div>
      
      {/* Error Message */}
      {error && (
        <div className="mt-4 p-4 bg-red-500/10 border border-red-500 rounded-lg flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-red-500">Upload Failed</h4>
            <p className="text-sm text-red-400">{error}</p>
          </div>
        </div>
      )}
      
      {/* Extracted Text Preview (Editable) */}
      {extractedText && !uploading && (
        <div className="mt-6">
          <label className="block text-sm font-medium mb-2">
            Extracted Text (Editable)
          </label>
          <textarea
            value={extractedText}
            onChange={(e) => {
              setExtractedText(e.target.value);
              if (onTextExtracted) {
                onTextExtracted(e.target.value, { fileName: uploadedFile?.name });
              }
            }}
            className="w-full h-48 p-4 bg-gray-800 border border-gray-600 
                     rounded-lg text-sm font-mono resize-none
                     focus:outline-none focus:border-cyber-blue"
            placeholder="Extracted resume text will appear here..."
          />
          <p className="text-xs text-gray-500 mt-2">
            You can edit the text above before analyzing
          </p>
        </div>
      )}
    </div>
  );
}
