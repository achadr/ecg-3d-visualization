import React, { useState } from 'react';
import { ECGStreamingChart } from './ECGStreamingChart';
import { ECGStreamControls } from './ECGStreamControls';
import type { ECGPoint } from '../../types/ecg';
import { useElementWidth } from '../../hooks/useElementWidth';
import { ECG_CHART_CONFIG } from '../../constants/ecgStreamingConfig';
import { ECG_CHART_WRAPPER_PADDING_PX, MOBILE_ECG_CHART_HEIGHT } from '../../constants/layout';

/** Outer padding of the monitor in the phone layout */
const COMPACT_PADDING_PX = 6;

interface ECGDisplayProps {
  buffer: ECGPoint[];
  isStreaming: boolean;
  progress: number;
  onStart: () => void;
  onStop: () => void;
  onReset: () => void;
  maxBufferSize: number;
  /** Phone layout: full-width strip, controls in the header row, chart sized to the screen */
  compact?: boolean;
  /** Phone layout only: content shown right under the strip (the tissue legend) */
  below?: React.ReactNode;
}

export const ECGDisplay: React.FC<ECGDisplayProps> = ({
  buffer,
  isStreaming,
  progress,
  onStart,
  onStop,
  onReset,
  maxBufferSize,
  compact = false,
  below
}) => {
  const bufferSize = buffer.length;
  const [isMinimized, setIsMinimized] = useState(false);
  const [isDarkTheme, setIsDarkTheme] = useState(true); // true = green/black, false = red/white
  // Callback ref: measuring starts when the strip appears, also after a desktop → phone switch
  const [containerRef, containerWidth] = useElementWidth<HTMLDivElement>(ECG_CHART_CONFIG.WIDTH);

  if (compact) {
    // The chart fills the strip: container width minus the strip and chart-wrapper paddings
    const chartWidth = Math.max(0, containerWidth - 2 * COMPACT_PADDING_PX - 2 * ECG_CHART_WRAPPER_PADDING_PX);
    const iconButton: React.CSSProperties = {
      width: '34px',
      height: '34px',
      background: 'transparent',
      border: '1px solid #ddd',
      borderRadius: '4px',
      cursor: 'pointer',
      fontSize: '14px',
      color: '#666',
      padding: 0,
      lineHeight: 1,
    };

    return (
      // Fixed column: the white strip, then whatever goes under it (the tissue legend),
      // so that content follows the strip's height, minimized or not
      <div style={{
        position: 'fixed',
        top: `${COMPACT_PADDING_PX}px`,
        left: `${COMPACT_PADDING_PX}px`,
        right: `${COMPACT_PADDING_PX}px`,
        zIndex: 100,
        display: 'flex',
        flexDirection: 'column',
        gap: `${COMPACT_PADDING_PX}px`,
      }}>
      <div
        ref={containerRef}
        data-testid="ecg-monitor"
        data-layout="compact"
        style={{
          background: 'rgba(255, 255, 255, 0.97)',
          borderRadius: '8px',
          padding: `${COMPACT_PADDING_PX}px`,
          boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
          <h3 style={{
            margin: 0,
            flex: 1,
            minWidth: 0,
            fontSize: '13px',
            fontWeight: 600,
            color: '#333',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            whiteSpace: 'nowrap',
          }}>
            {isStreaming && <span style={{ color: '#e74c3c', fontSize: '10px' }}>●</span>}
            ECG Monitor
          </h3>
          <ECGStreamControls
            layout="row"
            isStreaming={isStreaming}
            onStart={onStart}
            onStop={onStop}
            onReset={onReset}
            bufferSize={bufferSize}
            maxBufferSize={maxBufferSize}
            progress={progress}
          />
          <button
            onClick={() => setIsDarkTheme(!isDarkTheme)}
            style={iconButton}
            title={isDarkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
            aria-label={isDarkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {isDarkTheme ? '☀' : '🌙'}
          </button>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            style={iconButton}
            title={isMinimized ? 'Expand' : 'Minimize'}
            aria-label={isMinimized ? 'Expand' : 'Minimize'}
          >
            {isMinimized ? '□' : '−'}
          </button>
        </div>

        {!isMinimized && (
          <>
            <div style={{
              marginTop: '6px',
              background: isDarkTheme ? '#000000' : '#ffffff',
              borderRadius: '4px',
              padding: `${ECG_CHART_WRAPPER_PADDING_PX}px`,
              // Safety net: the chart never draws outside the strip
              overflow: 'hidden',
            }}>
              <ECGStreamingChart
                data={buffer}
                isLive={isStreaming}
                width={chartWidth}
                height={MOBILE_ECG_CHART_HEIGHT}
                isDarkTheme={isDarkTheme}
                compact
              />
            </div>
            <div
              role="progressbar"
              aria-label="Buffer"
              aria-valuenow={Math.round(progress)}
              aria-valuemin={0}
              aria-valuemax={100}
              style={{ height: '3px', background: '#e0e0e0', borderRadius: '2px', marginTop: '6px', overflow: 'hidden' }}
            >
              <div style={{
                width: `${progress}%`,
                height: '100%',
                background: isStreaming ? '#e74c3c' : '#95a5a6',
                transition: 'width 0.1s linear',
              }} />
            </div>
            <div style={{ fontSize: '11px', color: '#666', textAlign: 'right', marginTop: '2px' }}>
              {bufferSize} / {maxBufferSize} · {progress.toFixed(0)}%
            </div>
          </>
        )}
      </div>
      {below}
      </div>
    );
  }

  return (
    <div data-testid="ecg-monitor" style={{
      position: 'fixed',
      top: '10px',
      left: '50%',
      transform: 'translateX(-50%)',
      zIndex: 100,
      background: 'rgba(255, 255, 255, 0.97)',
      borderRadius: '8px',
      padding: isMinimized ? '8px' : '10px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.2)',
      backdropFilter: 'blur(8px)',
      width: isMinimized ? 'auto' : '750px',
      transition: 'all 0.3s ease',
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: isMinimized ? '0' : '8px',
      }}>
        <h3 style={{
          margin: '0',
          fontSize: '13px',
          fontWeight: '600',
          color: '#333',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}>
          {isStreaming && <span style={{ color: '#e74c3c', fontSize: '10px' }}>●</span>}
          ECG Monitor
        </h3>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            onClick={() => setIsDarkTheme(!isDarkTheme)}
            style={{
              background: 'transparent',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer',
              fontSize: '12px',
              padding: '4px 8px',
              color: '#666',
              lineHeight: 1,
            }}
            title={isDarkTheme ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
          >
            {isDarkTheme ? '☀' : '🌙'}
          </button>
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '16px',
              padding: '2px 6px',
              color: '#666',
              lineHeight: 1,
            }}
            title={isMinimized ? 'Expand' : 'Minimize'}
          >
            {isMinimized ? '□' : '−'}
          </button>
        </div>
      </div>

      {!isMinimized && (
        <div style={{
          display: 'flex',
          gap: '10px',
          alignItems: 'flex-start'
        }}>
          {/* Left column: Controls */}
          <ECGStreamControls
            isStreaming={isStreaming}
            onStart={onStart}
            onStop={onStop}
            onReset={onReset}
            bufferSize={bufferSize}
            maxBufferSize={maxBufferSize}
            progress={progress}
          />

          {/* Right column: Chart */}
          <div style={{
            background: isDarkTheme ? '#000000' : '#ffffff',
            borderRadius: '4px',
            padding: '6px',
            boxShadow: isDarkTheme ? '0 1px 4px rgba(0,0,0,0.3)' : '0 1px 4px rgba(0,0,0,0.08)',
            flex: 1,
            minWidth: 0
          }}>
            <ECGStreamingChart
              data={buffer}
              isLive={isStreaming}
              width={610}
              height={200}
              isDarkTheme={isDarkTheme}
            />
          </div>
        </div>
      )}
    </div>
  );
};
