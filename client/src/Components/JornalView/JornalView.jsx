import React, { useRef } from 'react';
import { PawPrint, Feather, Heart, Sun, Flower2 } from 'lucide-react';
import { toast } from 'react-hot-toast';

const FancyJournal = ({ entry, media, onDelete, onEdit, design }) => {
  const videoRefs = useRef([]);

  const designStyles = {
    bohemian: {
      boxShadow: '0 10px 25px rgba(139, 90, 43, 0.2)',
      border: '3px solid #D4A373',
      backgroundColor: '#FFF8E8',
      backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M0 0h20v20H0z\" fill=\"none\"/%3E%3Ccircle cx=\"10\" cy=\"10\" r=\"1\" fill=\"%23A68A64\" fill-opacity=\"0.1\"/%3E%3C/svg%3E")',
      backgroundRepeat: 'repeat',
      backgroundSize: '20px',
      textColor: '#8B5A2B',
      fontFamily: '"Dancing Script", cursive',
      borderRadius: '1.5rem',
      mediaFrame: {
        border: '5px solid #D4A373',
        padding: '10px',
        boxShadow: '0 6px 12px rgba(139, 90, 43, 0.3), inset 0 0 10px rgba(212, 163, 115, 0.2)',
        backgroundColor: '#FFF8E8',
        borderRadius: '10px',
        extra: 'position: relative; overflow: hidden; background-image: url("data:image/svg+xml,%3Csvg width=\"20\" height=\"20\" viewBox=\"0 0 20 20\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Cpath d=\"M10 15c-2.5 0-4.5-2-4.5-4.5S7.5 6 10 6s4.5 2 4.5 4.5S12.5 15 10 15z\" fill=\"%23A68A64\" fill-opacity=\"0.1\"/%3E%3C/svg%3E"); background-repeat: repeat; background-size: 20px;',
        pseudoElement: {
          content: '"🌸"',
          position: 'absolute',
          top: '5px',
          right: '5px',
          fontSize: '28px',
          color: '#A68A64',
          opacity: '0.7',
          transform: 'rotate(15deg)',
        },
      },
    },
    minimalist: {
      boxShadow: '0 5px 15px rgba(0, 0, 0, 0.1)',
      border: '1px solid #333333',
      backgroundColor: '#FFFFFF',
      backgroundImage: 'none',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'auto',
      textColor: '#333333',
      fontFamily: '"Helvetica", sans-serif',
      borderRadius: '0.5rem',
      mediaFrame: {
        border: '2px solid #333333',
        padding: '6px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
        backgroundColor: '#FFFFFF',
        borderRadius: '6px',
        extra: 'position: relative; background: linear-gradient(to bottom right, #FFFFFF, #E8F9FF);',
        pseudoElement: {
          content: '"✒️"',
          position: 'absolute',
          bottom: '5px',
          right: '5px',
          fontSize: '18px',
          color: '#333333',
          opacity: '0.5',
        },
      },
    },
    modern: {
      boxShadow: '0 8px 20px rgba(0, 0, 0, 0.3)',
      border: '2px solid #00FFFF',
      backgroundColor: '#1C2526',
      backgroundImage: 'linear-gradient(135deg, #1C2526, #2F4F4F)',
      backgroundRepeat: 'no-repeat',
      backgroundSize: 'cover',
      textColor: '#00FFFF',
      fontFamily: '"Roboto", sans-serif',
      borderRadius: '1rem',
      mediaFrame: {
        border: '3px solid #00FFFF',
        padding: '8px',
        boxShadow: '0 0 12px rgba(0, 255, 255, 0.6), inset 0 0 8px rgba(0, 255, 255, 0.3)',
        backgroundColor: 'rgba(28, 37, 38, 0.8)',
        borderRadius: '12px',
        extra: 'position: relative; border-image: linear-gradient(45deg, #00FFFF, #00CED1) 1; animation: glow 2s ease-in-out infinite alternate;',
        pseudoElement: {
          content: '"⚡️"',
          position: 'absolute',
          top: '5px',
          left: '5px',
          fontSize: '24px',
          color: '#00CED1',
          opacity: '0.8',
        },
      },
    },
    whimsical: {
      boxShadow: '0 12px 30px rgba(255, 182, 193, 0.2)',
      border: '3px dotted #FFB6C1',
      backgroundColor: '#F9F1F0',
      backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\"30\" height=\"30\" viewBox=\"0 0 30 30\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Ccircle cx=\"15\" cy=\"15\" r=\"2\" fill=\"%23FFB6C1\" fill-opacity=\"0.2\"/%3E%3C/svg%3E")',
      backgroundRepeat: 'repeat',
      backgroundSize: '30px',
      textColor: '#7A4B3A',
      fontFamily: '"Indie Flower", cursive',
      borderRadius: '2rem',
      mediaFrame: {
        border: '4px dotted #FFB6C1',
        padding: '12px',
        boxShadow: '0 8px 16px rgba(255, 182, 193, 0.4)',
        backgroundColor: '#F9F1F0',
        borderRadius: '20px',
        extra: 'position: relative; clip-path: polygon(0% 0%, 95% 0%, 100% 5%, 100% 95%, 95% 100%, 0% 100%); background-image: url("data:image/svg+xml,%3Csvg width=\"30\" height=\"30\" viewBox=\"0 0 30 30\" xmlns=\"http://www.w3.org/2000/svg\"%3E%3Ccircle cx=\"15\" cy=\"15\" r=\"2\" fill=\"%23FFB6C1\" fill-opacity=\"0.2\"/%3E%3C/svg%3E"); background-repeat: repeat; background-size: 30px;',
        pseudoElement: {
          content: '"💖"',
          position: 'absolute',
          bottom: '5px',
          left: '5px',
          fontSize: '26px',
          color: '#FFB6C1',
          opacity: '0.7',
          transform: 'rotate(-10deg)',
        },
      },
    },
  };

  const selectedDesign = designStyles[design] || designStyles.bohemian;

  return (
    <div
      className="relative p-8 shadow-md overflow-hidden h-full"
      style={{
        ...selectedDesign,
        height: '100%',
        padding: '2.5rem',
        position: 'relative',
        borderRadius: selectedDesign.borderRadius,
        transform: `rotate(${Math.random() * 2 - 1}deg)`,
      }}
    >
      <style>
        {`
          @keyframes glow {
            from { box-shadow: 0 0 12px rgba(0, 255, 255, 0.6); }
            to { box-shadow: 0 0 20px rgba(0, 255, 255, 0.8); }
          }
        `}
      </style>
      <h2
        className="text-2xl mb-4"
        style={{ color: selectedDesign.textColor, fontFamily: selectedDesign.fontFamily }}
      >
        {entry.content}
      </h2>
      {media.map((item, index) => (
        <div
          key={index}
          className="mb-4"
          style={{
            ...selectedDesign.mediaFrame,
            position: 'relative',
          }}
        >
          {item.type === 'image' && (
            <div style={{ ...selectedDesign.mediaFrame, position: 'relative' }}>
              <img
                src={item.url}
                alt="Media"
                className="max-w-full rounded-lg"
                style={{
                  display: 'block',
                  width: '100%',
                  borderRadius: selectedDesign.mediaFrame.borderRadius,
                }}
              />
              {selectedDesign.mediaFrame.pseudoElement && (
                <span
                  style={{
                    content: selectedDesign.mediaFrame.pseudoElement.content,
                    position: selectedDesign.mediaFrame.pseudoElement.position,
                    fontSize: selectedDesign.mediaFrame.pseudoElement.fontSize,
                    color: selectedDesign.mediaFrame.pseudoElement.color,
                    opacity: selectedDesign.mediaFrame.pseudoElement.opacity,
                    transform: selectedDesign.mediaFrame.pseudoElement.transform,
                  }}
                >
                  {selectedDesign.mediaFrame.pseudoElement.content.replace(/['"]+/g, '')}
                </span>
              )}
            </div>
          )}
          {item.type === 'video' && (
            <div style={{ ...selectedDesign.mediaFrame, position: 'relative' }}>
              <video
                ref={el => (videoRefs.current[index] = el)}
                controls
                className="max-w-full rounded-lg"
                style={{
                  display: 'block',
                  width: '100%',
                  borderRadius: selectedDesign.mediaFrame.borderRadius,
                }}
              >
                <source src={item.url} type="video/mp4" />
              </video>
              {selectedDesign.mediaFrame.pseudoElement && (
                <span
                  style={{
                    content: selectedDesign.mediaFrame.pseudoElement.content,
                    position: selectedDesign.mediaFrame.pseudoElement.position,
                    fontSize: selectedDesign.mediaFrame.pseudoElement.fontSize,
                    color: selectedDesign.mediaFrame.pseudoElement.color,
                    opacity: selectedDesign.mediaFrame.pseudoElement.opacity,
                    transform: selectedDesign.mediaFrame.pseudoElement.transform,
                  }}
                >
                  {selectedDesign.mediaFrame.pseudoElement.content.replace(/['"]+/g, '')}
                </span>
              )}
            </div>
          )}
        </div>
      ))}
      <div className="absolute bottom-6 left-6 flex gap-4">
        <button
          onClick={onEdit}
          className="text-xs flex items-center gap-1"
          style={{ fontFamily: selectedDesign.fontFamily, color: selectedDesign.textColor }}
          aria-label="Edit journal entry"
        >
          <Feather size/> Edit Page
        </button>
        <button
          onClick={onDelete}
          className="text-xs flex items-center gap-1"
          style={{ fontFamily: selectedDesign.fontFamily, color: selectedDesign.textColor }}
          aria-label="Delete journal entry"
        >
          <Heart size /> Delete Page
        </button>
      </div>
    </div>
  );
};

export default FancyJournal;